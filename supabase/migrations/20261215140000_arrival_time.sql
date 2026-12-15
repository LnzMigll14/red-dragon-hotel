-- ========== When the guest expects to arrive ==========
-- The hour it starts, in hotel time: 15 means between 3 and 4 PM. null means they haven't said.
-- Only a note for the front desk: it changes neither the price nor the room.
alter table public.bookings
  add column arrival_hour smallint check (arrival_hour between 14 and 23);  -- 14 = check-in opens

-- A new parameter makes a second function beside the old one, so the old one has to go first.
drop function public.create_booking(uuid, date, date, int, text);

-- The same as before, plus p_arrival_hour
create function public.create_booking(
  p_room_type_id uuid, p_check_in date, p_check_out date, p_guests int, p_payment_method text,
  p_arrival_hour int default null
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

  insert into bookings (user_id, room_id, check_in, check_out, guests, total_cents, payment_method, status, arrival_hour)
  values (
    auth.uid(), v_room_id, p_check_in, p_check_out, p_guests,
    (p_check_out - p_check_in) * v_type.price_per_night_cents,  -- priced here, never by the browser
    p_payment_method,
    case p_payment_method when 'pay_at_hotel' then 'confirmed' else 'pending' end,
    p_arrival_hour
  )
  returning * into v_booking;

  return v_booking;
exception
  when exclusion_violation then  -- bookings_no_overlap, the last line of defence
    raise exception 'no_availability';
end;
$$;

revoke execute on function public.create_booking(uuid, date, date, int, text, int) from public, anon, authenticated;
grant execute on function public.create_booking(uuid, date, date, int, text, int) to authenticated;
