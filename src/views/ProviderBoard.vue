<script setup>
import { computed, ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { MapPin, Clock, Timer } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { CATEGORIES } from '../data/seed.js'
import { money, ago } from '../lib/format.js'
import { payout, isTimerRunning } from '../lib/booking.js'
import TownMap from '../components/TownMap.vue'
import PriceTag from '../components/PriceTag.vue'
import CatIcon from '../components/CatIcon.vue'

const m = useMarket()
const router = useRouter()
const me = computed(() => m.user(m.meProvider))
const onlyMine = ref(true)
const selected = ref(null)
const listEl = ref(null)

const board = computed(() => m.tasks
  .filter((t) => t.status === 'open')
  .filter((t) => !onlyMine.value || me.value.skills.includes(t.category))
  .map((t) => ({ ...t, offered: m.offersFor(t.id).some((o) => o.providerId === m.meProvider), offers: m.offersFor(t.id).length }))
  .sort((a, b) => a.offered - b.offered || new Date(b.createdAt) - new Date(a.createdAt)))

const active = computed(() => m.bookings.filter((b) => b.providerId === m.meProvider && ['funded', 'in_progress'].includes(b.status)))
const stats = computed(() => {
  const mine = m.bookings.filter((b) => b.providerId === m.meProvider)
  const paid = mine.filter((b) => b.payout).reduce((s, b) => s + b.payout.net, 0)
  const pending = mine.filter((b) => b.status === 'awaiting_approval' && b.invoice).reduce((s, b) => s + payout(b.invoice.total, m.settings.commission).net, 0)
  return { paid: 1840 + paid, pending, jobs: 46 + mine.filter((b) => b.payout).length }
})

const mapItems = computed(() => board.value.map((t) => ({ id: t.id, kind: 'task', x: t.pin.x, y: t.pin.y, title: t.title, label: money(t.budgetMax, m.currency) })))
async function pick(id) {
  selected.value = id
  await nextTick()
  listEl.value?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>Good to see you, {{ me.name.split(' ')[0] }}</h1>
      <p>New tasks that match your skills, the jobs you are on, and what you have earned this month.</p>
    </header>

    <section class="stats">
      <div><span class="small muted">Paid out this month</span><b>{{ money(stats.paid, m.currency, { cents: !Number.isInteger(stats.paid) }) }}</b></div>
      <div><span class="small muted">Waiting for approval</span><b>{{ money(stats.pending, m.currency, { cents: !Number.isInteger(stats.pending) }) }}</b></div>
      <div><span class="small muted">Jobs done</span><b>{{ stats.jobs }}</b></div>
      <div><span class="small muted">Rating</span><b>{{ me.rating }} <small class="muted">from {{ me.reviews }}</small></b></div>
    </section>

    <section v-if="active.length" class="panel tight active">
      <h3>On the job now</h3>
      <ul class="list">
        <li v-for="b in active" :key="b.id">
          <RouterLink :to="`/booking/${b.id}`" class="act" :data-test="`active-${b.id}`">
            <Timer :size="18" />
            <span class="grow"><b>{{ m.task(b.taskId).title }}</b><span class="small muted"> for {{ m.user(b.customerId).name }}</span></span>
            <span class="pill" :class="{ amber: !isTimerRunning(b) }">{{ isTimerRunning(b) ? 'Timer running' : b.status === 'in_progress' ? 'Timer paused' : 'Ready to start' }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <div class="split">
      <section>
        <div class="spread board-head">
          <h2>Job board</h2>
          <label class="small toggle"><input v-model="onlyMine" type="checkbox" /> Only my skills ({{ me.skills.map((s) => CATEGORIES.find((c) => c.id === s).name).join(', ') }})</label>
        </div>
        <ul ref="listEl" class="list panel rows">
          <li v-for="t in board" :key="t.id" :data-id="t.id" :class="{ sel: selected === t.id }" @mouseenter="selected = t.id">
            <RouterLink :to="`/task/${t.id}`" class="res" :data-test="`board-${t.id}`">
              <span class="ico"><CatIcon :name="CATEGORIES.find((c) => c.id === t.category).icon" /></span>
              <span class="grow">
                <b>{{ t.title }}</b>
                <span class="meta"><MapPin :size="13" /> {{ m.district(t.district).name }} <Clock :size="13" /> {{ t.when }}</span>
                <span class="small muted">{{ ago(t.createdAt) }}, {{ t.offers }} {{ t.offers === 1 ? 'offer' : 'offers' }} so far</span>
              </span>
              <span class="right">
                <PriceTag :amount="`${money(t.budgetMin, m.currency)}–${money(t.budgetMax, m.currency).replace(/[^\d.,]/g, '')}`" size="sm" />
                <span v-if="t.offered" class="pill ink">Offer sent</span>
                <span v-else class="pill amber">New</span>
              </span>
            </RouterLink>
          </li>
          <li v-if="!board.length" class="muted empty">No open tasks for your skills right now.</li>
        </ul>
      </section>
      <section class="mapwrap"><TownMap :items="mapItems" :selected="selected" @select="(id) => router.push(`/task/${id}`)" /></section>
    </div>
  </div>
</template>

<style scoped>
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-lg); margin-bottom: 16px; }
.stats > div { display: grid; gap: 4px; padding: 16px 20px; }
.stats > div + div { border-left: 1px solid var(--line); }
.stats b { font-family: var(--display); font-size: 26px; font-weight: 700; letter-spacing: -0.01em; }
.stats small { font-family: var(--body); font-size: 13px; font-weight: 500; }
.active { margin-bottom: 18px; border-color: #bcdac9; background: #f4faf6; }
.act { display: flex; align-items: center; gap: 12px; padding: 10px 0; color: var(--ink); text-decoration: none; }
.act svg { color: var(--moss); }
.split { display: grid; grid-template-columns: minmax(380px, 1fr) minmax(320px, 0.9fr); gap: 20px; align-items: start; }
.board-head { margin-bottom: 10px; }
.toggle { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: var(--ink-2); }
.rows { padding: 0 14px; }
.rows li.sel { background: #f1f5f2; margin: 0 -14px; padding: 0 14px; }
.res { display: flex; gap: 12px; align-items: flex-start; padding: 14px 0; color: var(--ink); text-decoration: none; }
.res .grow { display: grid; gap: 4px; }
.res b { font-size: 15.5px; }
.ico { flex: none; width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; background: #fbf1cf; color: #7a5a07; }
.meta { display: flex; align-items: center; gap: 5px; color: var(--muted); font-size: 13.5px; }
.right { display: grid; justify-items: end; gap: 6px; }
.empty { padding: 18px 0; }
.mapwrap { position: sticky; top: 16px; height: calc(100vh - 140px); min-height: 420px; }
@media (max-width: 1100px) { .split { grid-template-columns: 1fr; } .mapwrap { position: relative; top: 0; height: 320px; min-height: 0; order: -1; } }
@media (max-width: 700px) { .stats { grid-template-columns: 1fr 1fr; } .stats > div:nth-child(3) { border-left: 0; } .stats > div:nth-child(n + 3) { border-top: 1px solid var(--line); } }
</style>
