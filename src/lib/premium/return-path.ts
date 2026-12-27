import { isPremiumSlug } from "@/lib/site-config";

// Never accept an arbitrary URL from the browser as the OAuth destination.
export function checkoutReturn(params: URLSearchParams) {
  const slug = params.get("checkout") ?? "";
  if (slug === "catalog") return "/checkout";
  if (!isPremiumSlug(slug)) return "/dashboard";
  return "/checkout/" + slug + (params.get("plan") === "yearly" ? "?plan=yearly" : "");
}

export function checkoutLogin(slug?: string, yearly = false) {
  if (!slug || !isPremiumSlug(slug)) return "/login?checkout=catalog";
  return "/login?checkout=" + slug + (yearly ? "&plan=yearly" : "");
}
