<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Map as MapIcon, Plus, CalendarDays, Info, Briefcase, Gauge, RotateCcw, Github } from 'lucide-vue-next'
import { useMarket } from './stores/market.js'
import Avatar from './components/Avatar.vue'

const m = useMarket()
const route = useRoute()
const router = useRouter()

const ROLES = [
  { id: 'customer', label: 'Customer', who: 'Maya', home: '/' },
  { id: 'provider', label: 'Pro', who: 'Rafael', home: '/pro' },
  { id: 'admin', label: 'Admin', who: 'Ops', home: '/admin' }
]

const nav = computed(() => {
  if (m.role === 'provider') return [
    { to: '/pro', label: 'Job board', icon: Briefcase },
    { to: '/bookings', label: 'My jobs', icon: CalendarDays, badge: m.myBookings.filter((b) => ['funded', 'in_progress'].includes(b.status)).length },
    { to: '/about', label: 'How it works', icon: Info }
  ]
  if (m.role === 'admin') return [
    { to: '/admin', label: 'Operations', icon: Gauge, badge: m.openFlags.length },
    { to: '/about', label: 'How it works', icon: Info }
  ]
  return [
    { to: '/', label: 'Explore', icon: MapIcon },
    { to: '/post', label: 'Post a task', icon: Plus },
    { to: '/bookings', label: 'My bookings', icon: CalendarDays, badge: m.myBookings.filter((b) => ['requested', 'awaiting_approval'].includes(b.status)).length },
    { to: '/about', label: 'How it works', icon: Info }
  ]
})

function switchRole(id) {
  if (id === m.role) return
  m.setRole(id)
  router.push(ROLES.find((r) => r.id === id).home)
}
const isActive = (to) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>

<template>
  <div class="shell">
    <aside class="rail">
      <RouterLink to="/" class="brand" aria-label="Taskyard home">
        <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 10h26l14 14v30H14z" fill="var(--tag)" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round" /><circle cx="42" cy="22" r="4" fill="var(--ink)" /></svg>
        <span class="display">Taskyard</span>
      </RouterLink>

      <div class="viewing">
        <p class="small muted">Viewing the demo as</p>
        <div class="roles" role="radiogroup" aria-label="Demo role">
          <button v-for="r in ROLES" :key="r.id" role="radio" :aria-checked="m.role === r.id" :class="{ on: m.role === r.id }" :data-role="r.id" @click="switchRole(r.id)">
            <b>{{ r.label }}</b><span>{{ r.who }}</span>
          </button>
        </div>
      </div>

      <nav class="nav" aria-label="Main">
        <RouterLink v-for="n in nav" :key="n.to" :to="n.to" :class="{ active: isActive(n.to) }">
          <component :is="n.icon" :size="19" stroke-width="1.9" />
          <span>{{ n.label }}</span>
          <span v-if="n.badge" class="badge">{{ n.badge }}</span>
        </RouterLink>
      </nav>

      <div class="rail-foot">
        <div class="me">
          <Avatar :user="m.me" :size="34" />
          <div class="grow"><b>{{ m.me.business || m.me.name }}</b><span class="small muted">{{ m.role === 'admin' ? 'Taskyard staff' : m.role === 'provider' ? 'Verified pro' : 'Customer since 2026' }}</span></div>
        </div>
        <label class="cur small"><span class="muted">Currency</span>
          <select :value="m.currency" @change="m.setCurrency($event.target.value)"><option>EUR</option><option>USD</option><option>GBP</option></select>
        </label>
        <button class="linkish small" @click="m.reset()"><RotateCcw :size="14" /> Reset demo data</button>
        <a class="linkish small" href="https://github.com/vaibhav-kumar-dev/taskyard-marketplace" target="_blank" rel="noopener"><Github :size="14" /> Source code</a>
      </div>
    </aside>

    <header class="topbar">
      <RouterLink to="/" class="brand" aria-label="Taskyard home">
        <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 10h26l14 14v30H14z" fill="var(--tag)" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round" /><circle cx="42" cy="22" r="4" fill="var(--ink)" /></svg>
        <span class="display">Taskyard</span>
      </RouterLink>
      <label class="sr-only" for="role-select">Demo role</label>
      <select id="role-select" class="role-select" :value="m.role" @change="switchRole($event.target.value)">
        <option v-for="r in ROLES" :key="r.id" :value="r.id">{{ r.label }}: {{ r.who }}</option>
      </select>
    </header>

    <main class="main">
      <div class="demo-strip small">Demo with sample data. No real payments, people or addresses.</div>
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.fullPath" />
      </RouterView>
    </main>

    <nav class="tabbar" aria-label="Main">
      <RouterLink v-for="n in nav" :key="n.to" :to="n.to" :class="{ active: isActive(n.to) }">
        <component :is="n.icon" :size="21" stroke-width="1.9" />
        <span>{{ n.label }}</span>
        <span v-if="n.badge" class="badge">{{ n.badge }}</span>
      </RouterLink>
    </nav>

    <Transition name="toast">
      <div v-if="m.toast" :key="m.toast.id" class="toast" :class="m.toast.tone" role="status">{{ m.toast.text }}</div>
    </Transition>
  </div>
