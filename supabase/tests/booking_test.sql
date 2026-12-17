begin;
select plan(19);

-- ---------- test data: one room type (2 guests, ₱2,500 a night) with a single room ----------
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'guest-a@test.dev'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'guest-b@test.dev');
insert into room_types (id, name, slug, price_per_night_cents, capacity)
  values ('10000000-0000-0000-0000-000000000001', 'Test room', 'test-room', 250000, 2);
insert into rooms (id, room_type_id, number)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'T101');

-- Shortcuts: book the test room from today + p_in to today + p_out, and look it up in the search
create function pg_temp.book(p_in int, p_out int, p_guests int default 2, p_method text default 'pay_at_hotel')
returns bookings language sql as $$
  select * from create_booking('10000000-0000-0000-0000-000000000001',
    (now() at time zone 'Asia/Manila')::date + p_in, (now() at time zone 'Asia/Manila')::date + p_out, p_guests, p_method);
$$;
create function pg_temp.found(p_in int, p_out int)
returns int language sql as $$
  select count(*)::int from available_room_types(
    (now() at time zone 'Asia/Manila')::date + p_in, (now() at time zone 'Asia/Manila')::date + p_out, 2)
  where slug = 'test-room';
$$;

-- ---------- guest A books ----------
set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000001"}';

select throws_ok('select pg_temp.book(-1, 2)', 'P0001', 'invalid_dates', 'rejects a check-in in the past');
select throws_ok('select pg_temp.book(5, 5)',  'P0001', 'invalid_dates', 'rejects a stay of no nights');
select throws_ok('select pg_temp.book(5, 36)', 'P0001', 'invalid_dates', 'rejects 31 nights');
select throws_ok('select pg_temp.book(5, 7, 3)', 'P0001', 'too_many_guests', 'rejects 3 guests in a room for 2');

select is((select total_cents from pg_temp.book(5, 7)), 500000, 'the database works out the total: 2 nights = ₱5,000');
select throws_ok($$select pg_temp.book(10, 12, 2, 'online')$$, '23514', null, 'paying online is closed until Stripe can take the money');
select pg_temp.book(10, 12);  -- marked as paid below

-- ---------- a visitor who isn't signed in ----------
set local role anon;
set local request.jwt.claims = '{}';

select is(pg_temp.found(6, 8), 0, 'search hides a room that is taken');
select is(pg_temp.found(7, 9), 1, 'search shows it again from check-out day');
select throws_ok('select pg_temp.book(20, 22)', '42501', null, 'visitors must sign in to book');

-- ---------- guest B wants the same dates ----------
set local role authenticated;
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000002"}';

select throws_ok('select pg_temp.book(6, 8)', 'P0001', 'no_availability', 'the last room cannot be booked twice');

reset role;  -- the owner can see every booking, so it can look up guest A's
select set_config('test.paid', (select id::text from bookings where check_in = (now() at time zone 'Asia/Manila')::date + 10
  and user_id = 'aaaaaaaa-0000-0000-0000-000000000001'), true);
select set_config('test.hotel', (select id::text from bookings where check_in = (now() at time zone 'Asia/Manila')::date + 5
  and user_id = 'aaaaaaaa-0000-0000-0000-000000000001'), true);
update bookings set payment_status = 'paid' where id = current_setting('test.paid')::uuid;
set local role authenticated;

select throws_ok($$select cancel_booking(current_setting('test.hotel')::uuid)$$,
  'P0001', 'not_allowed', 'a guest cannot cancel someone else''s booking');

-- ---------- guest A cancels ----------
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000001"}';

select is((select status from cancel_booking(current_setting('test.hotel')::uuid)), 'cancelled', 'a guest can cancel their own');
select is((select payment_status from cancel_booking(current_setting('test.paid')::uuid)), 'refunded', 'a paid booking is refunded');
select throws_ok($$select cancel_booking(current_setting('test.hotel')::uuid)$$,
  'P0001', 'invalid_transition', 'a booking cannot be cancelled twice');

select pg_temp.book(0, 1);
select throws_ok($$select cancel_booking((select id from bookings where status = 'confirmed'))$$,
  'P0001', 'invalid_transition', 'too late to cancel on the day of arrival');

-- ---------- the cancelled room is free again ----------
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000002"}';
select lives_ok('select pg_temp.book(6, 8)', 'guest B can now book those dates');

-- ---------- arrival time ----------
-- The arrival time is optional, and starts when check-in opens (2 PM)
create function pg_temp.book_arriving(p_in int, p_hour int)
returns bookings language sql as $$
  select * from create_booking('10000000-0000-0000-0000-000000000001',
    (now() at time zone 'Asia/Manila')::date + p_in, (now() at time zone 'Asia/Manila')::date + p_in + 1, 2, 'pay_at_hotel', p_hour);
$$;
select is((select arrival_hour::int from pg_temp.book_arriving(15, 18)), 18, 'the arrival time is saved');
select is((select arrival_hour::int from pg_temp.book(16, 17)), null, 'a guest can book without an arrival time');
select throws_ok('select pg_temp.book_arriving(18, 9)', '23514', null, 'rejects arriving before check-in opens');

select * from finish();
rollback;
