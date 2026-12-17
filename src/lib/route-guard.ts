export type Role = "guest" | "admin" | null; // null = signed out

// Exact or with a slash, so /administrator-bio doesn't count as /admin
export const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

export function routeGuard(path: string, role: Role): "allow" | "login" | "forbidden" {
  if (isUnder(path, "/admin")) {
    if (!role) return "login";
    return role === "admin" ? "allow" : "forbidden";
  }
  if (["/account", "/book", "/welcome", "/reset-password"].some((base) => isUnder(path, base))) return role ? "allow" : "login";
  return "allow";
}

// Where an admin lands after sign-in, unless they were on their way to another page
export const ADMIN_HOME = "/admin/bookings";

// Where to go after sign-in. Only our own pages: a link could carry ?next=https://evil.example
export function safeNext(next: unknown): string {
  const here = "http://internal";
  if (typeof next !== "string" || !next.startsWith("/") || !URL.canParse(next, here)) return "/";
  return new URL(next, here).origin === here ? next : "/";
}
