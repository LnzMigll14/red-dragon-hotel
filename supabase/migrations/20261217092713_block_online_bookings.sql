-- Nothing takes or checks online payments yet, so an "online" booking would hold its room unpaid forever.
-- The checkout page doesn't offer it, but anyone signed in could call create_booking directly.
-- Task 7 (Stripe) drops this rule.
alter table public.bookings
  add constraint bookings_no_online_yet check (payment_method = 'pay_at_hotel');
