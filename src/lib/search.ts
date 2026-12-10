import { fromISODate, nights as nightsBetween, toISODate, todayISO } from "./dates";

export const MAX_GUESTS = 5;
export const MAX_NIGHTS = 30;

type Params = Record<string, string | string[] | undefined>;
export type Search = { checkIn: string; checkOut: string; guests: number; nights: number; error?: string };

// Round-tripping rejects days that don't exist, like 30 February
const isISODate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && toISODate(fromISODate(s)) === s;

const NO_STAY = { checkIn: "", checkOut: "", nights: 0 };

// nights > 0 means a complete, valid stay
export function parseSearch(params: Params, today = todayISO()): Search {
  const guests = Number(params.guests ?? 2);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS)
    return { ...NO_STAY, guests: 2, error: `Rooms take 1 to ${MAX_GUESTS} guests.` };

  const { checkIn, checkOut } = params;
  if (checkIn === undefined && checkOut === undefined) return { ...NO_STAY, guests };
  if (!isISODate(checkIn) || !isISODate(checkOut))
    return { ...NO_STAY, guests, error: "Those dates don't look right." };
  if (checkIn < today) return { ...NO_STAY, guests, error: "Check-in can't be in the past." };

  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1 || nights > MAX_NIGHTS)
    return { ...NO_STAY, guests, error: `A stay is 1 to ${MAX_NIGHTS} nights.` };

  return { checkIn, checkOut, guests, nights };
}

// "?checkIn=…&checkOut=…&guests=…", so the stay follows the guest from page to page
export function stayQuery({ checkIn, checkOut, guests, nights }: Search) {
  return nights > 0 ? `?${new URLSearchParams({ checkIn, checkOut, guests: String(guests) })}` : "";
}