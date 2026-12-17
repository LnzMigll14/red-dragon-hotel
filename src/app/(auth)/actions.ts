"use server";

import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { requireGuest } from "@/lib/auth";
import { ADMIN_HOME, safeNext } from "@/lib/route-guard";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { email: string; fullName?: string; error?: string; sent?: boolean } | null;

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const signUpSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  email: z.email(),
  password: z.string().min(8).max(72), // Supabase refuses more than 72
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { email, error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error?.code === "invalid_credentials") return { email, error: "That email and password don't match. Try again." };
  // Supabase only says this once the password is right, so sending a fresh link is safe: the first one lasts an hour
  if (error?.code === "email_not_confirmed") {
    const { error: resendError } = await supabase.auth.resend({ type: "signup", email: parsed.data.email });
    return { email, error: resendError ? "Confirm your email first. The link is in your inbox." : "Confirm your email first. We've just sent you a new link." };
  }
  if (error) return { email, error: "We couldn't sign you in. Try again in a moment." };

  const next = safeNext(formData.get("next"));
  if (next === "/") {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user!.id).maybeSingle();
    if (profile?.role === "admin") redirect(ADMIN_HOME);
  }
  redirect(next);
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
  if (password.length < 8 || password.length > 72) return { error: "Use 8 to 72 characters." };

  const { supabase } = await requireGuest();
  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === "same_password") return { error: "That's already your password. Choose a new one." };
  if (error) return { error: "We couldn't save your password. Ask for a new link and try again." };

  return { done: true };
}

// Swaps the one-time token from an email for a session
export async function confirmLink(formData: FormData) {
  const type = formData.get("type") === "recovery" ? "recovery" : "email";
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: String(formData.get("token_hash")) });
  // replace: Back must not return to a link that is already used
  if (error) redirect("/login?error=link", RedirectType.replace);
  redirect(type === "recovery" ? "/reset-password" : "/welcome", RedirectType.replace);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" }); // this device only
  redirect("/");
}
