<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { DISTRICTS } from '../data/seed.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
  selected: { type: String, default: null },
  height: { type: String, default: '100%' }
})
const emit = defineEmits(['select'])

// Deterministic "city blocks" so the made-up town looks lived in.
function rng(seed) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}
const BLOCKS = (() => {
  const r = rng(42)
  const out = []
  DISTRICTS.forEach((d, di) => {
    for (let i = 0; i < 16; i++) {
      const ang = r() * Math.PI * 2
      const dist = 34 + r() * 70
      const w = 14 + r() * 22
      const h = 10 + r() * 16
      out.push({ x: d.x + Math.cos(ang) * dist - w / 2, y: d.y + Math.sin(ang) * dist * 0.75 - h / 2, w, h, rot: (di % 2 ? -1 : 1) * (8 + r() * 10) })
    }
  })
  return out
})()

const pins = computed(() => {
  const list = props.items.map((it) => ({ ...it, w: 22 + it.label.length * 7.4 }))
  // Draw the selected pin last so it sits on top.
  return list.sort((a, b) => (a.id === props.selected) - (b.id === props.selected) || a.y - b.y)
})

// Fit the view to the pins and to the box the map sits in, like a real map would.
const root = ref(null)
const size = ref({ w: 1000, h: 640 })
let ro
onMounted(() => {
  ro = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (width && height) size.value = { w: width, h: height }
  })
  ro.observe(root.value)
})
onBeforeUnmount(() => ro?.disconnect())

const viewBox = computed(() => {
  const pts = props.items.length ? props.items : DISTRICTS
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  const minX = Math.min(...xs) - 90
  const maxX = Math.max(...xs) + 160
  const minY = Math.min(...ys) - 80
  const maxY = Math.max(...ys) + 50
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  let w = Math.max(maxX - minX, 560)
  let h = Math.max(maxY - minY, 360)
  const ar = size.value.w / size.value.h
  if (w / h < ar) w = h * ar
  else h = w / ar
  return `${Math.round(cx - w / 2)} ${Math.round(cy - h / 2)} ${Math.round(w)} ${Math.round(h)}`
})

function onKey(e, id) {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); emit('select', id) }
}
</script>

