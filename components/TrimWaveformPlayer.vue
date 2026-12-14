<script setup>
import { ref, watch, onMounted, onBeforeUnmount, shallowRef, computed, nextTick } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import RegionsPlugin from 'wavesurfer.js/plugins/regions'
import HoverPlugin from 'wavesurfer.js/plugins/hover'

const props = defineProps({
  audioUrl: { type: String, default: '' },
  regionStartMs: { type: Number, default: 0 },
  regionEndMs: { type: Number, default: 0 },
  durationMs: { type: Number, default: 0 },
  minRegionMs: { type: Number, default: 3000 },
  syncVideoEl: { type: Object, default: null },
})

const emit = defineEmits([
  'update:regionStartMs',
  'update:regionEndMs',
  'timeupdate',
  'playing',
  'loading',
  'ready',
])

// ── DOM refs ──────────────────────────────────────────────────────────────────
const containerRef = ref(null)
const shellRef = ref(null)

// ── WaveSurfer state ──────────────────────────────────────────────────────────
const wavesurfer = shallowRef(null)
const regionsPlugin = shallowRef(null)
const trimRegion = shallowRef(null)
const isPlaying = ref(false)
const isLoading = ref(false)
const isReady = ref(false)
const loadError = ref('')
const playheadMs = ref(0)
const isSelectionPlayback = ref(false)
let syncingFromProps = false

// ── Zoom state ────────────────────────────────────────────────────────────────
const MIN_PX_PER_SEC = 20        // fully zoomed out — fits most clips
const MAX_PX_PER_SEC = 800
const DEFAULT_PX_PER_SEC = 80

const pxPerSec = ref(DEFAULT_PX_PER_SEC)
const containerWidth = ref(400)  // updated by ResizeObserver

// Recompute "fit" zoom whenever duration or container width changes
const fitPxPerSec = computed(() => {
  const dur = (props.durationMs || 1) / 1000
  if (!containerWidth.value || !dur) return DEFAULT_PX_PER_SEC
  return Math.max(MIN_PX_PER_SEC, containerWidth.value / dur)
})

// When audio first loads, fit the whole clip
function applyFitZoom() {
  pxPerSec.value = fitPxPerSec.value
  applyZoom()
}

function clampZoom(v) {
  return Math.max(MIN_PX_PER_SEC, Math.min(MAX_PX_PER_SEC, v))
}

function applyZoom() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  ws.zoom(pxPerSec.value)
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function effectiveEndMs() {
  return props.regionEndMs || props.durationMs || 0
}

function setLoadingState(loading) {
  isLoading.value = loading
  emit('loading', loading)
}

function resolveSyncVideoEl() {
  const el = props.syncVideoEl
  if (!el) return null
  if (typeof el === 'object' && 'value' in el) return el.value
  return el
}

function syncVideo(timeSec) {
  const video = resolveSyncVideoEl()
  if (!video) return
  if (Math.abs(video.currentTime - timeSec) > 0.08) {
    video.currentTime = timeSec
  }
}

function isRegionHandle(target) {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest('[data-resize]')
    || target.closest('.region-handle')
    || target.classList?.contains('region-handle'),
  )
}

function allowClicksThroughRegionOverlay(ws) {
  const wrapper = ws.getWrapper()
  const scrollEl = wrapper?.parentElement
  if (!scrollEl) return

  for (const child of scrollEl.children) {
    if (child === wrapper) continue
    child.style.pointerEvents = 'none'
  }

  const regionEl = trimRegion.value?.element
  if (regionEl) {
    regionEl.style.pointerEvents = 'none'
    regionEl.querySelectorAll('*').forEach((el) => {
      const isHandle = el.classList?.contains('region-handle') || el.hasAttribute?.('data-resize')
      if (isHandle) el.style.pointerEvents = 'auto'
    })
  }
}

// Seek by clicking – no play/pause toggle
function seekToClientX(ws, clientX) {
  const wrapper = ws.getWrapper()
  if (!wrapper) return null
  const rect = wrapper.getBoundingClientRect()
  if (!rect.width) return null
  const relativeX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  const time = relativeX * ws.getDuration()
  ws.seekTo(relativeX)
  playheadMs.value = Math.round(time * 1000)
  emit('timeupdate', playheadMs.value)
  syncVideo(time)
  return time
}

// ── Pan & interaction setup ───────────────────────────────────────────────────
let teardownInteraction = null
const PAN_THRESHOLD_PX = 6

