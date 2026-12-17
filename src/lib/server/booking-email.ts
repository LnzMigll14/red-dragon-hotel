import { arrivalLabel, bookingReference, canCancel, paymentLabel, type Booking } from "@/lib/bookings";
import { formatLongDate } from "@/lib/dates";
import { HOTEL } from "@/lib/hotel";
import { formatPHP } from "@/lib/money";

// Names are typed by people, so they can't go into HTML as they are
const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const SANS = "font-family:Inter,Arial,sans-serif;";
const SERIF = "font-family:Georgia,'Times New Roman',serif; font-weight:400;";

type Content = {
  subject: string;
  title: string;
  intro: string;
  rows: [string, string][];
  note: string; // the small print under the button
};

export function bookingConfirmedEmail(booking: Booking, name: string | undefined, siteUrl: string) {
  return bookingEmail(booking, siteUrl, {
    subject: "Your Red Dragon Hotel booking is confirmed",
    title: "Your room is waiting",
    intro: `${greet(name)} booking is confirmed. Show this reference at the front desk when you arrive.`,
    rows: [
      ["Room", booking.room.type.name],
      ["Arrive", arrivalLabel(booking)],
      ["Leave", `${formatLongDate(booking.check_out)}, by ${HOTEL.checkOut}`],
      ["Guests", String(booking.guests)],
      ["Payment", paymentLabel(booking)],
      ["Total", formatPHP(booking.total_cents, { whole: true })],
    ],
    note: canCancel(booking)
      ? "Plans changed? You can cancel for free in My bookings until the day before you arrive."
      : `Need to change something? Write to ${HOTEL.email}.`,
  });
}

// cancelledBy: the guest knows why they cancelled; when the front desk did it, they need someone to ask
export function bookingCancelledEmail(
  booking: Booking, name: string | undefined, siteUrl: string, cancelledBy: "guest" | "front desk",
) {
  const total = formatPHP(booking.total_cents, { whole: true });
  return bookingEmail(booking, siteUrl, {
    subject: "Your Red Dragon Hotel booking is cancelled",
    title: "Your booking is cancelled",
    intro: `${greet(name)} booking has been cancelled${cancelledBy === "guest" ? ", as you asked" : " by the front desk"}. You don't need to do anything else.`,
    rows: [
      ["Room", booking.room.type.name],
      ["Arrive", formatLongDate(booking.check_in)],
      ["Leave", formatLongDate(booking.check_out)],
      ["Payment", booking.payment_status === "refunded" ? `${total} refunded` : paymentLabel(booking)],
    ],
    note: `${cancelledBy === "guest" ? "Didn't cancel this yourself?" : "Not expecting this?"} Write to ${HOTEL.email} and the front desk will help.`,
  });
}

// "Maria, your", or "Your" when there is no name
function greet(name: string | undefined) {
  const firstName = name?.trim().split(/\s+/)[0];
  return firstName ? `${firstName}, your` : "Your";
}

// The same design as supabase/templates/confirmation.html.
// Email rules: tables and inline styles only. Many mail apps ignore <style>, flexbox and web fonts
function bookingEmail(booking: Booking, siteUrl: string, { subject, title, intro, rows, note }: Content) {
  const reference = bookingReference(booking.id);
  const bookingsUrl = `${siteUrl}/account/bookings`;

  const text = [
    title,
    intro,
    `Booking reference: ${reference}`,
    rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    `My bookings: ${bookingsUrl}`,
    note,
    `Red Dragon Hotel\n${HOTEL.street}, ${HOTEL.district}`,
  ].join("\n\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>${subject}</title>
</head>
<body style="margin:0; padding:0; background-color:#F3EDE2;">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${escape(`${booking.room.type.name}, ${formatLongDate(booking.check_in)}. Reference ${reference}.`)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F3EDE2">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FBF8F1" style="max-width:560px; border:1px solid #E6DED0; border-top:4px solid #B3131C;">
          <tr>
            <td align="center" style="padding:44px 32px 0;">
              <img src="${siteUrl}/brand/dragon-mark.png" width="72" height="72" alt="" style="display:block; border:0;">
              <p style="margin:18px 0 0; ${SERIF} font-size:26px; line-height:1; letter-spacing:0.14em; color:#17120F;">RED DRAGON</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">
                <tr>
                  <td width="36"><div style="height:1px; font-size:0; line-height:0; background-color:#B3131C;"></div></td>
                  <td style="padding:0 7px 0 12px; ${SANS} font-size:11px; line-height:1; font-weight:600; letter-spacing:0.5em; color:#B3131C;">HOTEL</td>
                  <td width="36"><div style="height:1px; font-size:0; line-height:0; background-color:#B3131C;"></div></td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:44px 32px 0;">
              <h1 style="margin:0; ${SERIF} font-size:34px; line-height:1.15; color:#17120F;">${title}</h1>
              <p style="margin:18px auto 0; max-width:400px; ${SANS} font-size:16px; line-height:1.65; color:#453F3A; word-break:break-word;">${escape(intro)}</p>
              <p style="margin:28px 0 0; ${SANS} font-size:13px; line-height:1.6; color:#6B625A;">Booking reference</p>
              <p style="margin:4px 0 0; ${SANS} font-size:24px; line-height:1.3; font-weight:600; letter-spacing:0.08em; color:#17120F;">${reference}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid #E6DED0;">${rows
                .map(
                  ([label, value]) => `
                <tr>
                  <td valign="top" style="padding:12px 16px 12px 0; border-top:1px solid #E6DED0; ${SANS} font-size:15px; line-height:1.5; color:#6B625A;">${label}</td>
                  <td valign="top" align="right" style="padding:12px 0; border-top:1px solid #E6DED0; ${SANS} font-size:15px; line-height:1.5; font-weight:600; color:#17120F;">${escape(value)}</td>
                </tr>`,
                )
                .join("")}
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:32px 32px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#B3131C" style="border-radius:4px;">
                    <a href="${bookingsUrl}" style="display:inline-block; padding:16px 32px; background-color:#B3131C; border-radius:4px; ${SANS} font-size:16px; line-height:1; font-weight:600; color:#FFFFFF; text-decoration:none;">View my bookings</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 40px;">
              <p style="margin:0; ${SANS} font-size:13px; line-height:1.6; color:#6B625A; text-align:center;">${note}</p>
            </td>
          </tr>
        </table>
        <p style="margin:24px 0 0; ${SANS} font-size:13px; line-height:1.7; color:#6B625A;">
          Red Dragon Hotel<br>${HOTEL.street}, ${HOTEL.district}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}
