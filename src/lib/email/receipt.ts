import "server-only";
import { sendViaGmailSmtp } from "./gmail.server";
import { BILLING_EMAIL, MENDSPIRE_URL, SITE_NAME, SITE_URL } from "@/lib/site-config";
import { computeYearlyExpiry, formatINR } from "@/components/checkout/format";

export interface PaymentReceiptPayload {
  orderId: string;
  recipientEmail: string;
  productTitle: string;
  isYearly: boolean;
  amountPaise: number;
  paymentReference: string;
  paymentMethod: "Razorpay Link" | "UPI";
  paidAtIso: string;
}

export type ReceiptSendResult =
  | { sent: true; id: string }
  | { sent: false; reason: "not_configured" | "provider_error" | "network_error" };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatUtc(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

function formatIst(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso)) + " IST"
  );
}

/**
 * Builds both branded HTML and plain-text payment receipts.
 * Security: NEVER includes raw bearer tokens or secret keys in email content.
 */
export function buildPaymentReceiptEmail(receipt: PaymentReceiptPayload) {
  const amountText = formatINR(receipt.amountPaise);
  const paidIst = formatIst(receipt.paidAtIso);
  const paidUtc = formatUtc(receipt.paidAtIso);
  const validUntil = receipt.isYearly
    ? formatUtc(computeYearlyExpiry(receipt.paidAtIso).toISOString())
    : null;
  const licenseLabel = receipt.isYearly
    ? "12-Month All-Access Pass (no auto-renewal)"
    : "Permanent Single Component License (1 source delivery)";
  const subject = `Payment Receipt — ${receipt.productTitle} (${amountText})`;

  const libraryUrl = `${SITE_URL}/dashboard`;
  const tokensUrl = `${SITE_URL}/dashboard?section=tokens`;
  const ordersUrl = `${SITE_URL}/dashboard/orders?q=${encodeURIComponent(receipt.orderId)}`;
  const refundsUrl = `${SITE_URL}/refunds`;

  const text = [
    `${SITE_NAME} — Payment Receipt`,
    `A product of MendSpire (${MENDSPIRE_URL})`,
    "",
    "Thank you for your purchase. Your payment has been verified and access is now active.",
    "",
    `Order Reference : ${receipt.orderId}`,
    `Item            : ${receipt.productTitle}`,
    `License         : ${licenseLabel}`,
    `Amount Paid     : ${amountText} (INR)`,
    `Payment Method  : ${receipt.paymentMethod}`,
    `Payment Ref     : ${receipt.paymentReference}`,
    `Paid At         : ${paidIst} (${paidUtc})`,
    ...(validUntil ? [`Valid Until     : ${validUntil}`] : []),
    `Status          : Verified & Approved`,
    "",
    `Open Library    : ${libraryUrl}`,
    `Access Tokens   : ${tokensUrl}`,
    `Order History   : ${ordersUrl}`,
    `Refund Policy   : ${refundsUrl}`,
    "",
    "For security, your private access token is never emailed. Reveal or copy it anytime from your dashboard.",
    `Support: ${BILLING_EMAIL}`,
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:#09090b;color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#09090b;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#111114;border:1px solid #27272a;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;border-bottom:1px solid #27272a;">
                <p style="margin:0 0 8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#a1a1aa;">
                  ${escapeHtml(SITE_NAME)} · MendSpire
                </p>
                <h1 style="margin:0;font-size:24px;font-weight:600;letter-spacing:-0.02em;color:#fafafa;">
                  Payment confirmed
                </h1>
                <p style="margin:8px 0 0;font-size:14px;line-height:1.6;color:#a1a1aa;">
                  Your payment has been verified and your premium access is now active in your dashboard.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #27272a;border-radius:8px;background:#09090b;">
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Order Reference</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#fafafa;word-break:break-all;">${escapeHtml(receipt.orderId)}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Item</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:13px;font-weight:600;color:#fafafa;">${escapeHtml(receipt.productTitle)}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">License</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#e4e4e7;">${escapeHtml(licenseLabel)}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Payment Method</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#e4e4e7;">${escapeHtml(receipt.paymentMethod)}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Payment Ref / UTR</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#fafafa;">${escapeHtml(receipt.paymentReference)}</td>
                  </tr>
                  <tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Verified Payment Time</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#e4e4e7;">${escapeHtml(paidIst)}<br/><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#a1a1aa;">${escapeHtml(paidUtc)}</span></td>
                  </tr>
                  ${
                    validUntil
                      ? `<tr>
                    <td style="padding:12px 16px;border-bottom:1px solid #27272a;font-size:12px;color:#a1a1aa;">Valid Until</td>
                    <td align="right" style="padding:12px 16px;border-bottom:1px solid #27272a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#fafafa;">${escapeHtml(validUntil)}</td>
                  </tr>`
                      : ""
                  }
                  <tr>
                    <td style="padding:14px 16px;font-size:13px;font-weight:600;color:#fafafa;">Amount Paid</td>
                    <td align="right" style="padding:14px 16px;font-size:18px;font-weight:700;color:#fafafa;">${escapeHtml(amountText)}</td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 12px;">
                  <tr>
                    <td style="padding-right:10px;">
                      <a href="${escapeHtml(libraryUrl)}" style="display:inline-block;padding:11px 18px;border-radius:8px;background:#fafafa;color:#09090b;font-size:13px;font-weight:600;text-decoration:none;">Open Library</a>
                    </td>
                    <td>
                      <a href="${escapeHtml(tokensUrl)}" style="display:inline-block;padding:11px 18px;border-radius:8px;border:1px solid #3f3f46;color:#fafafa;font-size:13px;font-weight:500;text-decoration:none;">Access Tokens</a>
                    </td>
                  </tr>
                </table>

                <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#a1a1aa;">
                  For your security, private CLI access tokens are never included in emails. Reveal or copy your token inside your authenticated dashboard.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #27272a;font-size:11px;line-height:1.6;color:#71717a;">
                <a href="${escapeHtml(ordersUrl)}" style="color:#a1a1aa;text-decoration:underline;">View order</a> ·
                <a href="${escapeHtml(refundsUrl)}" style="color:#a1a1aa;text-decoration:underline;">Refund policy</a> ·
                Support: <a href="mailto:${escapeHtml(BILLING_EMAIL)}" style="color:#a1a1aa;text-decoration:underline;">${escapeHtml(BILLING_EMAIL)}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}

/**
 * Sends a payment receipt email using Gmail SMTP App Password (preferred when no
 * custom domain is configured) or Resend HTTP API (for future custom-domain use).
 * Fail-safe: never throws and never exposes credentials or API keys.
 */
export async function sendPaymentReceiptEmail(
  receipt: PaymentReceiptPayload
): Promise<ReceiptSendResult> {
  const { subject, html, text } = buildPaymentReceiptEmail(receipt);

  const gmailUser = (process.env.GMAIL_USER?.trim() || BILLING_EMAIL).trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  if (gmailPass) {
    return sendViaGmailSmtp({
      user: gmailUser,
      appPassword: gmailPass,
      to: receipt.recipientEmail,
      subject,
      html,
      text,
    });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RECEIPT_FROM_EMAIL?.trim();
  if (!apiKey || !from) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [receipt.recipientEmail],
        reply_to: BILLING_EMAIL,
        subject,
        html,
        text,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return { sent: false, reason: "provider_error" };
    }
    const data = (await res.json()) as { id?: string };
    return { sent: true, id: data.id ?? "sent" };
  } catch {
    return { sent: false, reason: "network_error" };
  }
}