function setupWaveformInteraction(ws) {
  teardownInteraction?.()

  const wrapper = ws.getWrapper()
  const scrollEl = wrapper?.parentElement
  if (!wrapper || !scrollEl) return

  scrollEl.style.overscrollBehaviorX = 'contain'
  scrollEl.style.touchAction = 'none'   // We handle all touch ourselves

  let panActive = false
  let panMoved = false
  let suppressClick = false
  let startX = 0
  let startScroll = 0

  // ── Mouse / pointer drag-to-pan ──
  const onPointerDown = (e) => {
    if (e.button !== 0 || isRegionHandle(e.target)) return
    panActive = true
    panMoved = false
    startX = e.clientX
    startScroll = scrollEl.scrollLeft
    scrollEl.style.cursor = 'grabbing'
  }

  const onPointerMove = (e) => {
    if (!panActive) return
    const dx = e.clientX - startX
    if (!panMoved && Math.abs(dx) < PAN_THRESHOLD_PX) return
    panMoved = true
    e.preventDefault()
    scrollEl.scrollLeft = Math.max(0, startScroll - dx)
  }

  const onPointerUp = () => {
    if (!panActive) return
    panActive = false
    scrollEl.style.cursor = 'grab'
    if (panMoved) suppressClick = true
    panMoved = false
  }

  const onClick = (e) => {
    if (suppressClick) { suppressClick = false; return }
    if (isRegionHandle(e.target)) return
    // Click = seek only, never play/pause
    seekToClientX(ws, e.clientX)
    isSelectionPlayback.value = false
  }

  // ── Wheel zoom (Ctrl+wheel or horizontal scroll) ──
  const onWheel = (e) => {
    const isZoomGesture = e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)
    if (isZoomGesture && e.ctrlKey) {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.85 : 1.18
      pxPerSec.value = clampZoom(pxPerSec.value * delta)
      applyZoom()
    }
  }

  // ── Pinch-to-zoom (touch) ──
  let lastTouchDist = 0
  let touchPanStartX = 0
  let touchPanStartScroll = 0
  let touchCount = 0

  const onTouchStart = (e) => {
    touchCount = e.touches.length
    if (e.touches.length === 2) {
      const dx = e.touches[1].clientX - e.touches[0].clientX
      const dy = e.touches[1].clientY - e.touches[0].clientY
      lastTouchDist = Math.sqrt(dx * dx + dy * dy)
      e.preventDefault()
    } else if (e.touches.length === 1) {
      touchPanStartX = e.touches[0].clientX
      touchPanStartScroll = scrollEl.scrollLeft
    }
  }

  const onTouchMove = (e) => {
    if (e.touches.length === 2) {
      e.preventDefault()
      const dx = e.touches[1].clientX - e.touches[0].clientX
      const dy = e.touches[1].clientY - e.touches[0].clientY
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (lastTouchDist > 0) {
        const scale = dist / lastTouchDist
        pxPerSec.value = clampZoom(pxPerSec.value * scale)
        applyZoom()
      }
      lastTouchDist = dist
    } else if (e.touches.length === 1 && touchCount === 1) {
      const delta = touchPanStartX - e.touches[0].clientX
      scrollEl.scrollLeft = Math.max(0, touchPanStartScroll + delta)
    }
  }

  const onTouchEnd = (e) => {
    if (e.touches.length < 2) lastTouchDist = 0
    touchCount = e.touches.length
  }

  const captureOpts = { capture: true }
  const passiveOpts = { passive: false }

  scrollEl.addEventListener('pointerdown', onPointerDown, captureOpts)
  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointercancel', onPointerUp)
  scrollEl.addEventListener('click', onClick, captureOpts)
  scrollEl.addEventListener('wheel', onWheel, passiveOpts)
  scrollEl.addEventListener('touchstart', onTouchStart, passiveOpts)
  scrollEl.addEventListener('touchmove', onTouchMove, passiveOpts)
  scrollEl.addEventListener('touchend', onTouchEnd)

  teardownInteraction = () => {
    scrollEl.style.cursor = ''
    scrollEl.style.overscrollBehaviorX = ''
    scrollEl.style.touchAction = ''
    scrollEl.removeEventListener('pointerdown', onPointerDown, captureOpts)
    document.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerup', onPointerUp)
    document.removeEventListener('pointercancel', onPointerUp)
    scrollEl.removeEventListener('click', onClick, captureOpts)
    scrollEl.removeEventListener('wheel', onWheel, passiveOpts)
    scrollEl.removeEventListener('touchstart', onTouchStart, passiveOpts)
    scrollEl.removeEventListener('touchmove', onTouchMove, passiveOpts)
    scrollEl.removeEventListener('touchend', onTouchEnd)
  }
}

