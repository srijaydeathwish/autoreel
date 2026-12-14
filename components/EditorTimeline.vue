<script setup>
/**
 * EditorTimeline — iPhone-style trim bar + stacked camera/studio waveforms.
 *
 * Trim bar: maps full video duration to container width.
 *           Left/right handles set in-point and out-point for export.
 *           Clicking anywhere seeks.
 *
 * Waveforms: camera (fixed) + studio (drag to offset).
 *            ◄ ► handle buttons for hold-to-repeat nudge.
 */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import PlaybackWaveform from './PlaybackWaveform.vue'

const props = defineProps({
  videoAudioUrl: String,    // extracted camera audio for waveform
  studioAudioUrl: String,   // studio audio for waveform
  effectiveOffset: { type: Number, default: 0 },
  masterTimeMs: { type: Number, default: 0 },
  masterPlaying: { type: Boolean, default: false },
  durationMs: { type: Number, default: 0 },      // full video duration
  trimInMs: { type: Number, default: 0 },
  trimOutMs: { type: Number, default: 0 },        // 0 = end of video
  isAutoSynced: { type: Boolean, default: false }, // only true when auto-sync succeeded
})

const emit = defineEmits([
  'update:effectiveOffset',
  'update:masterTimeMs',
  'update:trimInMs',
  'update:trimOutMs',
  'solo-play',
  'solo-pause',
])

// ── Waveform refs ─────────────────────────────────────────────────────────────
const guideRef = ref(null)
const studioRef = ref(null)
const guideSolo = ref(false)
const studioSolo = ref(false)
const transientView = false // always off — no need to expose this to users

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

const guideDurationSec = ref(0)
const studioDurationSec = ref(0)

function onGuideDuration(sec) { guideDurationSec.value = sec }
function onStudioDuration(sec) { studioDurationSec.value = sec }

const masterDurationMs = computed(() => {
  const guideMs = props.durationMs || (guideDurationSec.value * 1000)
  const studioMs = studioDurationSec.value * 1000
  const offsetMs = props.effectiveOffset
  const studioEndMs = (offsetMs > 0 ? offsetMs : 0) + studioMs
  const cameraEndMs = (offsetMs < 0 ? -offsetMs : 0) + guideMs
  return Math.max(guideMs, studioEndMs, cameraEndMs, 1000)
})

// ── Trim bar ──────────────────────────────────────────────────────────────────
const trimBarEl = ref(null)

const effectiveTrimOut = computed(() =>
  props.trimOutMs > 0 ? props.trimOutMs : masterDurationMs.value,
)

const inPct = computed(() =>
  masterDurationMs.value > 0 ? (props.trimInMs / masterDurationMs.value) * 100 : 0,
)
const outPct = computed(() =>
  masterDurationMs.value > 0 ? (effectiveTrimOut.value / masterDurationMs.value) * 100 : 100,
)
const playheadPct = computed(() =>
  masterDurationMs.value > 0 ? (props.masterTimeMs / masterDurationMs.value) * 100 : 0,
)

function barXtoMs(clientX) {
  const rect = trimBarEl.value?.getBoundingClientRect()
  if (!rect) return 0
  const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  return Math.round(pct * masterDurationMs.value)
}

// Trim drag state
let trimDrag = null // 'in' | 'out'

function startTrimDrag(which, e) {
  e.stopPropagation()
  if (e.cancelable && e.preventDefault) e.preventDefault()
  trimDrag = which
  window.addEventListener('pointermove', onTrimDragMove, { passive: false })
  window.addEventListener('touchmove', onTrimDragMove, { passive: false })
  window.addEventListener('pointerup', onTrimDragEnd)
  window.addEventListener('touchend', onTrimDragEnd)
}

function onTrimDragMove(e) {
  if (!trimDrag) return
  if (e.cancelable && e.preventDefault) e.preventDefault()
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const ms = barXtoMs(clientX)
  if (trimDrag === 'in') {
    const clamped = Math.max(0, Math.min(ms, effectiveTrimOut.value - 500))
    emit('update:trimInMs', clamped)
    emit('update:masterTimeMs', clamped)
  } else {
    const clamped = Math.max(props.trimInMs + 500, Math.min(ms, masterDurationMs.value))
    emit('update:trimOutMs', clamped)
    emit('update:masterTimeMs', clamped)
  }
}

