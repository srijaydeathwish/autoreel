<script setup>
/**
 * DualWaveformSync — Video-editor-style timeline layout.
 *
 * Layout:
 *   ┌─ Toolbar ─────────────────────────────────────────────────────┐
 *   │  [▶ Play all]   offset: [+320 ms ✎]  [Reset]  □ Transient    │
 *   ├─────────┬─────────────────────────────────────────────────────┤
 *   │ 📷      │ [SYNC▸]▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │ [▶Solo]│
 *   │ Camera  │         drag to pan / click to seek                   │        │
 *   ├─────────┼──[◄]──────────────────────────────────────[►]──────┤
 *   │ 🎵      │ ◄◄  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  ►►            │ [▶Solo]│
 *   │ Studio  │     ← drag the row to slide offset →                  │        │
 *   └─────────┴─────────────────────────────────────────────────────┘
 *   Fine tune: [-50ms][-10ms][+10ms][+50ms]
 */
import { ref, watch } from 'vue'
import PlaybackWaveform from './PlaybackWaveform.vue'

const props = defineProps({
  videoAudioUrl: String,
  studioAudioUrl: String,
  effectiveOffset: { type: Number, default: 0 },
  masterTimeMs: { type: Number, default: 0 },
  masterPlaying: { type: Boolean, default: false },
  isAutoSynced: { type: Boolean, default: false },
})

const emit = defineEmits(['update:effectiveOffset', 'update:masterTimeMs', 'solo-play', 'solo-pause'])

const guideRef = ref(null)
const studioRef = ref(null)
const guideSolo = ref(false)
const studioSolo = ref(false)
const transientView = ref(true)

// ── Sync Lock state ────────────────────────────────────────────────────────────
const isLocked = ref(props.isAutoSynced)
const showLockWarning = ref(false)
let lockWarningTimeout = null

watch(() => props.isAutoSynced, (val) => {
  if (val) isLocked.value = true
}, { immediate: true })

function triggerLockWarning() {
  showLockWarning.value = true
  clearTimeout(lockWarningTimeout)
  lockWarningTimeout = setTimeout(() => { showLockWarning.value = false }, 4000)
}

function toggleLock() {
  if (isLocked.value) {
    isLocked.value = false
    triggerLockWarning()
  } else {
    isLocked.value = true
    showLockWarning.value = false
  }
}

const MIN_OFFSET = -15000
const MAX_OFFSET = 15000

// ── Offset helpers ────────────────────────────────────────────────────────────
function clamp(v) { return Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, Math.round(v))) }
function setOffset(val) {
  if (isLocked.value && props.isAutoSynced) {
    triggerLockWarning()
    return
  }
  const n = clamp(Number(val))
  if (Number.isFinite(n)) emit('update:effectiveOffset', n)
}
function adjustOffset(d) { setOffset(props.effectiveOffset + d) }
function resetOffset() { setOffset(0) }

// ── Editable offset chip ──────────────────────────────────────────────────────
const editingOffset = ref(false)
const editStr = ref('0')
function startEdit() { editStr.value = String(props.effectiveOffset); editingOffset.value = true }
function commitEdit() { setOffset(editStr.value); editingOffset.value = false }
function onEditKey(e) {
  if (e.key === 'Enter') commitEdit()
  if (e.key === 'Escape') editingOffset.value = false
}

// ── Drag-to-slide on studio track ─────────────────────────────────────────────
// 80px = 1 second  →  1px drag = 1000/80 = 12.5 ms
const PX_PER_MS = 80 / 1000
const isDragging = ref(false)
let drag = null

function onStudioPointerDown(e) {
  if (props.masterPlaying) return
  // Don't start drag from the handle buttons
  if (e.target.closest('[data-handle]')) return
  const x = e.touches ? e.touches[0].clientX : e.clientX
  drag = { x, offset: props.effectiveOffset }
  isDragging.value = true
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('touchmove', onPointerMove, { passive: true })
  window.addEventListener('touchend', onPointerUp)
  e.preventDefault()
}

