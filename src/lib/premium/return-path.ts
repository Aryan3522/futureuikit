import { isPremiumSlug } from "@/lib/site-config";

// Never accept an arbitrary URL from the browser as the OAuth destination.
export function checkoutReturn(params: URLSearchParams) {
  const slug = params.get("checkout") ?? "";
  if (!isPremiumSlug(slug)) return "/dashboard";
  return "/checkout/" + slug + (params.get("plan") === "yearly" ? "?plan=yearly" : "");
}
