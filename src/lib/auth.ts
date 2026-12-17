import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@/lib/route-guard";
import { createClient } from "@/lib/supabase/server";

// For the menu. Signed-out visitors cost no database query; if the query fails, an admin just sees the guest menu
export async function getRole(): Promise<Role> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.claims.sub).maybeSingle();
  return profile?.role === "admin" ? "admin" : "guest";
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

// For actions: the signed-in guest, or off to sign in and back to the page the form was on
export async function requireGuest() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data) return { supabase, userId: data.claims.sub };
  const from = new URL((await headers()).get("referer") ?? "/", "http://internal");
  redirect(`/login?next=${encodeURIComponent(from.pathname + from.search)}`);
}

// Who the booking is for
export async function getGuest() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { name: data?.claims.user_metadata?.full_name as string | undefined, email: data?.claims.email };
}
