<script setup>
import { computed, ref } from 'vue'
import { BadgeCheck, Flag, MessageSquareWarning, Scale, ExternalLink } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { money, ago } from '../lib/format.js'
import { STATUS, trackedMs } from '../lib/booking.js'
import { hoursLabel } from '../lib/format.js'

const m = useMarket()
const hover = ref(null)
const ICON = { verification: BadgeCheck, listing: Flag, message: MessageSquareWarning, dispute: Scale }
const KIND = { verification: 'Verification', listing: 'Reported listing', message: 'Message check', dispute: 'Dispute' }

const gmv = computed(() => m.weeklyGmv.slice(-4).reduce((s, w) => s + w.value, 0) + m.bookings.filter((b) => b.payout).reduce((s, b) => s + b.payout.total, 0))
const revenue = computed(() => Math.round(gmv.value * m.settings.commission / 100))
const pros = computed(() => m.users.filter((u) => u.kind === 'provider' && u.verified).length + 182)
const open = computed(() => m.flags.filter((f) => f.status === 'open'))
const closed = computed(() => m.flags.filter((f) => f.status === 'closed'))

const max = computed(() => Math.max(...m.weeklyGmv.map((w) => w.value)) * 1.12)
const bars = computed(() => m.weeklyGmv.map((w, i) => {
  const h = (w.value / max.value) * 150
  return { ...w, x: 40 + i * 56, y: 170 - h, h }
}))

function act(f, action) {
  if (f.kind === 'dispute') { m.resolveDispute(f.subjectId, action); m.notify('Dispute settled. Both sides are notified.') }
  else m.resolveFlag(f.id, action)
}
const disputeBooking = (f) => m.booking(f.subjectId)
const RESOLUTION = { approve: 'Pro approved', docs: 'Asked for documents', remove: 'Listing removed', keep: 'Listing kept', warn: 'Pro warned', dismiss: 'Dismissed', refund: 'Customer refunded', release: 'Released to pro', split: 'Split 50/50' }
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>Operations</h1>
      <p>Money held in escrow, the trust and safety queue, and the fees that run the marketplace.</p>
    </header>

    <section class="kpis">
      <div><span class="small muted">Booked value, last 4 weeks</span><b>{{ money(gmv, m.currency) }}</b></div>
      <div><span class="small muted">Platform revenue at {{ m.settings.commission }}%</span><b>{{ money(revenue, m.currency) }}</b></div>
      <div><span class="small muted">Verified pros</span><b>{{ pros }}</b></div>
      <div><span class="small muted">Open in the queue</span><b :class="{ alert: open.length }">{{ open.length }}</b></div>
    </section>

    <div class="cols">
      <section class="panel queue">
        <div class="spread"><h2>Trust and safety queue</h2><span class="small muted">{{ open.length }} {{ open.length === 1 ? 'item needs' : 'items need' }} a decision</span></div>
        <ul class="list">
          <li v-for="f in open" :key="f.id" class="item" :data-test="`flag-${f.kind}`">
            <span class="ki" :class="f.kind"><component :is="ICON[f.kind]" :size="18" /></span>
            <div class="grow">
              <p class="small muted">{{ KIND[f.kind] }}, {{ ago(f.at) }}</p>
              <b>{{ f.title }}</b>
              <p class="detail">{{ f.detail }}</p>
              <dl v-if="f.kind === 'dispute' && disputeBooking(f)" class="facts small">
                <div><dt>Held</dt><dd>{{ money(disputeBooking(f).escrow, m.currency) }}</dd></div>
                <div><dt>Timer log</dt><dd>{{ hoursLabel(Math.round(trackedMs(disputeBooking(f)) / 900000) / 4) }}</dd></div>
                <div><dt>Status</dt><dd>{{ STATUS[disputeBooking(f).status].label }}</dd></div>
                <div><RouterLink :to="`/booking/${f.subjectId}`" class="small">Open booking <ExternalLink :size="12" class="inl" /></RouterLink></div>
              </dl>
              <div class="row wrap actions">
                <template v-if="f.kind === 'verification'"><button class="btn small primary" data-test="approve-pro" @click="act(f, 'approve')">Approve pro</button><button class="btn small" @click="act(f, 'docs')">Ask for documents</button></template>
                <template v-if="f.kind === 'listing'"><button class="btn small danger" data-test="remove-listing" @click="act(f, 'remove')">Remove listing</button><button class="btn small" @click="act(f, 'keep')">Keep it</button></template>
                <template v-if="f.kind === 'message'"><button class="btn small primary" data-test="warn-pro" @click="act(f, 'warn')">Warn and hide details</button><button class="btn small" @click="act(f, 'dismiss')">Dismiss</button></template>
                <template v-if="f.kind === 'dispute'"><button class="btn small" @click="act(f, 'refund')">Refund customer</button><button class="btn small" @click="act(f, 'release')">Release to pro</button><button class="btn small primary" data-test="split" @click="act(f, 'split')">Split 50/50</button></template>
              </div>
            </div>
          </li>
          <li v-if="!open.length" class="empty"><b>Queue is clear.</b> <span class="muted">New reports and disputes land here.</span></li>
        </ul>
        <details v-if="closed.length" class="done">
          <summary>{{ closed.length }} resolved today</summary>
          <ul class="list small">
            <li v-for="f in closed" :key="f.id" class="spread"><span>{{ f.title }}</span><span class="pill ink">{{ RESOLUTION[f.resolution] }}</span></li>
          </ul>
        </details>
      </section>

      <div class="stack" style="--gap: 16px">
        <section class="panel">
          <h2>Weekly booked value</h2>
          <p class="small muted">Sample data, last 8 weeks</p>
          <svg viewBox="0 0 500 200" class="chart" role="img" aria-label="Weekly booked value, rising from 4,820 to 8,130 over 8 weeks">
            <line v-for="g in [0, 0.5, 1]" :key="g" x1="30" x2="490" :y1="170 - g * 150 / 1.12" :y2="170 - g * 150 / 1.12" stroke="#e3e8e3" />
            <text v-for="g in [0.5, 1]" :key="'t' + g" x="26" :y="174 - g * 150 / 1.12" text-anchor="end" class="ax">{{ Math.round(max / 1.12 * g / 1000) }}k</text>
            <g v-for="(b, i) in bars" :key="b.week" @mouseenter="hover = i" @mouseleave="hover = null">
              <rect :x="b.x - 6" y="10" width="48" height="170" fill="transparent" />
              <path :d="`M${b.x} 170 V${b.y + 4} Q${b.x} ${b.y} ${b.x + 4} ${b.y} H${b.x + 32} Q${b.x + 36} ${b.y} ${b.x + 36} ${b.y + 4} V170 Z`" :fill="hover === i || (hover === null && i === bars.length - 1) ? 'var(--moss)' : '#9cc4b5'" />
              <text :x="b.x + 18" y="190" text-anchor="middle" class="ax">{{ b.week }}</text>
              <text v-if="hover === i || (hover === null && i === bars.length - 1)" :x="b.x + 18" :y="b.y - 8" text-anchor="middle" class="val">{{ money(b.value, m.currency) }}</text>
            </g>
          </svg>
          <table class="sr-only"><tr v-for="w in m.weeklyGmv" :key="w.week"><th>{{ w.week }}</th><td>{{ w.value }}</td></tr></table>
        </section>

        <section class="panel settings">
          <h2>Fees and rules</h2>
          <label class="field">
            <span class="spread">Platform fee <b>{{ m.settings.commission }}%</b></span>
            <input type="range" min="5" max="20" step="1" :value="m.settings.commission" data-test="commission" @input="m.updateSettings({ commission: Number($event.target.value) })" />
            <small>On a {{ money(100, m.currency) }} job the pro receives {{ money(100 - m.settings.commission, m.currency) }}.</small>
          </label>
          <label class="field">
            <span>Auto-release after the invoice</span>
            <select class="input" :value="m.settings.autoReleaseHours" @change="m.updateSettings({ autoReleaseHours: Number($event.target.value) })">
              <option :value="24">24 hours</option><option :value="48">48 hours</option><option :value="72">72 hours</option>
            </select>
          </label>
          <label class="field">
            <span>Price cap on hourly jobs</span>
            <select class="input" :value="m.settings.priceCapPercent" @change="m.updateSettings({ priceCapPercent: Number($event.target.value) })">
              <option :value="10">10% over the estimate</option><option :value="15">15% over the estimate</option><option :value="25">25% over the estimate</option>
            </select>
          </label>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); margin-bottom: 18px; }