// ── Trim region ───────────────────────────────────────────────────────────────
function upsertTrimRegion() {
  if (!regionsPlugin.value || !wavesurfer.value) return

  const durationSec = wavesurfer.value.getDuration() || props.durationMs / 1000
  const startSec = props.regionStartMs / 1000
  const endSec = (effectiveEndMs() || props.durationMs) / 1000
  const minLengthSec = props.minRegionMs / 1000

  if (trimRegion.value) {
    trimRegion.value.setOptions({
      start: Math.min(startSec, durationSec),
      end: Math.min(Math.max(endSec, startSec + minLengthSec), durationSec),
    })
    return
  }

  trimRegion.value = regionsPlugin.value.addRegion({
    id: 'trim-region',
    start: startSec,
    end: Math.min(Math.max(endSec, startSec + minLengthSec), durationSec),
    color: 'rgba(163, 230, 53, 0.12)',
    drag: false,
    resize: false,
    minLength: minLengthSec,
  })
}

// ── WaveSurfer lifecycle ──────────────────────────────────────────────────────
function destroyWaveSurfer() {
  teardownInteraction?.()
  teardownInteraction = null
  trimRegion.value = null
  regionsPlugin.value = null
  isReady.value = false
  isPlaying.value = false
  if (wavesurfer.value) {
    wavesurfer.value.destroy()
    wavesurfer.value = null
  }
}

function onWaveSurferReady(ws) {
  isReady.value = true
  setLoadingState(false)
  loadError.value = ''
  emit('ready')

  upsertTrimRegion()
  allowClicksThroughRegionOverlay(ws)
  setupWaveformInteraction(ws)

  // Fit entire clip into view on first load
  applyFitZoom()

  const t = props.regionStartMs / 1000
  ws.setTime(t)
  playheadMs.value = props.regionStartMs
  syncVideo(t)
}

let resizeObserver = null

function initWaveSurfer() {
  if (!props.audioUrl || !containerRef.value) return
  destroyWaveSurfer()
  setLoadingState(true)
  loadError.value = ''

  const regions = RegionsPlugin.create()
  const hover = HoverPlugin.create({
    lineColor: 'rgba(163, 230, 53, 0.55)',
    lineWidth: 1,
    labelBackground: '#18181b',
    labelColor: '#fafafa',
    labelSize: 11,
    formatTimeCallback: (seconds) => {
      const m = Math.floor(seconds / 60)
      const s = Math.floor(seconds % 60)
      const ms = Math.floor((seconds % 1) * 10)
      return `${m}:${s.toString().padStart(2, '0')}.${ms}`
    },
  })

  regionsPlugin.value = regions

  const ws = WaveSurfer.create({
    container: containerRef.value,
    url: props.audioUrl,
    waveColor: '#27272a',
    progressColor: '#71717a',
    cursorColor: '#a3e635',
    cursorWidth: 2,
    height: 96,
    interact: false,
    dragToSeek: false,
    minPxPerSec: pxPerSec.value,
    barWidth: 2,
    barGap: 2,
    barRadius: 4,
    normalize: true,
    hideScrollbar: false,    // show scrollbar for orientation
    autoScroll: true,        // playhead keeps waveform in view
    autoCenter: true,        // cursor stays centred during playback
    plugins: [regions, hover],
  })

  wavesurfer.value = ws

  ws.on('loading', () => setLoadingState(true))
  ws.on('ready', () => onWaveSurferReady(ws))
  ws.on('error', () => {
    setLoadingState(false)
    isReady.value = false
    loadError.value = 'Failed to load waveform'
  })

  ws.on('timeupdate', (time) => {
    playheadMs.value = Math.round(time * 1000)
    emit('timeupdate', playheadMs.value)
    syncVideo(time)

    if (isSelectionPlayback.value && time >= effectiveEndMs() / 1000 - 0.02) {
      ws.pause()
      ws.setTime(props.regionStartMs / 1000)
      playheadMs.value = props.regionStartMs
      syncVideo(props.regionStartMs / 1000)
      isSelectionPlayback.value = false
    }
  })

  ws.on('play', () => {
    isPlaying.value = true
    emit('playing', true)
    const video = resolveSyncVideoEl()
    if (video) {
      video.muted = true
      video.play().catch(() => {})
    }
  })

  ws.on('pause', () => {
    isPlaying.value = false
    emit('playing', false)
    resolveSyncVideoEl()?.pause()
  })

  ws.on('finish', () => {
    isPlaying.value = false
    isSelectionPlayback.value = false
    emit('playing', false)
    resolveSyncVideoEl()?.pause()
  })

  regions.on('region-updated', (region) => {
    if (syncingFromProps) return
    emit('update:regionStartMs', Math.round(region.start * 1000))
    emit('update:regionEndMs', Math.round(region.end * 1000))
  })
}

