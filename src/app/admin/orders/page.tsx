import { OrderHistory, type OrderParams } from "@/components/checkout/order-history";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment review", robots: { index: false } };

export default function OrdersPage({ searchParams }: { searchParams: OrderParams }) {
  return <OrderHistory admin={true} searchParams={searchParams} />;
}
