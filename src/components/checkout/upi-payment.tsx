"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

export function UpiPayment({ recipient, payee = "Aryan", amount, id, until, serverNow }: {
  recipient: string; payee?: string; amount: number; id: string; until: string | null; serverNow: number;
}) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    if (!until) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const current = serverNow + Date.now() - start;
      setNow(current);
      if (current >= Date.parse(until)) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [until, serverNow]);
  const seconds = Math.max(0, Math.ceil((Date.parse(until ?? "") - now) / 1000));
  const uri = "upi://pay?" + new URLSearchParams({
    pa: recipient, pn: payee, am: (amount / 100).toFixed(2), cu: "INR",
    tn: "Future UI " + id, tr: id.replaceAll("-", ""),
  }).toString().replaceAll("+", "%20");
  return (
    <div className="grid justify-items-center gap-3 text-center">
      {until && <>
        <p className="text-sm font-medium">{seconds > 0 ? <>Priority review · <span role="timer" className="font-mono tabular-nums">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span></> : "Standard review"}</p>
        <p className="text-xs text-amber-700 dark:text-amber-300">
          {seconds > 0 ? "Pay and request verification within five minutes. Later requests get lower priority and may take longer." :
          "Your order is still open. Verification may take longer. If you already paid, request verification below."}
        </p>
      </>}
      <p className="text-sm font-medium">Pay to {payee}</p>
      <QRCodeSVG value={uri} size={208} marginSize={4} className="max-w-full h-auto rounded-lg" title={`Scan to pay ${payee} by UPI`} />
      <a href={uri} className="rounded-lg bg-foreground text-background px-5 py-3 text-sm font-medium">Open UPI app</a>
      <p className="text-xs text-muted-foreground">Check the recipient and amount in your app. Never share your PIN or OTP.</p>
    </div>
  );
}
