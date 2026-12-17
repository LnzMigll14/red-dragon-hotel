import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_HOME, routeGuard, safeNext, type Role } from "@/lib/route-guard";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        // Runs when the session is refreshed: pass the new cookies to the page and to the browser
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims(); // checks the session, refreshing it if it expired
  const userId = data?.claims.sub;
  const { pathname, search } = request.nextUrl;

  const signInPage = ["/login", "/signup"].includes(pathname);

  let role: Role = userId ? "guest" : null;
  // Only admin and sign-in pages need the real role, so other pages skip the database
  if (userId && (signInPage || pathname.startsWith("/admin"))) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    if (profile?.role === "admin") role = "admin";
  }

  // Already signed in: skip the sign-in pages, except to show that an email link failed
  if (userId && signInPage && request.method === "GET" && !request.nextUrl.searchParams.has("error")) {
    const next = safeNext(request.nextUrl.searchParams.get("next"));
    const home = NextResponse.redirect(new URL(next === "/" && role === "admin" ? ADMIN_HOME : next, request.url));
    response.cookies.getAll().forEach((cookie) => home.cookies.set(cookie));
    return home;
  }

  const verdict = routeGuard(pathname, role);
  if (verdict === "allow") return response;
  // A form sent after the session or the admin role ended: a redirect here would crash the page, so the action answers.
  // Every action must check its own visitor (requireGuest, and the database for admins)
  if (request.method === "POST" && request.headers.has("next-action")) return response;

  const target = verdict === "login" ? `/login?next=${encodeURIComponent(pathname + search)}` : "/";
  const redirect = NextResponse.redirect(new URL(target, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie)); // keep a refreshed session
  // Sign-up leaves through an email, so remember the stay: the welcome page links back to it
  if (verdict === "login" && pathname.startsWith("/book/"))
    redirect.cookies.set("rd-stay", pathname + search, { httpOnly: true, sameSite: "lax", maxAge: 3600, path: "/" });
  return redirect;
}

// Every page, but not images, fonts or Next's own files
export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:ico|png|webp|svg|jpg)$).*)"],
};
