begin;
select plan(13);

-- ---------- test data: an admin, a guest and the guest's two bookings ----------
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin@test.dev'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'guest@test.dev');
update profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
insert into room_types (id, name, slug, price_per_night_cents, capacity)
  values ('10000000-0000-0000-0000-000000000001', 'Test room', 'test-room', 250000, 2);
insert into rooms (id, room_type_id, number)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'T101');
insert into bookings (id, user_id, room_id, check_in, check_out, guests, total_cents, payment_method, status) values
  ('30000000-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001',
    '2030-01-01', '2030-01-03', 2, 500000, 'pay_at_hotel', 'pending'),
  ('30000000-0000-0000-0000-000000000002', 'bbbbbbbb-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001',
    '2030-02-01', '2030-02-03', 2, 500000, 'pay_at_hotel', 'confirmed');

-- Shortcuts: move booking 1 or 2 to a status, and mark it paid
create function pg_temp.move(p_booking int, p_status text) returns text language sql as $$
  select status from admin_set_booking_status(('30000000-0000-0000-0000-00000000000' || p_booking)::uuid, p_status);
$$;
create function pg_temp.pay(p_booking int) returns text language sql as $$
  select payment_status from admin_mark_paid(('30000000-0000-0000-0000-00000000000' || p_booking)::uuid);
$$;

-- ---------- visitors and guests are turned away ----------
set local role anon;
set local request.jwt.claims = '{}';
select throws_ok($$select pg_temp.move(1, 'confirmed')$$, '42501', null, 'visitors cannot change a booking');

set local role authenticated;
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000002"}';
select throws_ok($$select pg_temp.move(1, 'confirmed')$$, 'P0001', 'not_allowed', 'a guest cannot confirm their own booking');
select throws_ok('select pg_temp.pay(1)', 'P0001', 'not_allowed', 'a guest cannot mark their own booking paid');

-- ---------- the admin takes booking 1 from start to finish ----------
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000001"}';
select is(pg_temp.move(1, 'confirmed'), 'confirmed', 'a pending booking can be confirmed');
select throws_ok($$select pg_temp.move(1, 'checked_out')$$, 'P0001', 'invalid_transition', 'nobody checks out before checking in');
select is(pg_temp.move(1, 'checked_in'), 'checked_in', 'a confirmed guest can check in');
select throws_ok($$select pg_temp.move(1, 'checked_out')$$, 'P0001', 'invalid_transition', 'nobody checks out before paying');
select is(pg_temp.pay(1), 'paid', 'an unpaid booking can be marked paid');
select throws_ok('select pg_temp.pay(1)', 'P0001', 'invalid_transition', 'a booking is paid only once');
select is(pg_temp.move(1, 'checked_out'), 'checked_out', 'a paid guest can check out');

-- ---------- the admin cancels booking 2, which was paid ----------
select pg_temp.pay(2);
select pg_temp.move(2, 'cancelled');
select is((select status || ' ' || payment_status from bookings where id = '30000000-0000-0000-0000-000000000002'),
  'cancelled refunded', 'cancelling a paid booking refunds it');
select throws_ok($$select pg_temp.move(2, 'confirmed')$$, 'P0001', 'invalid_transition', 'a cancelled booking stays cancelled');

-- ---------- no way around the steps ----------
update bookings set status = 'confirmed' where id = '30000000-0000-0000-0000-000000000002';
select is((select status from bookings where id = '30000000-0000-0000-0000-000000000002'),
  'cancelled', 'an admin cannot change a booking directly');

select * from finish();
rollback;