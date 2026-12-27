import { createHmac, timingSafeEqual } from "node:crypto";

export function signed(body: string, signature: string | null, secret: string) {
  if (!secret || !signature || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export function paymentState(p: {
  id: string; order_id: string; currency: string; amount: number;
  status: string; amount_refunded: number; captured: boolean;
}, id: string, order: string, amount: number) {
  if (p.id !== id || p.order_id !== order || p.currency !== "INR" ||
      p.amount !== amount || !Number.isSafeInteger(amount) || amount <= 0) throw Error("Payment mismatch");
  if (p.status === "refunded" && p.amount_refunded === amount) return "refunded";
  if (p.status === "captured" && p.captured === true && p.amount_refunded >= 0 &&
      p.amount_refunded < amount) return "paid";
  return "pending";
}

export async function webhook(req: Request, secret: string, settle: (id:string, refund:boolean)=>Promise<string>) {
  const body = await req.text();
  if (!signed(body, req.headers.get("x-razorpay-signature"), secret))
    return new Response(null,{status:401});
  try {
    const {event, payload} = JSON.parse(body);
    if (event === "payment.captured" || event === "refund.processed") {
      const refund = event === "refund.processed";
      const id = refund ? payload.refund.entity.payment_id : payload.payment.entity.id;
      if (await settle(id, refund) === "pending") return new Response(null,{status:503});
    }
    return new Response(null,{status:204});
  } catch {
    return new Response(null,{status:503});
  }
}
