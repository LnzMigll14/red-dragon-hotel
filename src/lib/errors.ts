// The codes raised by the booking functions in the database, and what the guest reads instead
const MESSAGES: Record<string, string> = {
  invalid_dates: "Those dates don't work. Choose a stay of 1 to 30 nights, starting today or later.",
  too_many_guests: "That room is too small for your group. Try a bigger one.",
  no_availability: "That room type just sold out for those dates. Try other dates.",
  not_allowed: "We couldn't find that booking on your account.",
  invalid_transition: "This booking can no longer be changed.",
};

export function bookingErrorMessage(error: { message: string }) {
  return MESSAGES[error.message] ?? "Something went wrong. Please try again.";
}
