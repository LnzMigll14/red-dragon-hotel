import { createClient } from "@supabase/supabase-js";

// Another guest's name and email, for emails the front desk sets off. Emails live with the login accounts,
// which only the service-role key can read. It skips every access rule, so check who is asking before calling this
export async function getGuestById(id: string) {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.admin.getUserById(id);
  if (error) {
    console.error("Guest not found for an email:", error);
    return null;
  }
  return { name: data.user.user_metadata.full_name as string | undefined, email: data.user.email };
}
