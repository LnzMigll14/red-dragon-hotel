// shortcut: hardcoded until the Supabase client exists, then select from room_types where is_active (same field names)
export const ROOM_TYPES = [
  {
    slug: "standard",
    name: "Standard",
    capacity: 2,
    price_per_night_cents: 250000,
    description: "Queen bed, fine linen and a quiet desk by the window.",
    photo: "/images/rooms/standard.webp",
    alt: "Queen bed in ivory linen with a deep-red throw, beside a wooden writing desk at a tall window",
  },
  {
    slug: "deluxe",
    name: "Deluxe",
    capacity: 3,
    price_per_night_cents: 400000,
    description: "King bed, a reading chair and room to spread out.",
    photo: "/images/rooms/deluxe.webp",
    alt: "King bed with a red velvet bench at its foot, a leather armchair by the window and walnut-panelled walls",
  },
  {
    slug: "family",
    name: "Family",
    capacity: 5,
    price_per_night_cents: 600000,
    description: "A bedroom plus a living and dining room for everyone.",
    photo: "/images/rooms/family.webp",
    alt: "Living and dining room with a round table for six and a sofa, opening onto a separate bedroom",
  },
  {
    slug: "dragon-suite",
    name: "Dragon Suite",
    capacity: 4,
    price_per_night_cents: 1200000,
    description: "Our finest: a private plunge pool above the sea.",
    photo: "/images/rooms/dragon-suite.webp",
    alt: "Suite terrace with a private infinity pool and loungers, overlooking palm-covered hills and the sea at sunset",
  },
];