.kpis > div { display: grid; gap: 4px; padding: 16px 20px; }
.kpis > div + div { border-left: 1px solid var(--line); }
.kpis b { font-family: var(--display); font-size: 28px; letter-spacing: -0.01em; }
.kpis b.alert { color: var(--brick); }
.cols { display: grid; grid-template-columns: 1.25fr 1fr; gap: 16px; align-items: start; }
.queue h2 { margin-bottom: 4px; }
.item { display: flex; gap: 14px; padding: 16px 0; }
.ki { flex: none; width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; background: #e8ece8; }
.ki.dispute, .ki.listing { background: var(--brick-soft); color: var(--brick); }
.ki.message { background: var(--amber-soft); color: var(--amber); }
.ki.verification { background: var(--moss-soft); color: var(--moss); }
.detail { color: var(--ink-2); margin-top: 4px; font-size: 14.5px; }
.facts { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 10px 0 0; padding: 10px 12px; background: #f4f6f4; border-radius: 10px; }
.facts dt { color: var(--muted); }
.facts dd { margin: 0; font-weight: 700; }
.actions { margin-top: 12px; }
.empty { padding: 24px 0; }
.done { margin-top: 10px; border-top: 1px solid var(--line); padding-top: 12px; }
.done summary { cursor: pointer; font-weight: 700; color: var(--muted); }
.done li { padding: 8px 0; }
.chart { width: 100%; margin-top: 10px; }
.ax { font-size: 12px; fill: var(--muted); font-family: var(--body); }
.val { font-size: 13px; font-weight: 700; fill: var(--ink); font-family: var(--body); }
.settings { display: grid; gap: 16px; }
input[type='range'] { accent-color: var(--moss); width: 100%; }
.inl { display: inline; vertical-align: -1px; }
@media (max-width: 1100px) { .cols { grid-template-columns: 1fr; } }
@media (max-width: 700px) { .kpis { grid-template-columns: 1fr 1fr; } .kpis > div:nth-child(3) { border-left: 0; } .kpis > div:nth-child(n + 3) { border-top: 1px solid var(--line); } }
</style>
