import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The link in the confirmation email lands here: swap its one-time token for a session
export async function GET(request: NextRequest) {
  const token_hash = request.nextUrl.searchParams.get("token_hash");

  if (token_hash) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type: "email", token_hash });
    if (!error) redirect("/welcome");
  }

  redirect("/login?error=link");
}
