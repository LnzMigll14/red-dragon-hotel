-- btree_gist lets one constraint compare a room id (=) and a date range (&&) together
create extension if not exists btree_gist;

-- ========== PROFILES: one per signed-up user ==========
create table public.profiles (
  id         uuid primary key references auth.users on delete cascade,  -- same id as the login account
  full_name  text,
  phone      text,
  role       text not null default 'guest' check (role in ('guest', 'admin')),
  created_at timestamptz not null default now()
);

-- ========== ROOM TYPES: what you sell ==========
create table public.room_types (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  text not null unique check (slug ~ '^[a-z0-9-]+$'),  -- used in URLs: /rooms/dragon-suite
  description           text,
  price_per_night_cents int  not null check (price_per_night_cents > 0),     -- ₱2,500.00 = 250000
  capacity              int  not null check (capacity between 1 and 10),
  amenities             text[] not null default '{}',
  photos                text[] not null default '{}',
  is_active             boolean not null default true
);

-- ========== ROOMS: the physical units ==========
create table public.rooms (
  id           uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references public.room_types on delete restrict,  -- can't delete a type that still has rooms
  number       text not null unique,
  status       text not null default 'available' check (status in ('available', 'maintenance'))
);

-- ========== BOOKINGS ==========
create table public.bookings (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles on delete restrict,
  room_id           uuid not null references public.rooms on delete restrict,
  check_in          date not null,
  check_out         date not null,
  guests            int  not null check (guests >= 1),
  total_cents       int  not null check (total_cents >= 0),
  status            text not null default 'pending'
                    check (status in ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  payment_method    text not null check (payment_method in ('online', 'pay_at_hotel')),
  payment_status    text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  stripe_session_id text unique,
  created_at        timestamptz not null default now(),

  constraint bookings_dates_valid check (check_out > check_in),

  -- THE key rule: one room can't have two overlapping stays.
  -- '[)' means check_in is included and check_out is not, so a guest can
  -- arrive on the day the last one leaves. Cancelled bookings don't count.
  constraint bookings_no_overlap exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status <> 'cancelled')
);

create index bookings_user_id_idx on public.bookings (user_id);  -- speeds up "my bookings"

-- ========== REVIEWS: one per booking ==========
create table public.reviews (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings on delete cascade,
  user_id    uuid not null references public.profiles on delete cascade,
  rating     int  not null check (rating between 1 and 5),
  comment    text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now()
);

-- ========== Auto-create a profile when someone signs up ==========
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public   -- runs with owner rights; search_path pinned for safety
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();