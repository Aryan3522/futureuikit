import { webhook } from "@/lib/premium/verification";
import { reconcile } from "@/lib/premium/checkout";

export async function POST(req: Request) {
  return webhook(req, process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
    (id, refund) => reconcile(id, undefined, refund));
}
