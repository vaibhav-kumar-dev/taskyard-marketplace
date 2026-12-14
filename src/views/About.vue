<script setup>
import { Github } from 'lucide-vue-next'
const LOOP = [
  { t: 'Post', d: 'A customer describes the job in three short steps. Only the area is public, never the address.' },
  { t: 'Compare offers', d: 'Pros send fixed or hourly quotes. Ratings, ID check and insurance sit next to every price.' },
  { t: 'Pay into escrow', d: 'The customer pays when they accept. The platform holds the money, so both sides are protected.' },
  { t: 'Work with a timer', d: 'Hourly jobs run on a shared timer with a parts list, so the customer sees the bill build up live.' },
  { t: 'Quote to invoice', d: 'Marking the job done turns the timer and parts into an invoice, checked against the price cap.' },
  { t: 'Approve and pay out', d: 'The customer approves, the pro is paid minus the platform fee, and both leave reviews.' }
]
const STACK = [
  ['Vue 3', 'Composition API, single file components'],
  ['Pinia', 'One store for tasks, offers, bookings, escrow states and the trust queue'],
  ['Vue Router', 'Hash routes, so it runs on GitHub Pages with no server'],
  ['Vite', 'Build into /docs, fonts self-hosted'],
  ['SVG', 'The town map and the admin chart are hand-drawn SVG, no map API key needed']
]
const PROD = [
  'Supabase or Laravel for accounts, Postgres and row level security per role',
  'Stripe Connect for held payments, payouts and the platform fee',
  'Photo uploads for tool handovers and job proof, stored privately',
  'Push, email and SMS alerts for new offers and approvals',
  'Installable as a phone app (PWA) for pros on the road'
]
</script>

<template>
  <div class="page about">
    <header class="page-head">
      <h1>How Taskyard works</h1>
      <p>A demo of a two-sided local marketplace: small jobs for customers, plus tools for service companies and neighbours to rent out. Built to show the full loop in a few clicks, on a phone or a laptop.</p>
    </header>

    <ol class="loop">
      <li v-for="(s, i) in LOOP" :key="s.t"><span class="n">{{ i + 1 }}</span><div><h3>{{ s.t }}</h3><p>{{ s.d }}</p></div></li>
    </ol>

    <div class="cols">
      <section class="panel">
        <h2>Try it in this order</h2>
        <ol class="small try">
          <li>As the customer, open <RouterLink to="/task/t-101">Assemble a 2-door wardrobe</RouterLink> and accept an offer.</li>
          <li>Switch to Pro, open <RouterLink to="/booking/B-1042">the tap repair</RouterLink>, start the timer, add a part, mark it done.</li>
          <li>Switch back to Customer and approve the invoice in My bookings.</li>
          <li>Rent the tile cutter from a neighbour and walk through the handover.</li>
          <li>Switch to Admin and settle the dispute, approve the new pro, change the fee.</li>
        </ol>
      </section>
      <section class="panel">
        <h2>What it is built with</h2>
        <dl class="stack-list">
          <div v-for="[k, v] in STACK" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
        </dl>
      </section>
      <section class="panel">
        <h2>For a production version</h2>
        <ul class="small prod"><li v-for="p in PROD" :key="p">{{ p }}</li></ul>
        <p class="small muted" style="margin-top: 10px">This demo keeps everything in your browser. Nothing is sent to a server and no real payment happens.</p>
      </section>
    </div>

    <p class="credit small">Designed and built by Vaibhav Kumar. <a href="https://github.com/vaibhav-kumar-dev/taskyard-marketplace" target="_blank" rel="noopener"><Github :size="14" class="inl" /> Source on GitHub</a></p>
  </div>
</template>

<style scoped>
.about { max-width: 1100px; }
.loop { list-style: none; padding: 0; margin: 0 0 24px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; border-top: 2px solid var(--ink); }
.loop li { display: flex; gap: 14px; padding: 18px 18px 20px 0; border-bottom: 1px solid var(--line); }
.loop .n { flex: none; font-family: var(--display); font-size: 34px; font-weight: 700; line-height: 1; color: var(--moss); width: 34px; }
.loop h3 { margin-bottom: 4px; }
.loop p { color: var(--ink-2); font-size: 14.5px; }
.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; align-items: start; }
.try, .prod { margin: 12px 0 0; padding-left: 18px; display: grid; gap: 8px; }
.stack-list { margin: 12px 0 0; display: grid; gap: 10px; }
.stack-list dt { font-weight: 700; }
.stack-list dd { margin: 0; color: var(--muted); font-size: 14px; }
.credit { margin-top: 24px; color: var(--muted); }
.inl { display: inline; vertical-align: -2px; }
@media (max-width: 960px) { .loop, .cols { grid-template-columns: 1fr; } }
</style>
