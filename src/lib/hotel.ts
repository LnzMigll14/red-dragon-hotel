// The hotel's facts in one place, so the nav, footer and sections never disagree.
// shortcut: fictional address and inbox; replace them here when the real ones are decided
export const HOTEL = {
  street: "Jade Gate Avenue",
  district: "Old Harbour",
  email: "stay@reddragon.example",
  checkIn: "2:00 PM",
  checkOut: "12:00 noon",
} as const;

export const HOTEL_PHOTOS = [
  { src: "/images/lounge.webp", alt: "Lobby lounge with deep armchairs around low tables, a fireplace and lit display cabinets" },
  { src: "/images/bath.webp", alt: "Marble bathroom with a freestanding tub under warm wall lamps" },
  { src: "/images/breakfast.webp", alt: "Breakfast of fruit, granola and fresh milk by a bright window" },
];