function onPointerMove(e) {
  if (!drag) return
  const x = e.touches ? e.touches[0].clientX : e.clientX
  setOffset(drag.offset + (x - drag.x) / PX_PER_MS)
}

function onPointerUp() {
  drag = null; isDragging.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('touchmove', onPointerMove)
  window.removeEventListener('touchend', onPointerUp)
}

// ── Hold-to-repeat handles ────────────────────────────────────────────────────
let holdTimer = null; let holdInterval = null

function startHold(delta) {
  adjustOffset(delta)
  holdTimer = setTimeout(() => { holdInterval = setInterval(() => adjustOffset(delta), 80) }, 400)
}
function stopHold() {
  clearTimeout(holdTimer); clearInterval(holdInterval)
  holdTimer = null; holdInterval = null
}

// ── Solo controls ─────────────────────────────────────────────────────────────
function onGuideSoloPlay() {
  studioSolo.value = false; studioRef.value?.pause()
  guideSolo.value = true; emit('solo-play')
}
function onGuideSoloPause() { guideSolo.value = false; emit('solo-pause') }
function onStudioSoloPlay() {
  guideSolo.value = false; guideRef.value?.pause()
  studioSolo.value = true; emit('solo-play')
}
function onStudioSoloPause() { studioSolo.value = false; emit('solo-pause') }
function onTrackTimeupdate(ms) { emit('update:masterTimeMs', ms) }

function stopSolos() {
  guideSolo.value = false; studioSolo.value = false
  guideRef.value?.pause(); studioRef.value?.pause()
}

watch(() => props.masterPlaying, (p) => { if (p) stopSolos() })

defineExpose({ stopSolos })
</script>

