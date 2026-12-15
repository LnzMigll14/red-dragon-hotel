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

// The details the guest can change, and the email they sign in with. null when signed out
export async function getProfile() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", session.claims.sub) // an admin can read every profile, so ask for their own
    .single();
  if (error) throw error;
  return { ...data, email: session.claims.email };
}

// Who the booking is for
export async function getGuest() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { name: data?.claims.user_metadata?.full_name as string | undefined, email: data?.claims.email };
}