</template>

<style scoped>
.shell { display: grid; grid-template-columns: var(--rail) 1fr; min-height: 100vh; }
.rail { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; gap: 22px; padding: 22px 16px 18px; background: var(--surface); border-right: 1px solid var(--line); }
.brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); font-size: 23px; font-weight: 700; }
.brand .display { font-variation-settings: 'wdth' 85; letter-spacing: -0.02em; }
.viewing p { margin-bottom: 8px; }
.roles { display: grid; grid-template-columns: repeat(3, 1fr); background: #eef1ee; border-radius: 12px; padding: 4px; gap: 4px; }
.roles button { border: 0; background: transparent; border-radius: 9px; padding: 7px 4px; cursor: pointer; display: grid; line-height: 1.2; }
.roles button b { font-size: 13.5px; }
.roles button span { font-size: 11.5px; color: var(--muted); }
.roles button.on { background: var(--surface); box-shadow: 0 1px 2px rgba(24, 32, 43, .12), 0 0 0 1px var(--line); }
.roles button.on span { color: var(--moss); }
.nav { display: grid; gap: 2px; }
.nav a { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; color: var(--ink-2); text-decoration: none; font-weight: 600; }
.nav a:hover { background: #f1f4f1; }
.nav a.active { background: var(--moss-soft); color: var(--moss-ink); }
.badge { margin-left: auto; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: var(--brick); color: #fff; font-size: 12px; font-weight: 700; display: inline-grid; place-items: center; }
.rail-foot { margin-top: auto; display: grid; gap: 10px; padding-top: 16px; border-top: 1px solid var(--line); }
.me { display: flex; gap: 10px; align-items: center; }
.me b { display: block; font-size: 14px; }
.me .grow span { display: block; }
.cur { display: flex; justify-content: space-between; align-items: center; }
.cur select { border: 1px solid var(--line-2); border-radius: 8px; padding: 4px 6px; background: var(--surface); }
.linkish { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 2px 0; color: var(--muted); cursor: pointer; text-decoration: none; font-weight: 600; }
.linkish:hover { color: var(--ink); }
.main { min-width: 0; }
.demo-strip { padding: 7px clamp(16px, 3vw, 40px); background: #e4ebe6; color: var(--moss-ink); border-bottom: 1px solid var(--line); }
.topbar, .tabbar { display: none; }
.toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 60; background: var(--ink); color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 600; box-shadow: 0 12px 30px rgba(24, 32, 43, .3); max-width: calc(100vw - 32px); }
.toast.amber { background: #6d4704; }
.toast-enter-active, .toast-leave-active { transition: opacity .2s, transform .2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, 10px); }

@media (max-width: 900px) {
  .shell { grid-template-columns: 1fr; }
  .rail { display: none; }
  .topbar { display: flex; position: sticky; top: 0; z-index: 20; align-items: center; justify-content: space-between; padding: 10px 16px; background: var(--surface); border-bottom: 1px solid var(--line); }
  .role-select { border: 1.5px solid var(--line-2); border-radius: 999px; padding: 6px 12px; background: var(--surface); font-weight: 600; }
  .tabbar { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; position: fixed; bottom: 0; left: 0; right: 0; z-index: 20; background: var(--surface); border-top: 1px solid var(--line); padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); }
  .tabbar a { position: relative; display: grid; justify-items: center; gap: 2px; padding: 6px 2px; color: var(--muted); text-decoration: none; font-size: 11.5px; font-weight: 600; }
  .tabbar a.active { color: var(--moss); }
  .tabbar .badge { position: absolute; top: 0; left: calc(50% + 6px); min-width: 18px; height: 18px; font-size: 11px; }
  .toast { bottom: 84px; }
}
</style>
