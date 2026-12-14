<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Plus, MapPin, Users, ShieldCheck } from 'lucide-vue-next'
import { useMarket } from '../stores/market.js'
import { CATEGORIES, TOOL_CATEGORIES } from '../data/seed.js'
import { money, ago } from '../lib/format.js'
import TownMap from '../components/TownMap.vue'
import PriceTag from '../components/PriceTag.vue'
import CatIcon from '../components/CatIcon.vue'
import Stars from '../components/Stars.vue'

const m = useMarket()
const router = useRouter()
const tab = ref('tasks')
const q = ref('')
const cat = ref('all')
const selected = ref(null)
const listEl = ref(null)

const cats = computed(() => (tab.value === 'tasks' ? CATEGORIES : TOOL_CATEGORIES))
watch(tab, () => { cat.value = 'all'; selected.value = null })

const myOpen = computed(() => m.tasks.filter((t) => t.customerId === m.meCustomer && t.status === 'open'))

const tasks = computed(() => m.tasks
  .filter((t) => t.status === 'open')
  .filter((t) => cat.value === 'all' || t.category === cat.value)
  .filter((t) => !q.value || (t.title + t.details).toLowerCase().includes(q.value.toLowerCase()))
  .sort((a, b) => (b.customerId === m.meCustomer) - (a.customerId === m.meCustomer) || new Date(b.createdAt) - new Date(a.createdAt)))

const tools = computed(() => m.tools
  .filter((t) => cat.value === 'all' || t.category === cat.value)
  .filter((t) => !q.value || (t.name + t.includes).toLowerCase().includes(q.value.toLowerCase())))

const mapItems = computed(() => tab.value === 'tasks'
  ? tasks.value.map((t) => ({ id: t.id, kind: 'task', x: t.pin.x, y: t.pin.y, title: t.title, label: money(t.budgetMax, m.currency), mine: t.customerId === m.meCustomer }))
  : tools.value.map((t) => ({ id: t.id, kind: 'tool', x: t.pin.x, y: t.pin.y, title: t.name, label: money(t.price, m.currency) + '/d' })))

const preview = computed(() => {
  if (!selected.value) return null
  return tab.value === 'tasks' ? m.task(selected.value) : m.tool(selected.value)
})

