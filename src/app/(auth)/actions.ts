"use server";

import { safeNext } from "@/lib/route-guard";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { email: string; fullName?: string; error?: string; sent?: boolean } | null;

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const signUpSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  email: z.email(),
  password: z.string().min(8),
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { email, error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error?.code === "invalid_credentials") return { email, error: "That email and password don't match. Try again." };
  if (error?.code === "email_not_confirmed") return { email, error: "Confirm your email first. The link is in your inbox." };
  if (error) return { email, error: "We couldn't sign you in. Try again in a moment." };

  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const fullName = String(formData.get("full_name") ?? "");
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { email, fullName, error: "Check your details and try again." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name } }, // the handle_new_user trigger copies this into profiles
  });
  if (error) return { email, fullName, error: "We couldn't create your account. Try again in a moment." };

  return { email, sent: true };
}


// Emails a link to choose a new password
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  if (!z.email().safeParse(email).success) return { email, error: "Enter an email like name@example.com." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  // 429 means "too soon after the last one". Only real accounts get it, so showing it would reveal who has one
  if (error && error.status !== 429) return { email, error: "We couldn't send the link. Try again in a moment." };

  return { email, sent: true };
}

// The emailed link has already signed the guest in, so this only saves the new password
export async function resetPassword(
  _prev: { done?: boolean; error?: string } | null,
  formData: FormData,
): Promise<{ done?: boolean; error?: string }> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "Use at least 8 characters." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === "same_password") return { error: "That's already your password. Choose a new one." };
  if (error) return { error: "We couldn't save your password. Ask for a new link and try again." };

  return { done: true };
}


export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" }); // this device only
  redirect("/");
}
