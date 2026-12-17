begin;
select plan(5);
truncate room_types cascade; -- start with no rooms or bookings; the rollback at the end brings them back

-- 1. the bookings table exists
select has_table('public', 'bookings', 'bookings exists');

-- 2. two room types can't share a slug (the URL name, e.g. "dragon-suite")
select col_is_unique('public', 'room_types', 'slug', 'room type slugs are unique');

-- test data: one user, one room type, one room
insert into auth.users (id, email)
  values ('00000000-0000-0000-0000-000000000001', 'g@test.dev');
insert into room_types (id, name, slug, price_per_night_cents, capacity)
  values ('10000000-0000-0000-0000-000000000001', 'Std', 'std', 250000, 2);
insert into rooms (id, room_type_id, number)
  values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '101');

-- a booking for 10 to 12 Jan
insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method)
  values ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
          '2027-01-10', '2027-01-12', 1, 500000, 'pay_at_hotel');

-- 3. an overlapping booking (11 to 13 Jan) must be rejected
select throws_ok(
  $$insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method)
    values ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
            '2027-01-11', '2027-01-13', 1, 1, 'pay_at_hotel')$$,
  '23P01', null, 'overlapping booking rejected');

-- 4. but checking in the day the last guest leaves is fine
select lives_ok(
  $$insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method)
    values ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
            '2027-01-12', '2027-01-14', 1, 1, 'pay_at_hotel')$$,
  'same-day turnover allowed');

-- 5. signing up automatically creates a profile
select is((select count(*)::int from profiles
           where id = '00000000-0000-0000-0000-000000000001'), 1, 'profile auto-created');

select * from finish();
rollback;
