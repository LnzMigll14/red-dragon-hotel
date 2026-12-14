import { createClient } from "@/lib/supabase/server";

export async function isSignedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return Boolean(data);
}

// The name given at sign-up travels inside the session, so this needs no database query
export async function getFirstName(): Promise<string | undefined> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.user_metadata?.full_name?.trim().split(/\s+/)[0] || undefined;
}