<template>
  <div class="space-y-3">

    <!-- Amber hint -->
    <div class="bg-amber-950/20 border border-amber-900/40 rounded-xl px-4 py-2.5 text-xs text-amber-200/90 leading-relaxed">
      <strong class="text-amber-100">Camera vs DAW waveforms look different — that's expected.</strong>
      Use <strong>Transient view</strong> and line up the sharp spikes at the red <span class="text-red-400 font-bold">SYNC</span> line.
      <strong>Drag the studio row</strong> left/right or use the ◄ ► handles.
    </div>

    <!-- Timeline panel -->
    <div class="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">

      <!-- ── Toolbar ─────────────────────────────────────────────────────── -->
      <div class="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/50 flex-wrap">
        <span class="text-xs font-bold text-white flex items-center gap-1.5 mr-1">
          <Icon name="lucide:sliders-horizontal" class="w-3.5 h-3.5 text-lime-400" />
          Visual Alignment
        </span>

        <div class="h-3 w-px bg-zinc-700 hidden sm:block" />

        <!-- Editable offset chip -->
        <div class="flex items-center gap-1.5">
          <span class="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Offset:</span>
          <button
            v-if="!editingOffset"
            type="button"
            title="Click to type exact offset"
            class="font-mono text-xs font-bold px-2.5 py-1 rounded-lg border transition-all hover:ring-1 hover:ring-lime-500/50"
            :class="effectiveOffset === 0
              ? 'text-zinc-400 bg-zinc-900 border-zinc-700'
              : 'text-lime-300 bg-lime-950/50 border-lime-800'"
            @click="startEdit"
          >
            {{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }} ms
          </button>
          <div v-else class="flex items-center gap-1">
            <input
              v-model="editStr"
              type="number"
              autofocus
              class="w-24 bg-zinc-900 text-lime-300 rounded-lg px-2 py-0.5 border border-lime-600 focus:outline-none font-mono text-xs text-center"
              @blur="commitEdit"
              @keydown="onEditKey"
            >
            <span class="text-[10px] text-zinc-500">ms</span>
          </div>
          <button
            v-if="effectiveOffset !== 0 && !editingOffset"
            type="button"
            class="text-[10px] text-zinc-500 hover:text-red-400 transition-colors px-1.5 py-0.5 rounded border border-zinc-700/50 bg-zinc-800 hover:bg-zinc-900"
            @click="resetOffset"
          >Reset</button>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <!-- Transient toggle -->
          <label class="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer select-none">
            <input v-model="transientView" type="checkbox" class="rounded bg-zinc-900 border-zinc-700 text-lime-500 w-3 h-3">
            Transient view
          </label>
        </div>
      </div>

      <!-- ── Timeline rows ──────────────────────────────────────────────── -->
      <div>

        <!-- Row: Camera (fixed reference) -->
        <div class="flex items-stretch border-b border-zinc-800/70">

          <!-- Track header -->
          <div class="w-20 shrink-0 flex flex-col items-center justify-center gap-1 px-2 py-3 bg-zinc-900/30 border-r border-zinc-800/70">
            <div class="w-5 h-5 rounded-full bg-zinc-700 flex items-center justify-center">
              <Icon name="lucide:video" class="w-3 h-3 text-zinc-300" />
            </div>
            <span class="text-[9px] font-bold text-zinc-500 uppercase tracking-wider text-center leading-tight">Camera</span>
          </div>

          <!-- Waveform -->
          <div class="flex-1 min-w-0">
            <PlaybackWaveform
              ref="guideRef"
              :audio-url="videoAudioUrl"
              :visual-offset="0"
              :playback-delay-ms="0"
              :master-time-ms="masterTimeMs"
              :master-playing="masterPlaying"
              :solo-playing="guideSolo"
              :transient-peaks="transientView"
              :normalize-peaks="false"
              :show-controls="false"
              show-sync-marker
              wave-color="#3f3f46"
              progress-color="#a1a1aa"
              cursor-color="#d4d4d8"
              @solo-play="onGuideSoloPlay"
              @solo-pause="onGuideSoloPause"
              @timeupdate="onTrackTimeupdate"
            />
          </div>

          <!-- Solo button -->
          <div class="w-12 shrink-0 flex items-center justify-center border-l border-zinc-800/70 bg-zinc-900/20">
            <button
              type="button"
              class="flex flex-col items-center gap-0.5 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors p-2 rounded-lg hover:bg-zinc-800"
              :class="guideSolo ? 'text-white bg-zinc-800' : ''"
              @click="guideRef?.toggleSolo()"
            >
              <Icon :name="guideSolo ? 'lucide:pause' : 'lucide:play'" class="w-4 h-4" />
              <span class="text-[8px] uppercase tracking-wider">Solo</span>
            </button>
          </div>
        </div>

        <!-- Row: Studio (draggable) -->
        <div class="flex items-stretch">

          <!-- Track header -->
          <div class="w-20 shrink-0 flex flex-col items-center justify-center gap-1 px-2 py-3 bg-zinc-900/30 border-r border-zinc-800/70">
            <div class="w-5 h-5 rounded-full bg-lime-900/60 border border-lime-700/50 flex items-center justify-center">
              <Icon name="lucide:music" class="w-3 h-3 text-lime-400" />
            </div>
            <span class="text-[9px] font-bold text-lime-600 uppercase tracking-wider text-center leading-tight">Studio</span>
            <span class="text-[8px] font-mono text-zinc-600 text-center leading-tight">
              {{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }}ms
            </span>
          </div>

          <!-- Draggable waveform area with handles -->
          <div
            class="flex-1 min-w-0 relative"
            :class="isDragging ? 'cursor-ew-resize' : masterPlaying ? 'cursor-not-allowed' : 'cursor-ew-resize'"
            @pointerdown="onStudioPointerDown"
            @touchstart.prevent="onStudioPointerDown"
          >

            <!-- Left nudge handle -->
            <div
              data-handle
              class="absolute left-0 top-0 bottom-0 w-7 z-30 flex items-center justify-center
                     bg-gradient-to-r from-zinc-900/90 to-transparent select-none
                     hover:from-lime-950/80 transition-colors group"
              :class="masterPlaying ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'"
              @pointerdown.stop="!masterPlaying && startHold(-10)"
              @pointerup.stop="stopHold"
              @pointerleave="stopHold"
              @touchstart.prevent.stop="!masterPlaying && startHold(-10)"
              @touchend.stop="stopHold"
            >
              <span class="text-zinc-500 group-hover:text-lime-400 text-xs font-bold transition-colors select-none">◄</span>
            </div>

            <!-- Right nudge handle -->
            <div
              data-handle
              class="absolute right-0 top-0 bottom-0 w-7 z-30 flex items-center justify-center
                     bg-gradient-to-l from-zinc-900/90 to-transparent select-none
                     hover:from-lime-950/80 transition-colors group"
              :class="masterPlaying ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'"
              @pointerdown.stop="!masterPlaying && startHold(10)"
              @pointerup.stop="stopHold"
              @pointerleave="stopHold"
              @touchstart.prevent.stop="!masterPlaying && startHold(10)"
              @touchend.stop="stopHold"
            >
              <span class="text-zinc-500 group-hover:text-lime-400 text-xs font-bold transition-colors select-none">►</span>
            </div>

            <!-- Drag active overlay -->
            <div
              v-if="isDragging"
              class="absolute inset-0 z-20 ring-1 ring-lime-500/40 pointer-events-none bg-lime-950/10"
            />

            <PlaybackWaveform
              ref="studioRef"
              :audio-url="studioAudioUrl"
              :visual-offset="effectiveOffset"
              :playback-delay-ms="effectiveOffset"
              :master-time-ms="masterTimeMs"
              :master-playing="masterPlaying"
              :solo-playing="studioSolo"
              :transient-peaks="transientView"
              :normalize-peaks="false"
              :show-controls="false"
              wave-color="#27272a"
              progress-color="#a3e635"
              cursor-color="#a3e635"
              @solo-play="onStudioSoloPlay"
              @solo-pause="onStudioSoloPause"
              @timeupdate="onTrackTimeupdate"
            />
          </div>

          <!-- Solo button -->
          <div class="w-12 shrink-0 flex items-center justify-center border-l border-zinc-800/70 bg-zinc-900/20">
            <button
              type="button"
              class="flex flex-col items-center gap-0.5 text-zinc-400 hover:text-lime-400 disabled:opacity-30 transition-colors p-2 rounded-lg hover:bg-zinc-800"
              :class="studioSolo ? 'text-lime-400 bg-zinc-800' : ''"
              @click="studioRef?.toggleSolo()"
            >
              <Icon :name="studioSolo ? 'lucide:pause' : 'lucide:play'" class="w-4 h-4" />
              <span class="text-[8px] uppercase tracking-wider">Solo</span>
            </button>
          </div>
        </div>
      </div>

      <!-- ── Fine-tune footer ───────────────────────────────────────────── -->
      <div class="flex items-center gap-2 px-4 py-2.5 border-t border-zinc-800 bg-zinc-900/30 flex-wrap">
        <span class="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Fine tune:</span>
        <div class="flex gap-1">
          <button
            v-for="d in [-50, -10, 10, 50]"
            :key="d"
            type="button"
            class="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2 py-1 rounded-lg text-[10px] font-mono border border-zinc-700/50 transition-colors active:scale-95"
            @click="adjustOffset(d)"
          >{{ d > 0 ? '+' : '' }}{{ d }}ms</button>
        </div>
        <span class="text-[9px] text-zinc-600 ml-auto hidden sm:block italic">
          Drag studio row to align · Hold ◄► handles for continuous nudge
        </span>
      </div>
    </div>
  </div>
</template>