function onTrimDragEnd() {
  trimDrag = null
  window.removeEventListener('pointermove', onTrimDragMove)
  window.removeEventListener('touchmove', onTrimDragMove)
  window.removeEventListener('pointerup', onTrimDragEnd)
  window.removeEventListener('touchend', onTrimDragEnd)
}

function onTrimBarClick(e) {
  if (trimDrag) return 
  const ms = barXtoMs(e.clientX)
  emit('update:masterTimeMs', ms)
}

// ── Offset (studio drag) ──────────────────────────────────────────────────────
const MIN_OFFSET = -15000
const MAX_OFFSET = 15000
const PX_PER_MS = 80 / 1000
const isDragging = ref(false)
let drag = null

function clamp(v) { return Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, Math.round(v))) }
function setOffset(val) {
  if (isLocked.value && props.isAutoSynced) return
  const n = clamp(Number(val))
  if (Number.isFinite(n)) emit('update:effectiveOffset', n)
}
function adjustOffset(d) { setOffset(props.effectiveOffset + d) }
function resetOffset() { setOffset(0) }

const editingOffset = ref(false)
const editStr = ref('0')
function startEdit() {
  if (isLocked.value && props.isAutoSynced) return
  editStr.value = String(props.effectiveOffset)
  editingOffset.value = true
}
function commitEdit() { setOffset(editStr.value); editingOffset.value = false }
function onEditKey(e) {
  if (e.key === 'Enter') commitEdit()
  if (e.key === 'Escape') editingOffset.value = false
}

