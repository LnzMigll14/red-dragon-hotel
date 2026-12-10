export const PAYMENT_METHODS = [
  {
    value: "online",
    title: "Pay now by card",
    body: "Secure checkout by Stripe. Your room is confirmed the moment payment goes through.",
    confirmed: "Paid by card",
  },
  {
    value: "pay_at_hotel",
    title: "Pay at the hotel",
    body: "Reserve now and settle at the front desk when you arrive.",
    confirmed: "Pay at the front desk on arrival",
  },
] as const;