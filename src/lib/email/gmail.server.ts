import { randomBytes } from "node:crypto";
import tls from "node:tls";
import { BILLING_EMAIL, SITE_NAME } from "../site-config";
import type { ReceiptSendResult } from "./receipt";

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function wrapBase64(value: string): string {
  const b64 = Buffer.from(value, "utf8").toString("base64");
  return b64.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function encodeMimeWord(value: string): string {
  const clean = sanitizeHeader(value);
  return /^[\x20-\x7E]*$/.test(clean)
    ? clean
    : `=?UTF-8?B?${Buffer.from(clean, "utf8").toString("base64")}?=`;
}

function isValidEmailAddress(value: string): boolean {
  return /^[^\s\r\n<>@]+@[^\s\r\n<>@]+\.[^\s\r\n<>@]+$/.test(value);
}

/**
 * Minimal, zero-dependency SMTPS client for Gmail (smtp.gmail.com:465) using a
 * Google App Password. Works cleanly on Vercel/Netlify Node.js serverless runtimes.
 */
export async function sendViaGmailSmtp({
  user,
  appPassword,
  to,
  subject,
  html,
  text,
}: {
  user: string;
  appPassword: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<ReceiptSendResult> {
  const cleanUser = sanitizeHeader(user);
  const cleanTo = sanitizeHeader(to);
  const cleanPass = appPassword.replace(/\s+/g, "");
  if (!isValidEmailAddress(cleanUser) || !isValidEmailAddress(cleanTo) || !cleanPass) {
    return { sent: false, reason: "not_configured" };
  }

  const boundary = "fui_" + randomBytes(12).toString("hex");
  const messageId = `<${randomBytes(16).toString("hex")}@mendspire.futureui>`;
  const mime = [
    `From: ${encodeMimeWord(SITE_NAME)} <${cleanUser}>`,
    `To: <${cleanTo}>`,
    `Reply-To: <${BILLING_EMAIL}>`,
    `Subject: ${encodeMimeWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(text),
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(html),
    ``,
    `--${boundary}--`,
    ``,
  ].join("\r\n");

  return new Promise<ReceiptSendResult>((resolve) => {
    let settled = false;
    let buffer = "";
    let step:
      | "greeting"
      | "ehlo"
      | "auth"
      | "user"
      | "pass"
      | "mail"
      | "rcpt"
      | "data"
      | "body"
      | "quit" = "greeting";

    const socket = tls.connect({
      host: "smtp.gmail.com",
      port: 465,
      servername: "smtp.gmail.com",
    });

    const finish = (result: ReceiptSendResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(result);
    };

    const timer = setTimeout(() => finish({ sent: false, reason: "network_error" }), 12000);

    const handleResponse = (code: number, line: string) => {
      if (step === "greeting") {
        if (code !== 220) return finish({ sent: false, reason: "provider_error" });
        step = "ehlo";
        socket.write("EHLO futureuikit.local\r\n");
      } else if (step === "ehlo") {
        if (code !== 250) return finish({ sent: false, reason: "provider_error" });
        step = "auth";
        socket.write("AUTH LOGIN\r\n");
      } else if (step === "auth") {
        if (code !== 334) return finish({ sent: false, reason: "provider_error" });
        step = "user";
        socket.write(Buffer.from(cleanUser, "utf8").toString("base64") + "\r\n");
      } else if (step === "user") {
        if (code !== 334) return finish({ sent: false, reason: "provider_error" });
        step = "pass";
        socket.write(Buffer.from(cleanPass, "utf8").toString("base64") + "\r\n");
      } else if (step === "pass") {
        if (code !== 235) return finish({ sent: false, reason: "provider_error" });
        step = "mail";
        socket.write(`MAIL FROM:<${cleanUser}>\r\n`);
      } else if (step === "mail") {
        if (code !== 250) return finish({ sent: false, reason: "provider_error" });
        step = "rcpt";
        socket.write(`RCPT TO:<${cleanTo}>\r\n`);
      } else if (step === "rcpt") {
        if (code !== 250 && code !== 251) return finish({ sent: false, reason: "provider_error" });
        step = "data";
        socket.write("DATA\r\n");
      } else if (step === "data") {
        if (code !== 354) return finish({ sent: false, reason: "provider_error" });
        step = "body";
        socket.write(mime + "\r\n.\r\n");
      } else if (step === "body") {
        if (code !== 250) return finish({ sent: false, reason: "provider_error" });
        step = "quit";
        socket.write("QUIT\r\n");
        finish({ sent: true, id: line.trim() || messageId });
      }
    };

    socket.setEncoding("utf8");
    socket.on("data", (chunk: string) => {
      buffer += chunk;
      let idx = buffer.indexOf("\r\n");
      while (idx !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        // Multi-line SMTP responses have '-' after the 3-digit code; final line has ' '.
        if (/^\d{3} /.test(line)) {
          handleResponse(Number(line.slice(0, 3)), line);
          if (settled) return;
        }
        idx = buffer.indexOf("\r\n");
      }
    });

    socket.on("error", () => finish({ sent: false, reason: "network_error" }));
    socket.on("close", () => finish({ sent: false, reason: "network_error" }));
  });
}
