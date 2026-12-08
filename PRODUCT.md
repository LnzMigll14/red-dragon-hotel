# Red Dragon Hotel — Product

> Inferred from `docs/superpowers/specs/2026-12-08-red-dragon-hotel-design.md` and the owner's brief ("premium and dynamic, but user friendly and balanced"). No separate interview was run. Lines marked *(assumed)* should be confirmed.

## What it is
A reservation and management system for a single premium hotel, built as a portfolio project with real-feeling flows: Stripe test payments, emails and role security.

## Who uses it
- **Guests**, browsing on phone or desktop and comparing rooms by price and photos. They want certainty: what the room looks like, the total cost, and whether it's confirmed.
- **Front-desk admins** at a desktop all day. They want today's arrivals and departures, fast status changes, and no surprises.

## Surfaces and modes
| Surface | Mode | Success looks like |
|---|---|---|
| Home / landing | Persuade | Guest searches dates within 10 seconds |
| Room search, room detail | Persuade → Operate | Guest picks a room knowing the total |
| Checkout, confirmation | Operate | Booking done in under a minute, no doubt it worked |
| My bookings | Operate | Guest finds and manages a stay at a glance |
| Admin dashboard, bookings, rooms | Operate | Desk processes a check-in in two clicks |

## Personality
Imperial, calm, warm. Power held at rest, like the brand dragon. Premium comes from restraint and craft, not ornament. Motion is quick and purposeful.

## Brand
Direction A · Imperial. Tokens are in the spec's Brand section. Canvas: https://claude.ai/artifact/AwV1m1CGqdTh51V2YcQd4D

## Anti-references
Esports or gaming styling. Generic Bootstrap hotel templates. Gold-gradient "luxury" clichés. Dashboards full of charts nobody reads.

## Facts still open
- Location: city and district *(unknown; placeholders used)*
- Check-in 2:00 PM, check-out 12:00 NN *(assumed)*
- Amenities: pool, restaurant, lounge *(assumed from stand-in photos)*
- Every photograph is a stand-in from Wikimedia Commons and the Taste library, to be replaced with the hotel's own.
