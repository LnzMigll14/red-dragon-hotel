-- ========== Today at the hotel ==========
-- The database clock runs on UTC, which is still yesterday until 8am in Manila.
create function public.hotel_today()
returns date
language sql
stable
set search_path = public
as $$
  select (now() at time zone 'Asia/Manila')::date;
$$;

-- ========== Rooms nobody has booked for these dates ==========
create function public.free_rooms(p_check_in date, p_check_out date)
returns setof public.rooms
language sql
stable
set search_path = public
as $$
  select r.*
  from rooms r
  where r.status = 'available'
    and not exists (
      select 1 from bookings b
      where b.room_id = r.id
        and b.status <> 'cancelled'
        and daterange(b.check_in, b.check_out, '[)') && daterange(p_check_in, p_check_out, '[)')
    );
$$;

-- ========== Search: room types with at least one free room ==========
-- security definer: RLS hides other guests' bookings, so without it every room would look free.
create function public.available_room_types(p_check_in date, p_check_out date, p_guests int)
returns setof public.room_types
language sql
stable
security definer set search_path = public
as $$
  select t.*
  from room_types t
  where t.is_active
    and t.capacity >= p_guests
    and exists (select 1 from free_rooms(p_check_in, p_check_out) r where r.room_type_id = t.id)
  order by t.price_per_night_cents;
$$;

-- ========== Book a room ==========
create function public.create_booking(
  p_room_type_id uuid, p_check_in date, p_check_out date, p_guests int, p_payment_method text
)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_type    room_types;
  v_room_id uuid;
  v_booking bookings;
begin
  if p_check_in < hotel_today() or p_check_out <= p_check_in or p_check_out - p_check_in > 30 then
    raise exception 'invalid_dates';
  end if;

  -- The lock makes guests booking the same room type take turns, so the next one sees this booking
  select * into v_type from room_types
  where id = p_room_type_id and is_active
  for no key update;

  if not found then
    raise exception 'no_availability';
  end if;
  if p_guests > v_type.capacity then
    raise exception 'too_many_guests';
  end if;

  select id into v_room_id from free_rooms(p_check_in, p_check_out)
  where room_type_id = v_type.id
  order by number
  limit 1;

  if not found then
    raise exception 'no_availability';
  end if;

  insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method, status)
  values (
    auth.uid(), v_room_id, p_check_in, p_check_out, p_guests,
    (p_check_out - p_check_in) * v_type.price_per_night_cents,  -- priced here, never by the browser
    p_payment_method,
    case p_payment_method when 'pay_at_hotel' then 'confirmed' else 'pending' end
  )
  returning * into v_booking;

  return v_booking;
exception
  when exclusion_violation then  -- bookings_no_overlap, the last line of defence
    raise exception 'no_availability';
end;
$$;

-- ========== Cancel your own booking ==========
create function public.cancel_booking(p_booking_id uuid)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking bookings;
begin
  select * into v_booking from bookings
  where id = p_booking_id and user_id = auth.uid()
  for update;

  if not found then
    raise exception 'not_allowed';
  end if;
  if v_booking.status not in ('pending', 'confirmed') or v_booking.check_in <= hotel_today() then
    raise exception 'invalid_transition';
  end if;

  update bookings
  set status = 'cancelled',
      payment_status = case payment_status when 'paid' then 'refunded' else payment_status end
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

-- ========== Who may call what ==========
-- Functions start out callable by everyone, so close them all, then open what each visitor needs.
revoke execute on function
  public.hotel_today(),
  public.free_rooms(date, date),
  public.available_room_types(date, date, int),
  public.create_booking(uuid, date, date, int, text),
  public.cancel_booking(uuid)
from public, anon, authenticated;

grant execute on function public.available_room_types(date, date, int) to anon, authenticated;
grant execute on function public.create_booking(uuid, date, date, int, text) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
