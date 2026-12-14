import { defineStore } from 'pinia'
import { makeSeed, DISTRICTS, dayKey } from '../data/seed.js'
import { quoteTotal, draftInvoice, payout, round2 } from '../lib/booking.js'

const KEY = 'taskyard-demo-v3'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 3) return parsed
    }
  } catch (e) { /* storage blocked: fall back to fresh data */ }
  return makeSeed()
}

// Patterns that usually mean someone is trying to take the job off the platform.
const LEAK_PATTERNS = [
  /\b0\d[\d\s-]{7,}\b/, /\+\d[\d\s-]{8,}/, /[\w.+-]+@[\w-]+\.[\w.]+/, /\bcash\b/i, /whats\s?app/i, /pay (me )?directly/i, /outside (the )?app/i
]
export function looksOffPlatform(text) {
  return LEAK_PATTERNS.some((re) => re.test(text))
}

export const useMarket = defineStore('market', {
  state: () => ({ ...load(), toast: null }),

  getters: {
    me(state) {
      if (state.role === 'provider') return state.users.find((u) => u.id === state.meProvider)
      if (state.role === 'admin') return { id: 'admin', name: 'Ops team', initials: 'OT', hue: 220 }
      return state.users.find((u) => u.id === state.meCustomer)
    },
    user: (state) => (id) => state.users.find((u) => u.id === id) || { id, name: 'Unknown', initials: '?', hue: 0 },
    task: (state) => (id) => state.tasks.find((t) => t.id === id),
    tool: (state) => (id) => state.tools.find((t) => t.id === id),
    booking: (state) => (id) => state.bookings.find((b) => b.id === id),
    offersFor: (state) => (taskId) => state.offers.filter((o) => o.taskId === taskId),
    thread: (state) => (threadId) => state.messages.filter((m) => m.threadId === threadId),
    district: () => (id) => DISTRICTS.find((d) => d.id === id) || { name: id },
    openFlags: (state) => state.flags.filter((f) => f.status === 'open'),
    myBookings(state) {
      if (state.role === 'provider') return state.bookings.filter((b) => b.providerId === state.meProvider)
      return state.bookings.filter((b) => b.customerId === state.meCustomer)
    }
  },

  actions: {
    persist() {
      try {
        const { toast, ...rest } = this.$state
        localStorage.setItem(KEY, JSON.stringify(rest))
      } catch (e) { /* ignore */ }
    },
    notify(text, tone = 'moss') {
      this.toast = { text, tone, id: Date.now() }
      setTimeout(() => { if (this.toast && Date.now() - this.toast.id > 2600) this.toast = null }, 2800)
    },
    newId(prefix) {
      this.nextId += 1
      return `${prefix}${this.nextId}`
    },
    log(booking, label, amount) {
      booking.events.push({ at: new Date().toISOString(), label, ...(amount !== undefined ? { amount } : {}) })
    },
    setRole(role) { this.role = role },
    setCurrency(c) { this.currency = c },

    postTask(input) {
      const d = DISTRICTS.find((x) => x.id === input.district) || DISTRICTS[0]
      const jitter = () => Math.round((Math.random() - 0.5) * 60)
      const task = {
        id: this.newId('t-'), title: input.title.trim(), category: input.category, customerId: this.meCustomer,
        district: d.id, pin: { x: d.x + jitter(), y: d.y + jitter() }, details: input.details.trim(),
        budgetMin: Number(input.budgetMin), budgetMax: Number(input.budgetMax), when: input.when,
        createdAt: new Date().toISOString(), status: 'open', fresh: true
      }
      this.tasks.unshift(task)
      this.notify('Task posted. Nearby pros can now send offers.')
      return task.id
    },

    sendOffer(taskId, input) {
      const offer = {
        id: this.newId('o-'), taskId, providerId: this.meProvider, kind: input.kind, price: Number(input.price),
        hours: Number(input.hours), materials: Number(input.materials || 0), message: input.message.trim(),
        createdAt: new Date().toISOString(), status: 'pending'
      }
      this.offers.push(offer)
      this.notify('Offer sent. The customer sees it right away.')
      return offer.id
    },

    acceptOffer(offerId) {
      const offer = this.offers.find((o) => o.id === offerId)
      const task = this.task(offer.taskId)
      this.offers.filter((o) => o.taskId === task.id).forEach((o) => { o.status = o.id === offerId ? 'accepted' : 'declined' })
      const quote = offer.kind === 'hourly'
        ? { kind: 'hourly', rate: offer.price, hours: offer.hours, materials: offer.materials }
        : { kind: 'fixed', price: offer.price, materials: offer.materials }
      const booking = {
        id: this.newId('B-'), type: 'task', taskId: task.id, offerId, customerId: task.customerId, providerId: offer.providerId,
        status: 'requested', quote, escrow: 0, createdAt: new Date().toISOString(), timeEntries: [], materials: [], events: []
      }
      this.log(booking, 'Offer accepted')
      this.bookings.unshift(booking)
      task.status = 'booked'
      task.bookingId = booking.id
      return booking.id
    },

    payEscrow(bookingId) {
      const b = this.booking(bookingId)
      b.escrow = quoteTotal(b.quote)
      b.status = 'funded'
      this.log(b, 'Paid {amt} into escrow', b.escrow)
      this.notify('Payment held in escrow. The pro is paid only after you approve.')
    },

    startTimer(bookingId) {
      const b = this.booking(bookingId)
      if (b.timeEntries.some((e) => !e.end)) return
      if (b.status === 'funded') { b.status = 'in_progress'; this.log(b, 'Job started') }
      b.timeEntries.push({ start: new Date().toISOString(), end: null })
    },
    stopTimer(bookingId) {
      const b = this.booking(bookingId)
      const running = b.timeEntries.find((e) => !e.end)
      if (running) running.end = new Date().toISOString()
    },
    addMaterial(bookingId, label, amount) {
      const b = this.booking(bookingId)
      b.materials.push({ label: label.trim(), amount: round2(Number(amount)) })
      this.log(b, `Added material: ${label.trim()}`)
    },
    markDone(bookingId) {
      const b = this.booking(bookingId)
      this.stopTimer(bookingId)
      b.invoice = { ...draftInvoice(b), issuedAt: new Date().toISOString() }
      b.status = 'awaiting_approval'
      this.log(b, 'Marked done, invoice sent')
      this.notify('Invoice sent to the customer.')
    },
    approve(bookingId) {
      const b = this.booking(bookingId)
      const total = Math.min(b.invoice.total, b.escrow + (b.topUp || 0))
      const { fee, net } = payout(total, this.settings.commission)
      b.payout = { total, fee, net, refund: round2(Math.max(0, b.escrow - total)) }
      b.status = 'released'
      this.log(b, 'Approved, {amt} paid to the pro', net)
      this.notify('Approved. Payment released to the pro.')
    },
    approveTopUp(bookingId, amount) {
      const b = this.booking(bookingId)
      b.topUp = round2(amount)
      this.log(b, 'Customer approved an extra {amt}', b.topUp)
    },
    openDispute(bookingId, reason) {
      const b = this.booking(bookingId)
      b.status = 'disputed'
      b.dispute = { openedAt: new Date().toISOString(), by: b.customerId, reason }
      this.log(b, 'Dispute opened, payment frozen')
      this.flags.unshift({ id: this.newId('f-'), kind: 'dispute', subjectId: b.id, title: `Dispute on ${b.id}`, detail: reason, at: new Date().toISOString(), status: 'open' })
      this.notify('Dispute opened. Our team replies within 24 hours.', 'amber')
    },
    resolveDispute(bookingId, outcome) {
      const b = this.booking(bookingId)
      const held = b.escrow
      if (outcome === 'refund') { b.status = 'refunded'; b.payout = { total: 0, fee: 0, net: 0, refund: held } }
      if (outcome === 'release') { const p = payout(held, this.settings.commission); b.status = 'released'; b.payout = { total: held, ...p, refund: 0 } }
      if (outcome === 'split') { const half = round2(held / 2); const p = payout(half, this.settings.commission); b.status = 'split'; b.payout = { total: half, ...p, refund: half } }
      this.log(b, { refund: 'Admin refunded the customer', release: 'Admin released payment to the pro', split: 'Admin split the payment 50/50' }[outcome])
      const flag = this.flags.find((f) => f.subjectId === bookingId && f.status === 'open')
      if (flag) { flag.status = 'closed'; flag.resolution = outcome }
    },
    review(bookingId, stars, text) {
      const b = this.booking(bookingId)
      b.review = { stars, text: text.trim(), at: new Date().toISOString() }
      this.notify('Thanks, your review is live.')
    },

    requestRental(toolId, from, days) {
      const tool = this.tool(toolId)
      const start = new Date(from + 'T09:00:00')
      const to = dayKey(start.getTime() + (days - 1) * 86_400_000)
      const booking = {
        id: this.newId('R-'), type: 'rental', toolId, customerId: this.meCustomer, providerId: tool.ownerId, status: 'requested',
        from, to, days, price: tool.price, deposit: tool.deposit, createdAt: new Date().toISOString(),
        checklist: { pickup: false, returned: false }, events: []
      }
      this.log(booking, 'Rental requested')
      this.bookings.unshift(booking)
      for (let i = 0; i < days; i++) tool.blocked.push(dayKey(start.getTime() + i * 86_400_000))
      const owner = this.user(tool.ownerId)
      setTimeout(() => {
        const live = this.booking(booking.id)
        live.status = 'confirmed'
        this.log(live, `${owner.name.split(' ')[0]} confirmed, deposit held`)
        this.notify(`${owner.business || owner.name} confirmed your rental.`)
      }, 1400)
      return booking.id
    },
    rentalPickup(bookingId) {
      const b = this.booking(bookingId)
      b.status = 'picked_up'; b.checklist.pickup = true
      this.log(b, 'Picked up, condition photos saved')
    },
    rentalReturn(bookingId) {
      const b = this.booking(bookingId)
      b.status = 'returned'; b.checklist.returned = true
      this.log(b, 'Returned in good condition, deposit released')
      this.notify('Deposit released back to your card.')
    },

    sendMessage(threadId, text) {
      const flagged = looksOffPlatform(text)
      const msg = { id: this.newId('m-'), threadId, from: this.me.id, text: text.trim(), at: new Date().toISOString(), flagged }
      this.messages.push(msg)
      if (flagged) {
        this.flags.unshift({ id: this.newId('f-'), kind: 'message', subjectId: msg.id, title: 'Possible off-platform contact', detail: `"${msg.text.slice(0, 90)}"`, at: msg.at, status: 'open' })
      }
      return flagged
    },

    resolveFlag(flagId, action) {
      const f = this.flags.find((x) => x.id === flagId)
      f.status = 'closed'
      f.resolution = action
      if (f.kind === 'verification' && action === 'approve') {
        const u = this.user(f.subjectId); u.verified = true
      }
      this.notify('Done. The queue is updated.')
    },

    updateSettings(patch) { Object.assign(this.settings, patch) },

    reset() {
      const fresh = makeSeed()
      fresh.role = this.role
      Object.assign(this.$state, fresh, { toast: null })
      this.notify('Demo data reset.')
    }
  }
})
