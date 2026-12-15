-- The hotel's rooms. Safe to run twice: anything already there is left alone.
insert into room_types (slug, name, capacity, price_per_night_cents, description, photos, amenities) values
  ('standard', 'Standard', 2, 250000,
   'Queen bed, fine linen and a quiet desk by the window.',
   '{/images/rooms/standard.webp}',
   '{Queen bed,Writing desk by the window,Rain shower,Breakfast included,Wi-Fi}'),
  ('deluxe', 'Deluxe', 3, 400000,
   'King bed, a reading chair and room to spread out.',
   '{/images/rooms/deluxe.webp}',
   '{King bed,Reading chair,Bath and rain shower,Breakfast included,Wi-Fi}'),
  ('family', 'Family', 5, 600000,
   'A bedroom plus a living and dining room for everyone.',
   '{/images/rooms/family.webp}',
   '{Separate bedroom,Living and dining room,Sofa bed,Breakfast for five,Wi-Fi}'),
  ('dragon-suite', 'Dragon Suite', 4, 1200000,
   'Our finest: a private plunge pool above the sea.',
   '{/images/rooms/dragon-suite.webp}',
   '{Private plunge pool,Terrace above the sea,King bed,Marble bath,Breakfast for four,Butler on call}')
on conflict (slug) do nothing;

-- Three rooms of each type: 101 to 103 are Standard, 201 to 203 Deluxe, and so on
insert into rooms (room_type_id, number)
select t.id, (f.floor * 100 + n)::text
from (values ('standard', 1), ('deluxe', 2), ('family', 3), ('dragon-suite', 4)) as f (slug, floor)
join room_types t using (slug)
cross join generate_series(1, 3) as n
on conflict (number) do nothing;
