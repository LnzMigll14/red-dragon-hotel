-- My bookings shows the room's name and photo, so a guest must still be able to read
-- a room type they booked after the hotel retires it. Search and checkout filter on
-- is_active themselves, so it stays hidden there.
create policy "Guests see room types they booked"
  on public.room_types for select
  to authenticated
  using (exists (
    select 1
    from public.bookings b
    join public.rooms r on r.id = b.room_id
    where r.room_type_id = room_types.id and b.user_id = auth.uid()
  ));
