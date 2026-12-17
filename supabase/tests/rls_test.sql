begin;
select plan(7);
truncate room_types cascade; -- start with no rooms or bookings; the rollback at the end brings them back

-- ---------- test data (created as the database owner, which bypasses RLS) ----------
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'guest-a@test.dev'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'guest-b@test.dev'),
  ('cccccccc-0000-0000-0000-000000000003', 'admin@test.dev');
update profiles set role = 'admin' where id = 'cccccccc-0000-0000-0000-000000000003';

insert into room_types (id, name, slug, price_per_night_cents, capacity, is_active) values
  ('10000000-0000-0000-0000-000000000001', 'Standard', 'standard', 250000, 2, true),
  ('10000000-0000-0000-0000-000000000002', 'Retired',  'retired',  100000, 2, false);
insert into rooms (id, room_type_id, number) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '101'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '102');

insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '2027-01-10', '2027-01-12', 1, 500000, 'pay_at_hotel'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '2027-02-10', '2027-02-12', 1, 500000, 'pay_at_hotel');

-- ---------- act as guest A ----------
set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000001"}';

select throws_ok(
  $$update profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001'$$,
  '42501', null, 'guest cannot make themselves admin');

select is((select count(*)::int from bookings), 1, 'guest sees only their own bookings');

select throws_ok(
  $$insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method)
    values ('aaaaaaaa-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
            '2027-03-10', '2027-03-12', 1, 1, 'pay_at_hotel')$$,
  '42501', null, 'guest cannot insert a booking directly (and pick their own price)');

select is((select count(*)::int from room_types), 1, 'guest cannot see a retired room type they never booked');

-- ---------- act as guest B, who booked the retired room ----------
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000002"}';
select is((select t.name from bookings b join rooms r on r.id = b.room_id join room_types t on t.id = r.room_type_id),
  'Retired', 'guest still sees a retired room type they booked');

-- ---------- act as the admin ----------
set local request.jwt.claims = '{"sub": "cccccccc-0000-0000-0000-000000000003"}';
select is((select count(*)::int from bookings), 2, 'admin sees every booking');

-- ---------- act as a visitor who isn't logged in ----------
set local role anon;
set local request.jwt.claims = '{}';
select is((select count(*)::int from room_types), 1, 'visitors see active room types only');

select * from finish();
rollback;
