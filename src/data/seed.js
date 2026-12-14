// Sample data for the demo. Every person, business and address here is made up.
// Times are generated relative to "now" so the demo always looks current.

const H = 3600_000
const D = 24 * H

export const DISTRICTS = [
  { id: 'harbour', name: 'Harbour', x: 300, y: 470 },
  { id: 'oldmill', name: 'Old Mill', x: 455, y: 300 },
  { id: 'northfield', name: 'Northfield', x: 640, y: 150 },
  { id: 'linden', name: 'Linden Park', x: 690, y: 360 },
  { id: 'quarry', name: 'Quarry Hill', x: 850, y: 230 },
  { id: 'riverside', name: 'Riverside', x: 560, y: 520 }
]

export const CATEGORIES = [
  { id: 'assembly', name: 'Assembly', icon: 'Hammer' },
  { id: 'repairs', name: 'Repairs', icon: 'Wrench' },
  { id: 'moving', name: 'Moving', icon: 'Truck' },
  { id: 'garden', name: 'Garden', icon: 'Sprout' },
  { id: 'cleaning', name: 'Cleaning', icon: 'Sparkles' }
]

export const TOOL_CATEGORIES = [
  { id: 'power', name: 'Power tools', icon: 'Drill' },
  { id: 'garden', name: 'Garden', icon: 'Shovel' },
  { id: 'cleaning', name: 'Cleaning', icon: 'SprayCan' },
  { id: 'moving', name: 'Moving', icon: 'Boxes' }
]

