# Taskyard: local jobs and tool rental marketplace (demo)

**Live demo:** https://vaibhav-kumar-dev.github.io/taskyard-marketplace/
**Demo video:** [screenshots/taskyard-demo.mp4](screenshots/taskyard-demo.mp4) (1 min 45 s, captions, no sound)

![Taskyard on desktop and phone](screenshots/cover.jpg)

A working front-end demo of a two-sided local marketplace. Customers post small jobs and rent tools.
Pros send offers, run a shared job timer and turn it into an invoice. An admin keeps the trust and
safety queue clear. Every person, business, address and price in it is sample data, and no real
payment happens.

Switch between the three roles from the side bar (or the menu on a phone) and the same data moves
through each view.

## What you can try

**Customer**
- Browse open tasks and tools on a map of a made-up town, filter by category, search.
- Post a task in three steps (what, where and when, budget) with suggested price ranges.
- Compare offers: fixed or hourly, rating, ID check, insurance, reply time, message.
- Chat before booking. Phone numbers, emails and "pay cash" messages trigger a warning.
- Accept an offer and pay into escrow. Follow the job on a live timer with the parts list.
- Approve the invoice (or open a dispute), see the payout split and the refund, leave a review.
- Rent a tool from a business or a neighbour: pick days on a calendar, deposit held, handover checklist.

**Pro**
- Job board filtered by skills, with a map. Send fixed or hourly offers.
- Start, pause and resume the job timer. Log parts as you use them.
- Mark the job done: time is billed in 15-minute steps, parts are added, and the invoice is checked
  against the price cap the customer agreed to. See the fee and your payout.

**Admin**
- Booked value, platform revenue and queue size at a glance, plus a weekly chart.
- Approve new pros, remove reported listings, act on off-platform payment attempts.
- Settle disputes: refund, release, or split 50/50.
- Change the platform fee, auto-release window and price cap. Payouts update right away.

## Booking states

```
offer accepted -> paid into escrow -> in progress (timer) -> invoice sent -> approved, paid out
                                                     \-> disputed -> refunded | released | split 50/50
tool rentals:   requested -> confirmed (deposit held) -> picked up -> returned, deposit released
```

All money maths lives in one small module ([src/lib/booking.js](src/lib/booking.js)): quote totals,
tracked time, billable hours, invoice, price cap and payout.

## Screenshots

| Offers on a task | Admin queue and fees |
|---|---|
| ![Offers](screenshots/offers-desktop.png) | ![Admin](screenshots/admin-desktop.png) |

## Stack

- **Vue 3** with `<script setup>` single file components
- **Pinia** store for tasks, offers, bookings, messages and the admin queue, saved to `localStorage`
- **Vue Router** with hash routes, so it runs on GitHub Pages with no server
- **Vite** build into `docs/`
- Hand-drawn **SVG** town map with price-tag pins that fits itself to the results. No map API key.
- Icons from lucide, fonts Bricolage Grotesque and Public Sans (self-hosted, SIL Open Font License)

```
src/
  App.vue                 shell, role switcher, navigation
  stores/market.js        state and every action (post, offer, accept, escrow, timer, invoice, dispute...)
  lib/booking.js          quote, invoice, payout and status helpers
  data/seed.js            sample town, people, tasks, tools and bookings
  components/             TownMap, PriceTag, StatusTimeline, ChatThread, Sheet, Avatar, Stars
  views/                  Explore, PostTask, TaskDetail, ToolDetail, Bookings, BookingDetail,
                          ProviderBoard, Admin, About
```

## Run it locally

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into docs/ (served by GitHub Pages)
```

Use **Reset demo data** in the side bar to start over.

## For a production version

- Supabase or Laravel for accounts, Postgres and row level security per role
- Stripe Connect for held payments, payouts and the platform fee
- Private photo storage for tool handovers and proof of work
- Push, email and SMS alerts for new offers, approvals and disputes
- Installable phone app (PWA) for pros on the road

## License

Code: MIT. Fonts: SIL Open Font License 1.1 (see `src/assets/fonts`).

Built by Vaibhav Kumar.
