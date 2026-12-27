export type TestOrder = {
  id: string;
  slug: string | null;
  plan_id: "yearly" | null;
  status: "pending" | "paid" | "refunded" | "failed";
  amount: number;
  created_at: string;
  paid_at: string | null;
};

export function testAccess(orders: TestOrder[], slug: string, now = Date.now()) {
  let single = false;
  let yearly = false;
  for (const order of orders) {
    if (order.status !== "paid" || !order.paid_at) continue;
    if (order.slug === slug) single = true;
    if (order.plan_id === "yearly") {
      const end = new Date(order.paid_at);
      const month = end.getUTCMonth();
      end.setUTCFullYear(end.getUTCFullYear() + 1);
      if (month !== end.getUTCMonth()) end.setUTCDate(0);
      if (end.getTime() > now) yearly = true;
    }
  }
  return {single, yearly};
}