async function pick(id) {
  selected.value = id
  await nextTick()
  listEl.value?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
function open(id) { router.push(tab.value === 'tasks' ? `/task/${id}` : `/tool/${id}`) }
const offerCount = (id) => m.offersFor(id).filter((o) => o.status === 'pending').length
</script>

<template>
  <div class="page explore">
    <header class="page-head spread wrap-sm">
      <div>
        <h1>Help and tools around Kestrel Bay</h1>
        <p>Post a small job and compare offers from checked local pros, or rent a tool from a neighbour. Your money waits in escrow until you approve the work.</p>
      </div>
      <RouterLink to="/post" class="btn primary" data-test="post-task"><Plus :size="18" /> Post a task</RouterLink>
    </header>

    <section v-if="myOpen.length" class="mine panel tight">
      <div class="spread">
        <h3>Your open tasks</h3>
        <span class="small muted">Offers usually arrive within the hour</span>
      </div>
      <ul class="list">
        <li v-for="t in myOpen" :key="t.id">
          <RouterLink :to="`/task/${t.id}`" class="mine-row" :data-test="`my-task-${t.id}`">
            <CatIcon :name="CATEGORIES.find((c) => c.id === t.category).icon" />
            <span class="grow">{{ t.title }}</span>
            <span class="pill" :class="offerCount(t.id) ? '' : 'outline'">{{ offerCount(t.id) }} {{ offerCount(t.id) === 1 ? 'offer' : 'offers' }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <div class="split">
      <section class="side">
        <div class="tabs" role="tablist" aria-label="What to browse">
          <button role="tab" :aria-selected="tab === 'tasks'" :class="{ on: tab === 'tasks' }" data-test="tab-tasks" @click="tab = 'tasks'">Tasks <span>{{ m.tasks.filter((t) => t.status === 'open').length }}</span></button>
          <button role="tab" :aria-selected="tab === 'tools'" :class="{ on: tab === 'tools' }" data-test="tab-tools" @click="tab = 'tools'">Tools to rent <span>{{ m.tools.length }}</span></button>
        </div>

        <div class="filters">
          <label class="search">
            <Search :size="17" aria-hidden="true" />
            <span class="sr-only">Search</span>
            <input v-model="q" class="input" :placeholder="tab === 'tasks' ? 'Search tasks' : 'Search tools'" />
          </label>
          <div class="chips" role="group" aria-label="Category">
            <button :class="{ on: cat === 'all' }" @click="cat = 'all'">All</button>
            <button v-for="c in cats" :key="c.id" :class="{ on: cat === c.id }" @click="cat = c.id"><CatIcon :name="c.icon" :size="15" /> {{ c.name }}</button>
          </div>
        </div>

        <ul ref="listEl" class="list results">
          <template v-if="tab === 'tasks'">
            <li v-for="t in tasks" :key="t.id" :data-id="t.id" :class="{ sel: selected === t.id }" @mouseenter="selected = t.id">
              <RouterLink :to="`/task/${t.id}`" class="res">
                <span class="ico"><CatIcon :name="CATEGORIES.find((c) => c.id === t.category).icon" /></span>
                <span class="grow">
                  <b>{{ t.title }}</b>
                  <span class="meta"><MapPin :size="13" /> {{ m.district(t.district).name }}<span class="sep" aria-hidden="true"></span>{{ t.when }}<span class="sep" aria-hidden="true"></span>{{ ago(t.createdAt) }}</span>
                  <span class="row small">
                    <span v-if="t.customerId === m.meCustomer" class="pill ink">Yours</span>
                    <span class="muted">{{ offerCount(t.id) }} {{ offerCount(t.id) === 1 ? 'offer' : 'offers' }} so far</span>
                  </span>
                </span>
                <PriceTag :amount="`${money(t.budgetMin, m.currency)}–${money(t.budgetMax, m.currency).replace(/[^\d.,]/g, '')}`" size="sm" />
              </RouterLink>
            </li>
            <li v-if="!tasks.length" class="empty muted">No open tasks match. Try another category, or post your own.</li>
          </template>
          <template v-else>
            <li v-for="t in tools" :key="t.id" :data-id="t.id" :class="{ sel: selected === t.id }" @mouseenter="selected = t.id">
              <RouterLink :to="`/tool/${t.id}`" class="res">
                <span class="ico tool"><CatIcon :name="TOOL_CATEGORIES.find((c) => c.id === t.category).icon" /></span>
                <span class="grow">
                  <b>{{ t.name }}</b>
                  <span class="meta"><MapPin :size="13" /> {{ m.district(t.district).name }}<span class="sep" aria-hidden="true"></span>{{ m.user(t.ownerId).business || m.user(t.ownerId).name }}</span>
                  <span class="row small">
                    <span v-if="t.peer" class="pill outline"><Users :size="13" /> Neighbour</span>
                    <span v-else class="pill outline"><ShieldCheck :size="13" /> Business</span>
                    <Stars :rating="t.rating" :count="t.rentals" />
                  </span>
                </span>
                <PriceTag :amount="money(t.price, m.currency)" suffix="/day" tone="moss" size="sm" />
              </RouterLink>
            </li>
          </template>
        </ul>
      </section>

      <section class="mapwrap" aria-label="Map">
        <TownMap :items="mapItems" :selected="selected" @select="pick" />
        <div v-if="preview" class="peek panel tight" data-test="map-preview">
          <div class="spread">
            <div class="grow">
              <b>{{ preview.title || preview.name }}</b>
              <p class="small muted">{{ m.district(preview.district).name }}<template v-if="preview.when">, {{ preview.when }}</template><template v-else>, deposit {{ money(preview.deposit, m.currency) }}</template></p>
            </div>
            <button class="btn small primary" @click="open(preview.id)">Open</button>
          </div>
        </div>
        <p class="legend small"><span class="k task"></span> Open task, max budget <span class="k tool"></span> Tool, price per day</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.mine { margin-bottom: 18px; }
.mine h3 { font-size: 16px; }
.mine .list { margin-top: 6px; }
.mine-row { display: flex; align-items: center; gap: 12px; padding: 10px 2px; color: var(--ink); text-decoration: none; font-weight: 600; }
.mine-row:hover { color: var(--moss); }
.split { display: grid; grid-template-columns: minmax(360px, 440px) 1fr; gap: 22px; align-items: start; }
.side { min-width: 0; }
.tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--line); margin-bottom: 14px; }
.tabs button { border: 0; background: none; padding: 10px 12px; font-weight: 700; color: var(--muted); border-bottom: 3px solid transparent; margin-bottom: -1px; cursor: pointer; font-family: var(--display); font-size: 16px; }
.tabs button span { font-family: var(--body); font-size: 12px; font-weight: 700; background: #e8ece8; border-radius: 10px; padding: 1px 7px; margin-left: 4px; color: var(--ink-2); }
.tabs button.on { color: var(--ink); border-bottom-color: var(--moss); }
.filters { display: grid; gap: 10px; margin-bottom: 8px; }
.search { position: relative; }
.search svg { position: absolute; left: 12px; top: 13px; color: var(--muted); }
.search .input { padding-left: 38px; }
.chips { display: flex; gap: 6px; flex-wrap: wrap; }
.chips button { display: inline-flex; align-items: center; gap: 5px; border: 1.5px solid var(--line-2); background: var(--surface); border-radius: 999px; padding: 5px 11px; font-size: 13.5px; font-weight: 600; cursor: pointer; }
.chips button.on { background: var(--ink); border-color: var(--ink); color: #fff; }
.results > li { transition: background .12s; border-radius: 10px; }
.results > li.sel { background: #e9efea; }
.res { display: flex; gap: 12px; align-items: flex-start; padding: 14px 8px; color: var(--ink); text-decoration: none; }
.res b { display: block; font-size: 15.5px; line-height: 1.3; }
.res .grow { display: grid; gap: 5px; }
.ico { flex: none; width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; background: #fbf1cf; color: #7a5a07; }
.ico.tool { background: var(--moss-soft); color: var(--moss); }
.meta { display: flex; align-items: center; gap: 5px; color: var(--muted); font-size: 13.5px; flex-wrap: wrap; }
.sep { width: 3px; height: 3px; border-radius: 50%; background: var(--line-2); margin: 0 3px; }
.empty { padding: 20px 8px; }
.mapwrap { position: sticky; top: 16px; height: calc(100vh - 160px); min-height: 460px; }
.peek { position: absolute; left: 14px; right: 14px; bottom: 44px; box-shadow: 0 12px 30px rgba(24, 32, 43, .18); }
.peek b { font-size: 15px; }
.legend { position: absolute; left: 14px; bottom: 12px; display: flex; align-items: center; gap: 8px; background: rgba(255, 255, 255, .88); padding: 4px 10px; border-radius: 8px; }
.k { width: 14px; height: 10px; border-radius: 2px; display: inline-block; }
.k.task { background: var(--tag); }
.k.tool { background: var(--moss); margin-left: 8px; }
@media (max-width: 1100px) {
  .split { grid-template-columns: 1fr; }
  .mapwrap { position: relative; top: 0; height: 340px; min-height: 0; order: -1; }
}
@media (max-width: 640px) {
  .page-head { flex-direction: column; align-items: flex-start; }
}
</style>
