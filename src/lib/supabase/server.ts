import { io } from "next/cache";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Make a new one per request: it carries that guest's session, read from their cookies
export async function createClient() {
  const cookieStore = await cookies();
  await io(); // Supabase compares the session to the current time, which must happen per request

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Pages can't set cookies, only actions and routes can. proxy.ts (part 2b) refreshes the session for them
          }
        },
      },
    },
  );
}
