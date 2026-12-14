<script setup>
import { computed } from 'vue'
import { useMarket } from '../stores/market.js'
import { STATUS, quoteTotal } from '../lib/booking.js'
import { money, dayLabel } from '../lib/format.js'
import Avatar from '../components/Avatar.vue'
import PriceTag from '../components/PriceTag.vue'

const m = useMarket()
const isPro = computed(() => m.role === 'provider')
const needs = (b) => (isPro.value ? ['funded', 'in_progress'] : ['requested', 'awaiting_approval', 'confirmed', 'picked_up']).includes(b.status)
const done = (b) => ['released', 'refunded', 'split', 'returned'].includes(b.status)
const groups = computed(() => {
  const all = m.myBookings
  return [
    { id: 'now', title: isPro.value ? 'To do' : 'Needs you', items: all.filter(needs) },
    { id: 'open', title: 'In progress', items: all.filter((b) => !needs(b) && !done(b)) },
    { id: 'past', title: 'Finished', items: all.filter(done) }
  ].filter((g) => g.items.length)
})
const titleOf = (b) => (b.type === 'task' ? m.task(b.taskId).title : m.tool(b.toolId).name)
const otherOf = (b) => m.user(isPro.value ? b.customerId : b.providerId)
const amountOf = (b) => (b.type === 'rental' ? b.days * b.price : b.invoice ? b.invoice.total : quoteTotal(b.quote))
const label = (b) => {
  if (b.status === 'awaiting_approval') return isPro.value ? 'Waiting for approval' : 'Approve the invoice'
  return STATUS[b.status]?.label || b.status
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>{{ isPro ? 'My jobs' : 'My bookings' }}</h1>
      <p>{{ isPro ? 'Every job you have won, with its timer, invoice and payout.' : 'Tasks you booked and tools you rented. Money stays in escrow until you approve.' }}</p>
    </header>
    <section v-for="g in groups" :key="g.id" class="group">
      <h2>{{ g.title }} <span class="count">{{ g.items.length }}</span></h2>
      <ul class="list panel rows">
        <li v-for="b in g.items" :key="b.id">
          <RouterLink :to="`/booking/${b.id}`" class="rowlink" :data-test="`booking-${b.id}`">
            <Avatar :user="otherOf(b)" :size="40" />
            <span class="grow">
              <b>{{ titleOf(b) }}</b>
              <span class="small muted">{{ b.id }}, {{ otherOf(b).business || otherOf(b).name }}, {{ b.type === 'rental' ? `${dayLabel(b.from + 'T09:00:00')}` : dayLabel(b.createdAt) }}</span>
            </span>
            <span class="pill" :class="STATUS[b.status]?.tone">{{ label(b) }}</span>
            <PriceTag :amount="money(amountOf(b), m.currency, { cents: !Number.isInteger(amountOf(b)) })" size="sm" :tone="b.type === 'rental' ? 'moss' : 'tag'" />
          </RouterLink>
        </li>
      </ul>
    </section>
    <p v-if="!groups.length" class="panel muted">Nothing booked yet. <RouterLink to="/">Find help or a tool</RouterLink>.</p>
  </div>
</template>

<style scoped>
.group { margin-bottom: 26px; }
.group h2 { margin-bottom: 10px; font-size: 18px; }
.count { font-family: var(--body); font-size: 13px; background: #e8ece8; border-radius: 10px; padding: 1px 8px; vertical-align: middle; }
.rows { padding: 0 16px; }
.rowlink { display: flex; align-items: center; gap: 14px; padding: 14px 0; color: var(--ink); text-decoration: none; }
.rowlink b { display: block; }
.rowlink .grow { display: grid; gap: 2px; }
.rowlink:hover b { color: var(--moss); }
@media (max-width: 640px) { .rowlink { flex-wrap: wrap; } .rowlink .grow { flex-basis: calc(100% - 60px); } }
</style>
