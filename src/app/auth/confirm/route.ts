import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The links in our emails land here: swap the one-time token for a session
export async function GET(request: NextRequest) {
  // "recovery" comes from the password email; the sign-up email sends no type
  const type = request.nextUrl.searchParams.get("type") === "recovery" ? "recovery" : "email";
  const token_hash = request.nextUrl.searchParams.get("token_hash");

  if (token_hash) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) redirect(type === "recovery" ? "/reset-password" : "/welcome");
  }

  redirect("/login?error=link");
}