function onStudioPointerDown(e) {
  if (props.masterPlaying) return
  if (isLocked.value && props.isAutoSynced) return
  if (e.target?.closest('[data-handle]')) return

  e.stopPropagation()
  if (e.cancelable && e.preventDefault) e.preventDefault()

  const startClientX = e.touches ? e.touches[0].clientX : e.clientX
  const startOffset = props.effectiveOffset
  drag = { startX: startClientX, startOffset }
  isDragging.value = true

  const onMove = (moveEv) => {
    if (!drag) return
    if (moveEv.cancelable && moveEv.preventDefault) moveEv.preventDefault()
    const clientX = moveEv.touches ? moveEv.touches[0].clientX : moveEv.clientX
    const dxPx = clientX - drag.startX
    const dMs = Math.round(dxPx / PX_PER_MS)
    const newOffset = clamp(drag.startOffset + dMs)
    emit('update:effectiveOffset', newOffset)
  }

  const onUp = () => {
    drag = null
    isDragging.value = false
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('touchmove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('touchend', onUp)
  }

  window.addEventListener('pointermove', onMove, { passive: false })
  window.addEventListener('touchmove', onMove, { passive: false })
  window.addEventListener('pointerup', onUp)
  window.addEventListener('touchend', onUp)
}

// ── Hold-to-repeat handles ────────────────────────────────────────────────────
let holdTimer = null; let holdInterval = null
function startHold(d) { adjustOffset(d); holdTimer = setTimeout(() => { holdInterval = setInterval(() => adjustOffset(d), 80) }, 400) }
function stopHold() { clearTimeout(holdTimer); clearInterval(holdInterval); holdTimer = null; holdInterval = null }

function onGuideScroll(camScrollLeft) { studioRef.value?.setScrollLeft(camScrollLeft) }
function onStudioScroll(camScrollLeft) { guideRef.value?.setScrollLeft(camScrollLeft) }

// ── Solo ──────────────────────────────────────────────────────────────────────
function onGuideSoloPlay() { studioSolo.value = false; studioRef.value?.pause(); guideSolo.value = true; emit('solo-play') }
function onGuideSoloPause() { guideSolo.value = false; emit('solo-pause') }
function onStudioSoloPlay() { guideSolo.value = false; guideRef.value?.pause(); studioSolo.value = true; emit('solo-play') }
function onStudioSoloPause() { studioSolo.value = false; emit('solo-pause') }
function onTrackTimeupdate(ms) { emit('update:masterTimeMs', ms) }

function stopSolos() {
  guideSolo.value = false; studioSolo.value = false
  guideRef.value?.pause(); studioRef.value?.pause()
}

watch(() => props.masterPlaying, (p) => { if (p) stopSolos() })

onBeforeUnmount(() => { stopHold(); })
</script>

<template>
  <div class="bg-white border border-zinc-200/90 rounded-3xl overflow-hidden shadow-xl max-w-full font-sans">

    <!-- Lock status notice banner -->
    <div
      v-if="showLockNotice"
      class="bg-amber-500 text-white px-4 py-2 text-xs font-black flex items-center justify-between animate-shake shadow-md"
    >
      <div class="flex items-center gap-2">
        <Icon name="lucide:lock" class="w-4 h-4" />
        <span>Tracks are locked after auto-sync to preserve perfect alignment! Unlock to adjust manually.</span>
      </div>
      <button
        type="button"
        class="bg-white text-zinc-950 px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-black hover:bg-zinc-100 transition-colors shrink-0"
        @click="isLocked = false; showLockNotice = false"
      >
        Unlock Tracks
      </button>
    </div>

    <!-- ── Offset & Control bar ────────────────────────────────────────────── -->
    <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-4 px-3 sm:px-5 py-2.5 sm:py-3 border-b border-zinc-200/80 bg-zinc-50/50 text-xs overflow-x-hidden">
      <!-- Sync Status Badge / Lock Toggle -->
      <button
        type="button"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-xs shrink-0"
        :class="isLocked
          ? 'bg-zinc-900 text-white border border-zinc-800'
          : 'bg-amber-500/10 text-amber-600 border border-amber-500/20 hover:bg-amber-500/20'"
        @click="toggleLock"
      >
        <Icon :name="isLocked ? 'lucide:lock' : 'lucide:unlock'" class="w-3.5 h-3.5 text-red-500" />
        <span class="text-[11px] uppercase tracking-wider font-black">
          {{ isLocked ? 'Synced & Locked' : 'Unlocked (Manual)' }}
        </span>
      </button>

      <div class="h-3 w-px bg-zinc-300 hidden sm:block" />

      <!-- Offset value editor -->
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="text-[10px] text-zinc-500 uppercase tracking-wider font-black">Offset</span>
        <button
          v-if="!editingOffset"
          type="button"
          title="Click to type exact offset value"
          class="font-mono text-xs font-bold px-2.5 py-1 rounded-lg border transition-all shadow-xs"
          :class="effectiveOffset === 0
            ? 'text-zinc-600 bg-white border-zinc-200'
            : 'text-red-600 bg-red-50 border-red-200'"
          @click="startEdit"
        >
          {{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }} ms
        </button>
        <div v-else class="flex items-center gap-1">
          <input
            v-model="editStr"
            type="number"
            autofocus
            class="w-20 bg-white text-red-600 font-bold rounded-lg px-2 py-0.5 border border-red-500 focus:outline-none font-mono text-xs text-center shadow-xs"
            @blur="commitEdit"
            @keydown="onEditKey"
          >
          <span class="text-[10px] text-zinc-500 font-medium">ms</span>
        </div>
        <button
          v-if="effectiveOffset !== 0 && !editingOffset"
          type="button"
          class="text-[10px] text-zinc-500 hover:text-red-600 px-2 py-0.5 rounded border border-zinc-200 bg-white font-bold transition-colors shadow-xs"
          @click="resetOffset"
        >Reset</button>
      </div>

      <div class="h-3 w-px bg-zinc-300 hidden sm:block" />

      <!-- Fine tune -->
      <div class="flex flex-wrap gap-1 shrink-0">
        <button
          v-for="d in [-50, -10, 10, 50]"
          :key="d"
          type="button"
          class="bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 px-2 py-1 rounded-lg text-[10px] font-mono font-bold border border-zinc-200 transition-colors shadow-xs"
          @click="adjustOffset(d)"
        >{{ d > 0 ? '+' : '' }}{{ d }}ms</button>
      </div>
    </div>

    <!-- ── Trim bar ────────────────────────────────────────────────────────── -->
    <div class="px-3 sm:px-5 py-3 border-b border-zinc-200/80 bg-zinc-50/50 space-y-1.5 touch-none">
      <div class="flex items-center justify-between mb-1">
        <span class="text-[10px] text-zinc-500 uppercase tracking-wider font-black">Export region</span>
        <span class="text-[10px] text-zinc-500 font-medium">Drag handles to trim</span>
      </div>

      <div
        ref="trimBarEl"
        class="relative h-9 bg-zinc-200 rounded-md overflow-hidden select-none cursor-pointer touch-none"
        style="touch-action: none;"
        @click="onTrimBarClick"
      >
        <div
          class="absolute left-0 top-0 h-full bg-zinc-400/50 rounded-l-md pointer-events-none"
          :style="{ width: inPct + '%' }"
        />
        <div
          class="absolute right-0 top-0 h-full bg-zinc-400/50 rounded-r-md pointer-events-none"
          :style="{ width: (100 - outPct) + '%' }"
        />
        <div
          class="absolute top-0 h-full bg-red-600/15 pointer-events-none"
          :style="{ left: inPct + '%', width: (outPct - inPct) + '%' }"
        />
        <div
          class="absolute top-0 bottom-0 border-t-2 border-b-2 border-red-600 pointer-events-none"
          :style="{ left: inPct + '%', width: (outPct - inPct) + '%' }"
        />

        <!-- Left (in) handle -->
        <div
          class="absolute top-0 bottom-0 w-6 -ml-3 bg-red-600 rounded-l-md cursor-ew-resize flex items-center justify-center z-30 hover:bg-red-500 transition-colors shadow-md touch-none select-none"
          style="touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none;"
          :style="{ left: inPct + '%' }"
          @pointerdown="startTrimDrag('in', $event)"
          @touchstart.prevent="startTrimDrag('in', $event)"
          @contextmenu.prevent
        >
          <div class="w-1 h-4 bg-white rounded-full pointer-events-none" />
        </div>
        <!-- Right (out) handle -->
        <div
          class="absolute top-0 bottom-0 w-6 -ml-3 bg-red-600 rounded-r-md cursor-ew-resize flex items-center justify-center z-30 hover:bg-red-500 transition-colors shadow-md touch-none select-none"
          style="touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none;"
          :style="{ left: outPct + '%' }"
          @pointerdown="startTrimDrag('out', $event)"
          @touchstart.prevent="startTrimDrag('out', $event)"
          @contextmenu.prevent
        >
          <div class="w-1 h-4 bg-white rounded-full pointer-events-none" />
        </div>
      </div>
    </div>

    <!-- ── Track rows ─────────────────────────────────────────────────────── -->
    <div>

      <!-- Camera track (fixed reference) -->
      <div class="flex items-stretch border-b border-zinc-200/80">
        <div class="w-20 shrink-0 flex flex-col items-center justify-center gap-1 py-3 bg-zinc-50 border-r border-zinc-200/80">
          <div class="w-7 h-7 rounded-xl bg-zinc-200 flex items-center justify-center text-zinc-700">
            <Icon name="lucide:video" class="w-4 h-4" />
          </div>
          <span class="text-[9px] font-black text-zinc-600 uppercase tracking-wider">Camera</span>
        </div>

        <div class="flex-1 min-w-0 bg-white">
          <PlaybackWaveform
            ref="guideRef"
            :audio-url="videoAudioUrl"
            :visual-offset="effectiveOffset < 0 ? effectiveOffset : 0"
            :playback-delay-ms="0"
            :master-time-ms="masterTimeMs"
            :master-playing="masterPlaying"
            :solo-playing="guideSolo"
            :master-duration-ms="masterDurationMs"
            :transient-peaks="transientView"
            :normalize-peaks="false"
            :show-controls="false"
            show-sync-marker
            wave-color="#e4e4e7"
            progress-color="#71717a"
            cursor-color="#18181b"
            @solo-play="onGuideSoloPlay"
            @solo-pause="onGuideSoloPause"
            @timeupdate="onTrackTimeupdate"
            @pan-scroll="onGuideScroll"
            @duration="onGuideDuration"
          />
        </div>

        <div class="w-12 shrink-0 flex items-center justify-center border-l border-zinc-200/80 bg-zinc-50">
          <button
            type="button"
            class="flex flex-col items-center gap-0.5 text-zinc-500 hover:text-zinc-950 transition-colors p-1.5 rounded-lg hover:bg-zinc-200 font-bold"
            :class="guideSolo ? 'text-zinc-950 bg-zinc-200' : ''"
            @click="guideRef?.toggleSolo()"
          >
            <Icon :name="guideSolo ? 'lucide:pause' : 'lucide:play'" class="w-3.5 h-3.5" />
            <span class="text-[7px] uppercase tracking-wider font-black">Solo</span>
          </button>
        </div>
      </div>

      <!-- Studio track (draggable) -->
      <div class="flex items-stretch">
        <div class="w-20 shrink-0 flex flex-col items-center justify-center gap-1 py-3 bg-red-50/50 border-r border-zinc-200/80">
          <div class="w-7 h-7 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs">
            <Icon name="lucide:music" class="w-4 h-4" />
          </div>
          <span class="text-[9px] font-black text-red-600 uppercase tracking-wider">Studio</span>
          <span class="text-[8px] font-mono font-bold text-zinc-500">{{ effectiveOffset > 0 ? '+' : '' }}{{ effectiveOffset }}ms</span>
        </div>

        <div
          class="flex-1 min-w-0 relative bg-white"
          :class="isLocked && isAutoSynced ? 'cursor-not-allowed' : isDragging ? 'cursor-ew-resize' : masterPlaying ? 'cursor-not-allowed' : 'cursor-ew-resize'"
          @pointerdown="onStudioPointerDown"
          @touchstart.prevent="onStudioPointerDown"
        >
          <!-- Left nudge handle -->
          <div
            data-handle
            class="absolute left-0 top-0 bottom-0 w-6 z-30 flex items-center justify-center bg-gradient-to-r from-white to-transparent transition-colors group"
            :class="isLocked && isAutoSynced ? 'opacity-30 cursor-not-allowed' : masterPlaying ? 'opacity-30 cursor-not-allowed' : 'hover:from-red-50 cursor-pointer'"
            @pointerdown.stop="!masterPlaying && startHold(-10)"
            @pointerup.stop="stopHold"
            @pointerleave="stopHold"
          >
            <span class="text-zinc-400 group-hover:text-red-600 text-xs font-black transition-colors select-none">◄</span>
          </div>

          <!-- Right nudge handle -->
          <div
            data-handle
            class="absolute right-0 top-0 bottom-0 w-6 z-30 flex items-center justify-center bg-gradient-to-l from-white to-transparent transition-colors group"
            :class="isLocked && isAutoSynced ? 'opacity-30 cursor-not-allowed' : masterPlaying ? 'opacity-30 cursor-not-allowed' : 'hover:from-red-50 cursor-pointer'"
            @pointerdown.stop="!masterPlaying && startHold(10)"
            @pointerup.stop="stopHold"
            @pointerleave="stopHold"
          >
            <span class="text-zinc-400 group-hover:text-red-600 text-xs font-black transition-colors select-none">►</span>
          </div>

          <!-- Drag active ring -->
          <div v-if="isDragging" class="absolute inset-0 z-20 ring-2 ring-red-500/30 pointer-events-none" />

          <PlaybackWaveform
            ref="studioRef"
            :audio-url="studioAudioUrl"
            :visual-offset="effectiveOffset"
            :playback-delay-ms="effectiveOffset"
            :master-time-ms="masterTimeMs"
            :master-playing="masterPlaying"
            :solo-playing="studioSolo"
            :master-duration-ms="masterDurationMs"
            :transient-peaks="transientView"
            :normalize-peaks="false"
            :show-controls="false"
            wave-color="#e4e4e7"
            progress-color="#dc2626"
            cursor-color="#dc2626"
            @solo-play="onStudioSoloPlay"
            @solo-pause="onStudioSoloPause"
            @timeupdate="onTrackTimeupdate"
            @pan-scroll="onStudioScroll"
            @duration="onStudioDuration"
          />
        </div>

        <div class="w-12 shrink-0 flex items-center justify-center border-l border-zinc-200/80 bg-zinc-50">
          <button
            type="button"
            class="flex flex-col items-center gap-0.5 text-zinc-500 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-zinc-200 font-bold"
            :class="studioSolo ? 'text-red-600 bg-red-100' : ''"
            @click="studioRef?.toggleSolo()"
          >
            <Icon :name="studioSolo ? 'lucide:pause' : 'lucide:play'" class="w-3.5 h-3.5" />
            <span class="text-[7px] uppercase tracking-wider font-black">Solo</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ── Footer hint ──────────────────────────────────────────────────────── -->
    <div class="px-5 py-2.5 border-t border-zinc-200/80 bg-zinc-50 flex items-center justify-between flex-wrap gap-2">
      <p class="text-[10px] text-zinc-500 font-medium">
        Drag studio row to align offset · Hold ◄ ► for continuous nudge · Drag red handles to set export region
      </p>
    </div>

  </div>
</template>
