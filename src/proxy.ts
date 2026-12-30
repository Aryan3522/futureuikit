import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authUnavailable, supabaseKey, supabaseUrl } from "@/lib/supabase-ssr/config";
import { checkoutLogin, checkoutReturn } from "@/lib/premium/return-path";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const checkout = pathname === "/checkout" || pathname.startsWith("/checkout/");
  const dashboard = pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/dashboard" || pathname.startsWith("/dashboard/") || pathname === "/account" || pathname.startsWith("/account/");
  const checkoutApi = pathname === "/api/checkout";
  // Webhooks authenticate the raw body, never a browser session.
  if (pathname === "/api/checkout/webhook") return NextResponse.next();
  const privateRoute = checkout || dashboard || checkoutApi || pathname === "/login" || pathname === "/reset-password";
  // Public requests without cookies have no session to refresh.
  if (!privateRoute && !request.headers.has("cookie")) {
    return NextResponse.next();
  }
  if (!supabaseUrl || !supabaseKey) {
    if (checkoutApi) return NextResponse.json({error:"Authentication unavailable"},{status:503});
    return NextResponse.next();
  }

  const changes = new NextResponse();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        for (const {name, value, options} of cookies) {
          request.cookies.set(name, value);
          changes.cookies.set(name, value, options);
        }
        for (const [name,value] of Object.entries(headers)) changes.headers.set(name,value);
      },
    },
  });
  const {data:{user}, error} = await supabase.auth.getUser();
  const unavailable = authUnavailable(error);
  let response = NextResponse.next({request});
  if (!user && !unavailable && (checkout || dashboard)) {
    const slug = pathname.split("/")[2] || searchParams.get("slug") || searchParams.get("component");
    const target = checkout
      ? checkoutLogin(slug ?? undefined, searchParams.get("plan") === "yearly")
      : "/login?reason=auth-required";
    response = NextResponse.redirect(new URL(target, request.url));
  } else if (user && pathname === "/login" && searchParams.has("checkout")) {
    response = NextResponse.redirect(new URL(checkoutReturn(searchParams), request.url));
  }

  // NextResponse.redirect creates a new response. Carry every rotated cookie
  // and Supabase's cache protections onto both redirects and rendered pages.
  for (const cookie of changes.cookies.getAll()) response.cookies.set(cookie);
  for (const name of ["cache-control","expires","pragma"]) {
    const value = changes.headers.get(name);
    if (value) response.headers.set(name,value);
  }
  if (privateRoute) {
    response.headers.set("Cache-Control","private, no-store");
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/registry|.*\\.(?:svg|png|jpg|jpeg|gif|webp|glb)$).*)",
  ],
};