<template>
  <div ref="root" class="map" :style="{ height }">
    <svg :viewBox="viewBox" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Map of Kestrel Bay with tasks and tools">
      <defs>
        <pattern id="field" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#cfdcc6" stroke-width="5" />
        </pattern>
        <filter id="lift" x="-30%" y="-60%" width="160%" height="220%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#18202b" flood-opacity=".28" />
        </filter>
      </defs>

      <rect x="-1500" y="-1500" width="4000" height="3640" fill="var(--land)" />
      <!-- Fields and parks -->
      <path d="M560 70 C640 40 760 60 760 120 C760 190 660 220 590 200 C540 185 520 110 560 70Z" fill="url(#field)" />
      <ellipse cx="712" cy="372" rx="84" ry="58" fill="#cfe1c4" />
      <ellipse cx="690" cy="392" rx="22" ry="14" fill="var(--sky)" />
      <g fill="none" stroke="#c9d3c2" stroke-width="1.6">
        <ellipse cx="868" cy="236" rx="40" ry="26" /><ellipse cx="868" cy="236" rx="70" ry="46" /><ellipse cx="868" cy="236" rx="100" ry="66" /><ellipse cx="868" cy="236" rx="130" ry="88" />
      </g>

      <!-- Blocks -->
      <g fill="#d6ddd3">
        <rect v-for="(b, i) in BLOCKS" :key="i" :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="2" :transform="`rotate(${b.rot} ${b.x + b.w / 2} ${b.y + b.h / 2})`" />
      </g>

      <!-- Sea and river -->
      <path d="M-1500 330 L0 350 C110 370 190 420 228 510 C252 570 248 610 272 640 C300 720 330 900 340 2200 L-1500 2200Z" fill="var(--sky)" />
      <path d="M600 -1500 C590 -400 600 -120 560 -10 C520 90 470 150 500 230 C530 310 604 330 588 420 C572 500 472 522 402 560 C344 594 300 620 266 650" fill="none" stroke="var(--sky)" stroke-width="24" stroke-linecap="round" />
      <path d="M30 420 L60 430 M70 470 L110 480 M40 520 L90 528" stroke="#bdd7e6" stroke-width="2" stroke-linecap="round" />

      <!-- Roads (white strokes read as bridges where they cross the river) -->
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path id="ring" d="M300 470 C340 380 400 330 455 300 C520 250 580 170 640 150 C720 130 800 180 850 230 C850 300 760 330 690 360 C640 400 600 470 560 520 C470 540 380 520 300 470Z" stroke="#c6cfc3" stroke-width="11" />
        <path d="M300 470 C340 380 400 330 455 300 C520 250 580 170 640 150 C720 130 800 180 850 230 C850 300 760 330 690 360 C640 400 600 470 560 520 C470 540 380 520 300 470Z" stroke="#fff" stroke-width="7" />
        <path d="M-10 262 C200 250 330 300 455 300 C600 300 760 270 1010 250 L2500 200" stroke="#c6cfc3" stroke-width="13" />
        <path d="M-10 262 C200 250 330 300 455 300 C600 300 760 270 1010 250 L2500 200" stroke="#fff" stroke-width="9" />
        <path d="M640 150 L660 -10 L700 -1500 M850 230 L1010 330 L2500 900 M560 520 L700 650 L900 2200 M300 470 L250 380" stroke="#fff" stroke-width="5" />
      </g>

      <!-- District names -->
      <g class="labels">
        <text v-for="d in DISTRICTS" :key="d.id" :x="d.x" :y="d.y - 44" text-anchor="middle">{{ d.name }}</text>
        <text x="80" y="600" class="water">Kestrel Bay</text>
      </g>

      <!-- Pins -->
      <g
        v-for="p in pins" :key="p.id" class="pin" :class="[p.kind, { on: p.id === selected, mine: p.mine }]"
        :transform="`translate(${p.x} ${p.y})`" role="button" tabindex="0"
        :aria-label="`${p.title}, ${p.label}`" @click="emit('select', p.id)" @keydown="onKey($event, p.id)"
      >
        <g class="body" :filter="p.id === selected ? 'url(#lift)' : null">
          <circle r="4.5" class="dot" />
          <line x1="0" y1="0" x2="9" y2="0" class="string" />
          <path :d="`M9 0 L19 -12 L${9 + p.w} -12 L${9 + p.w} 12 L19 12 Z`" class="tagbody" />
          <circle cx="18" cy="0" r="2.6" class="hole" />
          <text :x="25" y="4.6">{{ p.label }}</text>
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.map { position: relative; width: 100%; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--line); background: var(--land); }
svg { width: 100%; height: 100%; transition: none; }
.labels text { font-family: var(--display); font-size: 17px; font-weight: 600; fill: #55606b; paint-order: stroke; stroke: var(--land); stroke-width: 5px; letter-spacing: .01em; }
.labels text.water { fill: #5f86a0; stroke: var(--sky); font-style: italic; font-weight: 500; }
.pin { cursor: pointer; outline: none; }
.pin .body { transition: transform .15s ease; transform-box: fill-box; transform-origin: left center; }
.pin:hover .body, .pin:focus-visible .body { transform: scale(1.08); }
.pin.on .body { transform: scale(1.22); }
.dot { fill: var(--ink); stroke: #fff; stroke-width: 2; }
.string { stroke: var(--ink); stroke-width: 1.4; }
.tagbody { fill: var(--tag); stroke: #8a6b10; stroke-width: 1; }
.hole { fill: var(--land); stroke: rgba(0, 0, 0, .3); stroke-width: 1; }
text { font-family: var(--display); font-weight: 700; font-size: 13.5px; fill: #2c2302; }
.tool .tagbody { fill: var(--moss); stroke: var(--moss-ink); }
.tool text { fill: #fff; }
.mine .tagbody { stroke: var(--ink); stroke-width: 2.2; }
.pin:focus-visible .tagbody { stroke: #2d7d66; stroke-width: 3; }
</style>
