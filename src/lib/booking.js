// Pure helpers for quote, escrow, invoice and payout maths.

export function quoteTotal(quote) {
  if (!quote) return 0
  if (quote.kind === 'hourly') return round2(quote.rate * quote.hours + (quote.materials || 0))
  return round2(quote.price + (quote.materials || 0))
}

export function trackedMs(booking, nowMs = Date.now()) {
  return (booking.timeEntries || []).reduce((sum, e) => {
    const end = e.end ? new Date(e.end).getTime() : nowMs
    return sum + Math.max(0, end - new Date(e.start).getTime())
  }, 0)
}

export function isTimerRunning(booking) {
  return (booking.timeEntries || []).some((e) => !e.end)
}

export function materialsTotal(booking) {
  return round2((booking.materials || []).reduce((s, m) => s + Number(m.amount || 0), 0))
}

// Billable hours are rounded up to the next 15 minutes, like most trade apps.
export function billableHours(ms) {
  const quarters = Math.ceil(ms / (15 * 60_000))
  return Math.max(0.25, quarters / 4)
}

export function draftInvoice(booking, nowMs = Date.now()) {
  const q = booking.quote
  const hours = billableHours(trackedMs(booking, nowMs))
  const labour = q.kind === 'hourly' ? round2(q.rate * hours) : q.price
  const materials = materialsTotal(booking)
  return { hours, labour, materials, total: round2(labour + materials) }
}

export function payout(total, commissionPct) {
  const fee = round2(total * commissionPct / 100)
  return { fee, net: round2(total - fee) }
}

export function priceCap(booking, capPct) {
  return round2(quoteTotal(booking.quote) * (1 + capPct / 100))
}

export function round2(n) {
  return Math.round(n * 100) / 100
}

export const STATUS = {
  requested: { label: 'Waiting for payment', tone: 'amber' },
  funded: { label: 'Paid into escrow', tone: 'moss' },
  in_progress: { label: 'In progress', tone: 'moss' },
  awaiting_approval: { label: 'Waiting for your approval', tone: 'amber' },
  released: { label: 'Paid out', tone: 'ink' },
  disputed: { label: 'In dispute', tone: 'brick' },
  refunded: { label: 'Refunded', tone: 'ink' },
  split: { label: 'Settled 50/50', tone: 'ink' },
  confirmed: { label: 'Confirmed', tone: 'moss' },
  picked_up: { label: 'With you', tone: 'moss' },
  returned: { label: 'Returned, deposit released', tone: 'ink' }
}

export const TASK_STEPS = [
  { key: 'requested', label: 'Offer accepted' },
  { key: 'funded', label: 'Paid into escrow' },
  { key: 'in_progress', label: 'Work in progress' },
  { key: 'awaiting_approval', label: 'Done, invoice sent' },
  { key: 'released', label: 'Approved and paid out' }
]

export function stepIndex(status) {
  const order = ['requested', 'funded', 'in_progress', 'awaiting_approval', 'released']
  if (['refunded', 'split'].includes(status)) return 4
  if (status === 'disputed') return 3
  return order.indexOf(status)
}
