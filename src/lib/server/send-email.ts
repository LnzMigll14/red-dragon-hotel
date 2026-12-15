import { Resend } from "resend";
import { HOTEL } from "@/lib/hotel";

type Email = { subject: string; html: string; text: string };

const SENDER = "Red Dragon Hotel";
const TEST_INBOX = "http://127.0.0.1:54324/api/v1/send"; // Mailpit, which Supabase starts with the local database

// Never throws: what the email is about has already happened, so a mail problem must not undo it or show as an error.
// shortcut: one attempt and no retry; move to a background job if lost emails ever matter
export async function sendEmail(to: string, email: Email) {
  try {
    // On a local database every email goes to the test inbox, so no real person gets one by accident
    if (["127.0.0.1", "localhost"].includes(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname)) {
      const res = await fetch(TEST_INBOX, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          From: { Name: SENDER, Email: HOTEL.email },
          To: [{ Email: to }],
          Subject: email.subject,
          HTML: email.html,
          Text: email.text,
        }),
      });
      if (!res.ok) throw new Error(`Test inbox answered ${res.status}`);
      return;
    }

    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: `${SENDER} <${process.env.EMAIL_FROM}>`,
      to,
      ...email,
    });
    if (error) throw error;
  } catch (error) {
    console.error("Email not sent:", email.subject, error);
  }
}
