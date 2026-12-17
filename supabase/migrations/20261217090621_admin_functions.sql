-- ========== Move a booking to its next step ==========
-- src/lib/booking-status.ts holds the same steps, to pick the buttons. This is the copy that counts.
create function public.admin_set_booking_status(p_booking_id uuid, p_status text)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking bookings;
begin
  if not is_admin() then
    raise exception 'not_allowed';
  end if;

  -- The lock makes two people at the desk take turns, so the second one sees what the first did
  select * into v_booking from bookings where id = p_booking_id for update;
  if not found then
    raise exception 'not_allowed';
  end if;

  if (v_booking.status, p_status) not in (
    ('pending', 'confirmed'),
    ('pending', 'cancelled'),
    ('confirmed', 'checked_in'),
    ('confirmed', 'cancelled'),
    ('checked_in', 'checked_out')
  ) then
    raise exception 'invalid_transition';
  end if;
  if p_status = 'checked_out' and v_booking.payment_status <> 'paid' then  -- pay before you leave
    raise exception 'invalid_transition';
  end if;

  update bookings
  set status = p_status,
      payment_status = case when p_status = 'cancelled' and payment_status = 'paid' then 'refunded' else payment_status end
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

-- ========== Take payment at the desk ==========
create function public.admin_mark_paid(p_booking_id uuid)
returns public.bookings
language plpgsql
security definer set search_path = public
as $$
declare
  v_booking bookings;
begin
  if not is_admin() then
    raise exception 'not_allowed';
  end if;

  update bookings set payment_status = 'paid'
  where id = p_booking_id and payment_status = 'unpaid' and status <> 'cancelled'
  returning * into v_booking;

  if not found then
    raise exception 'invalid_transition';
  end if;
  return v_booking;
end;
$$;

-- ========== Who may call what ==========
-- Any signed-in user can call these, but is_admin() turns guests away inside.
revoke execute on function
  public.admin_set_booking_status(uuid, text),
  public.admin_mark_paid(uuid)
from public, anon, authenticated;

grant execute on function
  public.admin_set_booking_status(uuid, text),
  public.admin_mark_paid(uuid)
to authenticated;

-- Admins change bookings only through the functions above, so nobody can skip a step.
drop policy "Admins update bookings" on public.bookings;