export function makeSeed() {
  const now = Date.now()
  const at = (offset) => new Date(now + offset).toISOString()

  const users = [
    { id: 'u-maya', name: 'Maya Fernandes', kind: 'customer', district: 'linden', joined: at(-210 * D), initials: 'MF', hue: 162 },
    { id: 'u-tom', name: 'Tom Okafor', kind: 'customer', district: 'oldmill', joined: at(-90 * D), initials: 'TO', hue: 28 },
    { id: 'u-lena', name: 'Lena Vos', kind: 'customer', district: 'northfield', joined: at(-400 * D), initials: 'LV', hue: 300, rentsTools: true },
    { id: 'u-priya', name: 'Priya Raman', kind: 'customer', district: 'harbour', joined: at(-35 * D), initials: 'PR', hue: 340 },
    { id: 'u-jonas', name: 'Jonas Berg', kind: 'customer', district: 'riverside', joined: at(-150 * D), initials: 'JB', hue: 210, rentsTools: true },

    { id: 'p-rafael', name: 'Rafael Costa', business: 'Fix-It Rafael', kind: 'provider', district: 'oldmill', skills: ['assembly', 'repairs'], rate: 40, rating: 4.9, reviews: 132, responseMins: 12, verified: true, insured: true, initials: 'RC', hue: 150, joined: at(-700 * D) },
    { id: 'p-green', name: 'Aiko Tanaka', business: 'GreenPatch Gardens', kind: 'provider', district: 'northfield', skills: ['garden'], rate: 35, rating: 4.8, reviews: 88, responseMins: 25, verified: true, insured: true, initials: 'AT', hue: 95, joined: at(-500 * D) },
    { id: 'p-vans', name: 'Marcus Hale', business: 'Two Vans Moving', kind: 'provider', district: 'harbour', skills: ['moving', 'assembly'], rate: 55, rating: 4.7, reviews: 61, responseMins: 40, verified: true, insured: true, initials: 'MH', hue: 20, joined: at(-300 * D) },
    { id: 'p-nadia', name: 'Nadia Petrova', business: 'Spotless by Nadia', kind: 'provider', district: 'riverside', skills: ['cleaning'], rate: 30, rating: 4.9, reviews: 204, responseMins: 18, verified: true, insured: false, initials: 'NP', hue: 260, joined: at(-820 * D) },
    { id: 'p-ben', name: 'Ben Adeyemi', business: "Ben's Tool Shed", kind: 'provider', district: 'oldmill', skills: ['repairs'], rate: 38, rating: 4.6, reviews: 47, responseMins: 30, verified: true, insured: true, initials: 'BA', hue: 45, joined: at(-260 * D) },
    { id: 'p-dan', name: 'Dan Mercer', business: 'QuickFix Pro', kind: 'provider', district: 'quarry', skills: ['repairs'], rate: 45, rating: 4.1, reviews: 19, responseMins: 55, verified: true, insured: false, initials: 'DM', hue: 0, joined: at(-60 * D) },
    { id: 'p-omar', name: 'Omar Haddad', business: 'Sunny Windows', kind: 'provider', district: 'riverside', skills: ['cleaning'], rate: 32, rating: 0, reviews: 0, responseMins: 0, verified: false, insured: true, initials: 'OH', hue: 190, joined: at(-2 * D) }
  ]

  const tasks = [
    { id: 't-101', title: 'Assemble a 2-door wardrobe', category: 'assembly', customerId: 'u-maya', district: 'linden', pin: { x: 705, y: 385 },
      details: 'Flat-pack wardrobe, 2 m tall, 2 sliding doors. All parts and the manual are here. Needs fixing to the wall.',
      budgetMin: 80, budgetMax: 120, when: 'Sat morning', createdAt: at(-5 * H), status: 'open' },
    { id: 't-102', title: 'Mount a 55-inch TV on a brick wall', category: 'repairs', customerId: 'u-tom', district: 'oldmill', pin: { x: 470, y: 270 },
      details: 'Bracket is bought. Would like cables hidden in a trunking channel.', budgetMin: 60, budgetMax: 90, when: 'Any weekday evening', createdAt: at(-26 * H), status: 'open' },
    { id: 't-103', title: 'Mow the lawn every week, June to August', category: 'garden', customerId: 'u-lena', district: 'northfield', pin: { x: 620, y: 170 },
      details: 'Front and back lawn, about 120 m². Green bin for clippings. Mower available in the shed.', budgetMin: 30, budgetMax: 40, when: 'Weekly, flexible', recurring: true, createdAt: at(-2 * D), status: 'open' },
    { id: 't-104', title: 'Move a sofa and 6 boxes across town', category: 'moving', customerId: 'u-priya', district: 'harbour', pin: { x: 280, y: 500 },
      details: 'From Harbour (2nd floor, lift) to Quarry Hill (ground floor). 3-seat sofa and 6 medium boxes.', budgetMin: 90, budgetMax: 140, when: 'Next Sunday', createdAt: at(-8 * H), status: 'open' },
    { id: 't-105', title: 'Deep clean after a renovation, 2-bed flat', category: 'cleaning', customerId: 'u-jonas', district: 'riverside', pin: { x: 585, y: 545 },
      details: 'Plaster dust everywhere. Windows inside, kitchen, bathroom, floors. Water and power on.', budgetMin: 150, budgetMax: 200, when: 'This Thursday', createdAt: at(-3 * H), status: 'open' },
    { id: 't-110', title: 'Fit a new lock on a back door', category: 'repairs', customerId: 'u-jonas', district: 'riverside', pin: { x: 530, y: 560 },
      details: 'Euro cylinder lock, the new one is bought. Door sticks a little at the top as well.', budgetMin: 45, budgetMax: 70, when: 'Tomorrow', createdAt: at(-50 * 60_000), status: 'open' },
    { id: 't-111', title: 'Assemble a bunk bed for two kids', category: 'assembly', customerId: 'u-priya', district: 'harbour', pin: { x: 345, y: 430 },
      details: 'Solid pine bunk bed with a ladder and safety rail. Boxes are in the bedroom.', budgetMin: 70, budgetMax: 110, when: 'This weekend', createdAt: at(-95 * 60_000), status: 'open' },
    { id: 't-112', title: 'Rehang a kitchen cupboard door', category: 'repairs', customerId: 'u-lena', district: 'northfield', pin: { x: 690, y: 185 },
      details: 'Hinge pulled out of the chipboard. Probably needs a hinge repair plate.', budgetMin: 30, budgetMax: 50, when: 'Flexible', createdAt: at(-4 * H), status: 'open' },
    { id: 't-106', title: 'Fix a dripping kitchen tap', category: 'repairs', customerId: 'u-maya', district: 'linden', pin: { x: 672, y: 340 },
      details: 'Mixer tap drips from the spout. About 8 years old.', budgetMin: 50, budgetMax: 80, when: 'Today', createdAt: at(-30 * H), status: 'booked', bookingId: 'B-1042' },
    { id: 't-107', title: 'Hang 4 floating shelves', category: 'assembly', customerId: 'u-maya', district: 'linden', pin: { x: 716, y: 352 },
      details: 'Shelves and fixings are here. Plasterboard wall in the living room.', budgetMin: 70, budgetMax: 100, when: 'Yesterday', createdAt: at(-3 * D), status: 'booked', bookingId: 'B-1039' },
    { id: 't-108', title: 'Paint a 20 m garden fence', category: 'garden', customerId: 'u-tom', district: 'oldmill', pin: { x: 430, y: 320 },
      details: 'Two coats, paint supplied.', budgetMin: 150, budgetMax: 220, when: 'Last week', createdAt: at(-12 * D), status: 'booked', bookingId: 'B-1031' },
    { id: 't-109', title: 'Reseal the bath with silicone', category: 'repairs', customerId: 'u-priya', district: 'harbour', pin: { x: 318, y: 448 },
      details: 'Old silicone is black. Remove and reseal around the bath and shower screen.', budgetMin: 40, budgetMax: 70, when: 'Last week', createdAt: at(-9 * D), status: 'booked', bookingId: 'B-1027' }
  ]

  const offers = [
    { id: 'o-1', taskId: 't-101', providerId: 'p-rafael', kind: 'fixed', price: 95, hours: 2.5, materials: 0, message: 'I assemble 3 or 4 of these a month. I bring wall plugs and an anti-tip strap.', createdAt: at(-4 * H), status: 'pending' },
    { id: 'o-2', taskId: 't-101', providerId: 'p-vans', kind: 'fixed', price: 115, hours: 3, materials: 0, message: 'Two of us, so it is quicker. Can come Saturday 9:00.', createdAt: at(-2 * H), status: 'pending' },
    { id: 'o-3', taskId: 't-102', providerId: 'p-rafael', kind: 'fixed', price: 75, hours: 1.5, materials: 12, message: 'Masonry bits and a 1 m trunking channel included in materials.', createdAt: at(-20 * H), status: 'pending' },
    { id: 'o-4', taskId: 't-103', providerId: 'p-green', kind: 'fixed', price: 35, hours: 1, materials: 0, message: 'Per visit. We take the clippings away at no extra cost.', createdAt: at(-30 * H), status: 'pending' },
    { id: 'o-5', taskId: 't-104', providerId: 'p-vans', kind: 'fixed', price: 120, hours: 2, materials: 0, message: 'Van, 2 people and blankets. Price includes the lift wait.', createdAt: at(-6 * H), status: 'pending' },
    { id: 'o-6', taskId: 't-106', providerId: 'p-rafael', kind: 'hourly', price: 40, hours: 1.5, materials: 15, message: 'Most likely a worn cartridge. I carry the common sizes.', createdAt: at(-29 * H), status: 'accepted' },
    { id: 'o-7', taskId: 't-107', providerId: 'p-rafael', kind: 'hourly', price: 40, hours: 2, materials: 0, message: 'I will check for cables with a detector before drilling.', createdAt: at(-70 * H), status: 'accepted' },
    { id: 'o-8', taskId: 't-108', providerId: 'p-green', kind: 'fixed', price: 180, hours: 6, materials: 0, message: 'Two coats over two days.', createdAt: at(-11 * D), status: 'accepted' },
    { id: 'o-9', taskId: 't-109', providerId: 'p-dan', kind: 'fixed', price: 55, hours: 1.5, materials: 8, message: 'Includes mould-resistant silicone.', createdAt: at(-9 * D), status: 'accepted' }
  ]

  const bookings = [
    { id: 'B-1042', type: 'task', taskId: 't-106', offerId: 'o-6', customerId: 'u-maya', providerId: 'p-rafael', status: 'in_progress',
      quote: { kind: 'hourly', rate: 40, hours: 1.5, materials: 15 },
      escrow: 75, createdAt: at(-28 * H),
      timeEntries: [{ start: at(-42 * 60_000), end: null }],
      materials: [{ label: 'Tap cartridge 35 mm', amount: 14 }],
      events: [
        { at: at(-28 * H), label: 'Offer accepted' },
        { at: at(-28 * H + 120_000), label: 'Paid {amt} into escrow', amount: 75 },
        { at: at(-42 * 60_000), label: 'Rafael arrived and started the job' }
      ] },
    { id: 'B-1039', type: 'task', taskId: 't-107', offerId: 'o-7', customerId: 'u-maya', providerId: 'p-rafael', status: 'awaiting_approval',
      quote: { kind: 'hourly', rate: 40, hours: 2, materials: 0 },
      escrow: 80, createdAt: at(-60 * H),
      timeEntries: [{ start: at(-27 * H), end: at(-27 * H + 2.25 * H) }],
      materials: [],
      invoice: { issuedAt: at(-24 * H), hours: 2.25, labour: 90, materials: 0, total: 90 },
      events: [
        { at: at(-60 * H), label: 'Offer accepted' },
        { at: at(-60 * H + 300_000), label: 'Paid {amt} into escrow', amount: 80 },
        { at: at(-27 * H), label: 'Job started' },
        { at: at(-24.7 * H), label: 'Marked done, invoice sent' }
      ] },
    { id: 'B-1031', type: 'task', taskId: 't-108', offerId: 'o-8', customerId: 'u-tom', providerId: 'p-green', status: 'released',
      quote: { kind: 'fixed', price: 180, materials: 0 }, escrow: 180, createdAt: at(-11 * D),
      timeEntries: [{ start: at(-9 * D), end: at(-9 * D + 3.5 * H) }, { start: at(-8 * D), end: at(-8 * D + 3 * H) }],
      materials: [], invoice: { issuedAt: at(-8 * D), hours: 6.5, labour: 180, materials: 0, total: 180 },
      review: { stars: 5, text: 'Neat work, covered the plants, finished on time.', at: at(-7 * D) },
      events: [
        { at: at(-11 * D), label: 'Offer accepted' }, { at: at(-11 * D), label: 'Paid {amt} into escrow', amount: 180 },
        { at: at(-9 * D), label: 'Job started' }, { at: at(-8 * D), label: 'Marked done, invoice sent' },
        { at: at(-7 * D), label: 'Tom approved, payment released' }
      ] },
    { id: 'B-1027', type: 'task', taskId: 't-109', offerId: 'o-9', customerId: 'u-priya', providerId: 'p-dan', status: 'disputed',
      quote: { kind: 'fixed', price: 55, materials: 8 }, escrow: 63, createdAt: at(-9 * D),
      timeEntries: [{ start: at(-6 * D), end: at(-6 * D + 0.7 * H) }],
      materials: [{ label: 'Silicone, mould resistant', amount: 8 }],
      invoice: { issuedAt: at(-6 * D), hours: 0.7, labour: 55, materials: 8, total: 63 },
      dispute: { openedAt: at(-5 * D), by: 'u-priya', reason: 'Only the bath was done, the shower screen was not resealed. Asked to come back, no reply.' },
      events: [
        { at: at(-9 * D), label: 'Offer accepted' }, { at: at(-9 * D), label: 'Paid {amt} into escrow', amount: 63 },
        { at: at(-6 * D), label: 'Marked done, invoice sent' }, { at: at(-5 * D), label: 'Priya opened a dispute' }
      ] },
    { id: 'R-2210', type: 'rental', toolId: 'tl-1', customerId: 'u-maya', providerId: 'p-ben', status: 'confirmed',
      from: dayKey(now + 2 * D), to: dayKey(now + 3 * D), days: 2, price: 12, deposit: 50, createdAt: at(-20 * H),
      checklist: { pickup: false, returned: false },
      events: [{ at: at(-20 * H), label: 'Rental requested' }, { at: at(-19 * H), label: 'Ben confirmed, €50 deposit held' }] }
  ]

  const tools = [
    { id: 'tl-1', name: 'Cordless hammer drill, 18 V', category: 'power', ownerId: 'p-ben', district: 'oldmill', pin: { x: 440, y: 290 }, price: 12, deposit: 50,
      includes: '2 batteries, charger, 10-piece bit set', blocked: [dayKey(now + 2 * D), dayKey(now + 3 * D)], rating: 4.8, rentals: 64 },
    { id: 'tl-2', name: 'Pressure washer, 2000 W', category: 'cleaning', ownerId: 'p-green', district: 'quarry', pin: { x: 862, y: 255 }, price: 25, deposit: 100,
      includes: 'Patio cleaner head, 8 m hose', blocked: [dayKey(now + 1 * D)], rating: 4.7, rentals: 39 },
    { id: 'tl-3', name: 'Extension ladder, 6 m', category: 'power', ownerId: 'u-jonas', district: 'riverside', pin: { x: 540, y: 505 }, price: 15, deposit: 60,
      includes: 'Stand-off bracket. Fits in an estate car.', blocked: [], rating: 4.9, rentals: 21, peer: true },
    { id: 'tl-4', name: 'Carpet and upholstery cleaner', category: 'cleaning', ownerId: 'p-nadia', district: 'harbour', pin: { x: 335, y: 492 }, price: 20, deposit: 80,
      includes: 'Hand tool, 1 L shampoo', blocked: [dayKey(now + 4 * D), dayKey(now + 5 * D)], rating: 4.6, rentals: 52 },
    { id: 'tl-5', name: 'Tile cutter, 60 cm', category: 'power', ownerId: 'u-lena', district: 'linden', pin: { x: 735, y: 395 }, price: 10, deposit: 40,
      includes: 'Spare scoring wheel', blocked: [], rating: 5.0, rentals: 9, peer: true },
    { id: 'tl-6', name: 'Hedge trimmer, battery', category: 'garden', ownerId: 'p-green', district: 'northfield', pin: { x: 662, y: 128 }, price: 14, deposit: 50,
      includes: '1 battery, blade cover', blocked: [], rating: 4.7, rentals: 33 },
    { id: 'tl-7', name: 'Moving dolly and straps', category: 'moving', ownerId: 'p-vans', district: 'harbour', pin: { x: 262, y: 455 }, price: 8, deposit: 30,
      includes: '2 ratchet straps, 4 blankets', blocked: [], rating: 4.5, rentals: 71 }
  ]

  const messages = [
    { id: 'm-1', threadId: 't-101:p-rafael', from: 'p-rafael', text: 'Hi Maya, is the wall solid or plasterboard where the wardrobe goes?', at: at(-4 * H) },
    { id: 'm-2', threadId: 't-101:p-rafael', from: 'u-maya', text: 'Plasterboard, but there is a stud about 40 cm from the corner.', at: at(-3.5 * H) },
    { id: 'm-3', threadId: 't-101:p-rafael', from: 'p-rafael', text: 'Perfect, I will fix the strap into the stud. Saturday 10:00 works for me.', at: at(-3.4 * H) },
    { id: 'm-4', threadId: 'B-1042', from: 'p-rafael', text: 'On my way, about 10 minutes.', at: at(-62 * 60_000) },
    { id: 'm-5', threadId: 'B-1042', from: 'p-rafael', text: 'It was the cartridge. Fitted a new one, now testing for leaks.', at: at(-10 * 60_000) },
    { id: 'm-6', threadId: 't-104:p-vans', from: 'p-vans', text: 'Is there parking near the building in Harbour?', at: at(-5 * H) },
    { id: 'm-7', threadId: 't-104:p-vans', from: 'u-priya', text: 'There is a loading bay at the back.', at: at(-4.8 * H) },
    { id: 'm-8', threadId: 't-105:p-dan', from: 'p-dan', text: 'I can do it cheaper if you pay me cash, call me on 06 1234 5678', at: at(-2 * H), flagged: true }
  ]

  const flags = [
    { id: 'f-1', kind: 'verification', subjectId: 'p-omar', title: 'New provider: Sunny Windows', detail: 'ID checked. Insurance certificate uploaded, expires in 11 months. Window cleaning, Riverside.', at: at(-2 * D), status: 'open' },
    { id: 'f-2', kind: 'listing', subjectId: 'tl-x', title: 'Reported listing: chainsaw, no safety gear', detail: 'Reported by 2 users. Listing offers a petrol chainsaw without gloves, helmet or chaps.', at: at(-9 * H), status: 'open' },
    { id: 'f-3', kind: 'message', subjectId: 'm-8', title: 'Off-platform payment request', detail: 'QuickFix Pro asked a customer to pay cash and shared a phone number. Auto-detected.', at: at(-2 * H), status: 'open' },
    { id: 'f-4', kind: 'dispute', subjectId: 'B-1027', title: 'Dispute on B-1027: bath reseal', detail: 'Customer says half the job was done. €63 held in escrow.', at: at(-5 * D), status: 'open' }
  ]

  const weeklyGmv = [
    { week: 'W1', value: 4820 }, { week: 'W2', value: 5390 }, { week: 'W3', value: 5110 }, { week: 'W4', value: 6240 },
    { week: 'W5', value: 6080 }, { week: 'W6', value: 7015 }, { week: 'W7', value: 7460 }, { week: 'W8', value: 8130 }
  ]

  return {
    version: 3,
    role: 'customer',
    meCustomer: 'u-maya',
    meProvider: 'p-rafael',
    currency: 'EUR',
    settings: { commission: 10, autoReleaseHours: 48, priceCapPercent: 15 },
    users, tasks, offers, bookings, tools, messages, flags, weeklyGmv,
    nextId: 1200
  }
}

export function dayKey(ms) {
  const d = new Date(ms)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
