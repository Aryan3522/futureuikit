const isProduction = () =>
  process.env.VERCEL_ENV === "production" || process.env.CONTEXT === "production";
const isPreview = () =>
  process.env.VERCEL_ENV === "preview" || (process.env.NETLIFY === "true" && !isProduction());

export const preview = isPreview();

export function paymentMode() {
  const value = process.env.PAYMENT_MODE ?? "disabled";
  return value === "manual" || value === "razorpay" ? value : "disabled";
}

export function manualEnabled() {
  return !isPreview() && paymentMode() === "manual";
}

export function purchasesEnabled(userId: string) {
  return manualEnabled() || (paymentMode() === "razorpay" && checkoutEnabled(userId));
}

// Live checkout is an explicit server-side opt-in. Never mix credentials or orders.
export function live() {
  return process.env.RAZORPAY_MODE === "live" &&
    isProduction() &&
    Boolean(process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") &&
      process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

export function sandbox(userId: string) {
  return Boolean(!isProduction() &&
    process.env.RAZORPAY_MODE !== "live" && userId && userId === process.env.CHECKOUT_TEST_USER_ID &&
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

// Gateway credentials remain available for historical reconciliation regardless of PAYMENT_MODE.
export function checkoutEnabled(userId: string) {
  return live() || sandbox(userId);
}

export const orderMode = () => live() ? "live" : "test";
