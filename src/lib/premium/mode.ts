// Live checkout is an explicit server-side opt-in. Never mix credentials or orders.
export function live() {
  return process.env.RAZORPAY_MODE === "live" &&
    process.env.VERCEL_ENV === "production" &&
    Boolean(process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") &&
      process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

export function sandbox(userId: string) {
  return Boolean(process.env.VERCEL_ENV !== "production" &&
    process.env.RAZORPAY_MODE !== "live" && userId && userId === process.env.CHECKOUT_TEST_USER_ID &&
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

export function checkoutEnabled(userId: string) {
  return live() || sandbox(userId);
}

export const orderMode = () => live() ? "live" : "test";