// ── Exposed API ───────────────────────────────────────────────────────────────
function pause() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  ws.pause()
  isSelectionPlayback.value = false
}

function play() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  isSelectionPlayback.value = false
  ws.play().catch(() => {})
}

function playFromPlayhead() {
  play()
}

function playSelection() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  isSelectionPlayback.value = true
  const startSec = props.regionStartMs / 1000
  ws.setTime(startSec)
  playheadMs.value = props.regionStartMs
  syncVideo(startSec)
  ws.play().catch(() => {})
}

function togglePlay() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  if (ws.isPlaying()) {
    ws.pause()
    isSelectionPlayback.value = false
  } else {
    play()
  }
}

function zoomIn() {
  pxPerSec.value = clampZoom(pxPerSec.value * 1.5)
  applyZoom()
}

function zoomOut() {
  pxPerSec.value = clampZoom(pxPerSec.value / 1.5)
  applyZoom()
}

function zoomFit() {
  applyFitZoom()
}

// ── Watchers ──────────────────────────────────────────────────────────────────
watch(() => props.audioUrl, () => {
  pxPerSec.value = DEFAULT_PX_PER_SEC
  initWaveSurfer()
})

watch(() => [props.regionStartMs, props.regionEndMs], () => {
  if (!trimRegion.value) return
  syncingFromProps = true
  upsertTrimRegion()
  if (wavesurfer.value) allowClicksThroughRegionOverlay(wavesurfer.value)
  syncingFromProps = false
})

// Re-fit when container width changes
watch(containerWidth, () => {
  if (isReady.value) applyFitZoom()
})

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(() => {
  if (shellRef.value) {
    containerWidth.value = shellRef.value.clientWidth
    resizeObserver = new ResizeObserver((entries) => {
      containerWidth.value = entries[0]?.contentRect.width || shellRef.value.clientWidth
    })
    resizeObserver.observe(shellRef.value)
  }
  initWaveSurfer()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  pause()
  destroyWaveSurfer()
})

defineExpose({
  pause,
  play,
  playFromPlayhead,
  playSelection,
  togglePlay,
  zoomIn,
  zoomOut,
  zoomFit,
  isPlaying,
  isLoading,
  isReady,
  playheadMs,
})
</script>

<template>
  <div ref="shellRef" class="relative rounded-2xl overflow-hidden border border-zinc-800/80 bg-zinc-950">
    <!-- Waveform container -->
    <div
      ref="containerRef"
      class="w-full h-24 transition-opacity duration-200"
      :class="isLoading ? 'opacity-30 pointer-events-none' : 'opacity-100'"
    />

    <!-- Loading overlay -->
    <div
      v-if="isLoading"
      class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-zinc-950/80 backdrop-blur-[1px]"
    >
      <Icon name="lucide:loader-2" class="w-5 h-5 animate-spin text-lime-400" />
      <span class="text-[10px] text-zinc-400 font-medium">Loading waveform...</span>
    </div>

    <!-- Error overlay -->
    <div
      v-else-if="loadError"
      class="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/90 text-xs text-red-400 px-4 text-center"
    >
      {{ loadError }}
    </div>

    <!-- Zoom controls (top-right corner) -->
    <div
      v-if="!isLoading && !loadError && isReady"
      class="absolute top-2 right-2 z-10 flex items-center gap-1 pointer-events-auto"
    >
      <button
        type="button"
        class="w-6 h-6 rounded-md bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 flex items-center justify-center text-xs leading-none backdrop-blur-sm active:scale-95 transition-transform"
        title="Zoom out"
        @click.stop="zoomOut"
      >
        <Icon name="lucide:minus" class="w-3 h-3" />
      </button>
      <button
        type="button"
        class="w-6 h-6 rounded-md bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 flex items-center justify-center text-xs leading-none backdrop-blur-sm active:scale-95 transition-transform"
        title="Fit clip"
        @click.stop="zoomFit"
      >
        <Icon name="lucide:maximize-2" class="w-3 h-3" />
      </button>
      <button
        type="button"
        class="w-6 h-6 rounded-md bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 flex items-center justify-center text-xs leading-none backdrop-blur-sm active:scale-95 transition-transform"
        title="Zoom in"
        @click.stop="zoomIn"
      >
        <Icon name="lucide:plus" class="w-3 h-3" />
      </button>
    </div>

    <!-- Hint -->
    <p
      v-if="!isLoading && !loadError"
      class="absolute bottom-1 left-2 text-[9px] text-zinc-600 pointer-events-none z-10 select-none"
    >
      Click to seek · Drag to pan · Pinch or Ctrl+scroll to zoom
    </p>
  </div>
</template>