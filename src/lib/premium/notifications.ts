import "server-only";
import { premiumAdmin } from "./has-access";
import type { StaffRole } from "./staff";

export interface WorkspaceNotifications {
  ordersActionCount: number;
  reviewsPendingCount: number;
}

/**
 * Lightweight, fail-safe in-app notification counts derived from manual_orders.
 * Never throws: notification failures must never corrupt or block transactions/pages.
 */
export async function getWorkspaceNotifications(
  userId: string,
  role?: StaffRole | null
): Promise<WorkspaceNotifications> {
  try {
    const db = premiumAdmin();
    const customerQuery = db
      .from("manual_orders")
      .select("order_id, checkout_orders!inner(user_id, mode)", {
        count: "exact",
        head: true,
      })
      .eq("checkout_orders.mode", "manual")
      .eq("checkout_orders.user_id", userId)
      .eq("state", "awaiting_payment");

    const staffQuery = role
      ? db
          .from("manual_orders")
          .select("order_id, checkout_orders!inner(mode)", {
            count: "exact",
            head: true,
          })
          .eq("checkout_orders.mode", "manual")
          .in("state", ["requested", "verification_pending"])
      : null;

    const [customerRes, staffRes] = await Promise.all([
      customerQuery,
      staffQuery ?? Promise.resolve({ count: 0, error: null }),
    ]);

    return {
      ordersActionCount: customerRes.error ? 0 : customerRes.count ?? 0,
      reviewsPendingCount: staffRes.error ? 0 : staffRes.count ?? 0,
    };
  } catch {
    return { ordersActionCount: 0, reviewsPendingCount: 0 };
  }
}

export interface OrderStateCounts {
  requested: number;
  awaiting_payment: number;
  verification_pending: number;
  approved: number;
}

/**
 * Fail-safe state breakdown for the staff payment review queue (/admin/orders).
 */
export async function getOrderStateCounts(): Promise<OrderStateCounts | null> {
  try {
    const db = premiumAdmin();
    const countFor = (state: keyof OrderStateCounts) =>
      db
        .from("manual_orders")
        .select("order_id, checkout_orders!inner(mode)", {
          count: "exact",
          head: true,
        })
        .eq("checkout_orders.mode", "manual")
        .eq("state", state);

    const [requested, awaiting_payment, verification_pending, approved] =
      await Promise.all([
        countFor("requested"),
        countFor("awaiting_payment"),
        countFor("verification_pending"),
        countFor("approved"),
      ]);

    if (
      requested.error ||
      awaiting_payment.error ||
      verification_pending.error ||
      approved.error
    ) {
      return null;
    }

    return {
      requested: requested.count ?? 0,
      awaiting_payment: awaiting_payment.count ?? 0,
      verification_pending: verification_pending.count ?? 0,
      approved: approved.count ?? 0,
    };
  } catch {
    return null;
  }
}
