import { ref } from 'vue'

const LOCALES = { EUR: 'en-IE', USD: 'en-US', GBP: 'en-GB' }

export function money(amount, currency = 'EUR', opts = {}) {
  const whole = Number.isInteger(amount) && !opts.cents
  return new Intl.NumberFormat(LOCALES[currency] || 'en-IE', {
    style: 'currency', currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2
  }).format(amount)
}

export function ago(iso, nowMs = Date.now()) {
  const diff = Math.round((nowMs - new Date(iso).getTime()) / 60000)
  if (diff < 1) return 'just now'
  if (diff < 60) return `${diff} min ago`
  const h = Math.round(diff / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return d === 1 ? 'yesterday' : `${d} days ago`
}

export function clock(iso) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function dayLabel(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function duration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

export function hoursLabel(hours) {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (h === 0) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}

// One shared clock so every live timer on the page ticks together.
const nowRef = ref(Date.now())
let started = false
export function useNow() {
  if (!started) {
    started = true
    setInterval(() => { nowRef.value = Date.now() }, 1000)
  }
  return nowRef
}
