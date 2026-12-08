-- ========== Helper: is the current user an admin? ==========
-- security definer: runs with the owner's rights, so it can read profiles
-- without triggering the profiles rules itself (that would loop forever).
create function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ========== Turn RLS on: from here, every row is hidden unless a policy allows it ==========
alter table public.profiles   enable row level security;
alter table public.room_types enable row level security;
alter table public.rooms      enable row level security;
alter table public.bookings   enable row level security;
alter table public.reviews    enable row level security;

-- ========== ROOM TYPES ==========
create policy "Active room types are public"
  on public.room_types for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "Admins manage room types"
  on public.room_types for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ========== ROOMS ==========
create policy "Rooms are public"
  on public.rooms for select
  to anon, authenticated
  using (true);

create policy "Admins manage rooms"
  on public.rooms for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ========== PROFILES ==========
create policy "Users read their own profile, admins read all"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Users update their own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Column lock: users may change only their name and phone, never their role.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- ========== BOOKINGS ==========
-- No insert policy for guests on purpose: bookings are created only through
-- the create_booking() function in Task 4, which calculates the price itself.
create policy "Guests read their own bookings, admins read all"
  on public.bookings for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "Admins update bookings"
  on public.bookings for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ========== REVIEWS ==========
-- Inserts come later through a function (Task 11) that checks the guest actually stayed.
create policy "Reviews are public"
  on public.reviews for select
  to anon, authenticated
  using (true);