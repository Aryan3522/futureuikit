export function formatINR(paise: number): string {
  const rupees = paise / 100;
  const hasFraction = !Number.isInteger(rupees);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees);
}

export function formatUSD(cents: number): string {
  const dollars = cents / 100;
  const hasFraction = !Number.isInteger(dollars);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(dollars);
}

/**
 * Computes the UTC 1-year expiry matching backend `testAccess` logic
 * (handles Feb 29 leap-year rollover safely).
 */
export function computeYearlyExpiry(paidAt: string): Date {
  const end = new Date(paidAt);
  const month = end.getUTCMonth();
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  if (month !== end.getUTCMonth()) {
    end.setUTCDate(0);
  }
  return end;
}

export function formatReceiptDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatReceiptDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    }).format(date) + " UTC"
  );
}

export function formatOrderRef(id: string): string {
  return `FUI-${id.slice(0, 8).toUpperCase()}`;
}
