<script setup>
import { ref, shallowRef, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import WaveSurfer from 'wavesurfer.js'
import { setupWaveformPan } from '~/composables/useWaveformPan.js'
import { SYNC_WAVEFORM_PX_PER_SEC, msToWaveformPx } from '~/composables/useSyncOffset.js'
import { loadWaveSurferWithOnsetPeaks } from '~/composables/useWaveformPeaks.js'

const props = defineProps({
  audioUrl: String,
  label: { type: String, default: '' },
  visualOffset: { type: Number, default: 0 },
  playbackDelayMs: { type: Number, default: 0 },
  masterTimeMs: { type: Number, default: 0 },
  masterPlaying: { type: Boolean, default: false },
  soloPlaying: { type: Boolean, default: false },
  masterDurationMs: { type: Number, default: 0 },
  showSyncMarker: { type: Boolean, default: false },
  transientPeaks: { type: Boolean, default: false },
  normalizePeaks: { type: Boolean, default: false },
  waveColor: { type: String, default: '#3f3f46' },
  progressColor: { type: String, default: '#a1a1aa' },
  cursorColor: { type: String, default: '#a3e635' },
  showControls: { type: Boolean, default: true }, // set false to hide built-in play button & hint
})

const emit = defineEmits(['solo-play', 'solo-pause', 'timeupdate', 'pan-scroll', 'duration'])

const shellRef = ref(null)
const containerRef = ref(null)
const wavesurfer = shallowRef(null)
const containerWidth = ref(400)
const isReady = ref(false)

let resizeObserver = null
let teardownPan = null
let lastAppliedMaster = -1

const visualShiftPx = computed(() => msToWaveformPx(props.visualOffset))

function setScrollLeft(camScrollLeft) {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return
  const wrapper = ws.getWrapper()
  const scrollEl = wrapper?.parentElement
  if (scrollEl) {
    scrollEl.scrollLeft = camScrollLeft
  }
}

function applyMasterTime(force = false) {
  const ws = wavesurfer.value
  if (!ws || !isReady.value || props.soloPlaying) return

  const target = trackTimeFromMaster(props.masterTimeMs)
  if (!force && Math.abs(props.masterTimeMs - lastAppliedMaster) < 8) return
  lastAppliedMaster = props.masterTimeMs

  const duration = ws.getDuration() || 0
  const clamped = Math.min(target, duration)
  if (Math.abs(ws.getCurrentTime() - clamped) > 0.03) {
    ws.setTime(clamped)
  }

  const wrapper2 = ws.getWrapper()
  const scrollEl = wrapper2?.parentElement
  if (scrollEl) {
    const playheadX = msToWaveformPx(props.masterTimeMs)
    const viewWidth = scrollEl.clientWidth || shellRef.value?.clientWidth || 400
    scrollEl.scrollLeft = Math.max(0, playheadX - viewWidth / 2)
  }
}

function trackTimeFromMaster(masterMs) {
  return Math.max(0, (masterMs - props.playbackDelayMs) / 1000)
}

function masterFromTrackTime(trackSec) {
  return Math.round(trackSec * 1000 + props.playbackDelayMs)
}

function updateContainerWidth() {
  if (shellRef.value) {
    containerWidth.value = shellRef.value.clientWidth
  }
}

function applyVisualShift() {
  const ws = wavesurfer.value
  if (!ws) return
  const wrapper = ws.getWrapper()
  if (!wrapper) return

  const trackDuration = ws.getDuration() || 0
  const trackWidthPx = Math.ceil(trackDuration * SYNC_WAVEFORM_PX_PER_SEC)

  // Calculate left margin offset
  let shiftPx = 0
  if (props.visualOffset > 0) {
    shiftPx = visualShiftPx.value
  } else if (props.visualOffset < 0 && props.showSyncMarker) {
    // If offset is negative, the camera video starts after the studio audio on the timeline
    shiftPx = msToWaveformPx(-props.visualOffset)
  }

  const masterDurationSec = props.masterDurationMs > 0
    ? props.masterDurationMs / 1000
    : Math.max(trackDuration, (shiftPx / SYNC_WAVEFORM_PX_PER_SEC) + trackDuration)

  const masterWidthPx = Math.ceil(masterDurationSec * SYNC_WAVEFORM_PX_PER_SEC)
  const rightMarginPx = Math.max(0, masterWidthPx - (shiftPx + trackWidthPx))

  wrapper.style.marginLeft = `${shiftPx}px`
  wrapper.style.marginRight = `${rightMarginPx}px`
}



function seekFromClick(e) {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return

  // Compute click position in master-time pixel space.
  // We use the shell container as reference (not the wrapper which has margin-left).
  // shellRef holds the outer overflow:hidden div. Its scrollable child is ws.getWrapper().
  const wrapper = ws.getWrapper()
  const scrollEl = wrapper?.parentElement
  if (!scrollEl || !shellRef.value) return

  const shellRect = shellRef.value.getBoundingClientRect()
  // Pixel from left of shell
  const clickPxInShell = e.clientX - shellRect.left
  // Add scrollLeft to get absolute waveform-space pixel
  const absPx = clickPxInShell + scrollEl.scrollLeft
  // For camera (visualOffset=0): absPx is directly masterTime in px
  // For studio (visualOffset>0): absPx includes marginLeft, so subtract to get studioTime in px,
  //   then convert to masterTime via playbackDelayMs
  // But we can skip the track-specific logic by working in master-time space:
  // masterPx = absPx (since scrollLeft is already synchronized to master-time space)
  // However, for studio, absPx = marginLeft + studioTime*pxPerSec
  //   and masterTime*pxPerSec = marginLeft + studioTime*pxPerSec
  //   so masterPx = absPx in all cases.
  const masterMs = Math.round((absPx / SYNC_WAVEFORM_PX_PER_SEC) * 1000)
  const clampedMs = Math.max(0, masterMs)

  // Seek this track to the corresponding local time
  const trackSec = Math.max(0, (clampedMs - props.playbackDelayMs) / 1000)
  const dur = ws.getDuration() || 0
  if (dur > 0) ws.setTime(Math.min(trackSec, dur))

  emit('timeupdate', clampedMs)
}

function initWaveSurfer() {
  teardownPan?.()
  teardownPan = null

  if (!props.audioUrl || !containerRef.value) return
  if (wavesurfer.value) {
    wavesurfer.value.destroy()
    wavesurfer.value = null
  }
  isReady.value = false

  const ws = WaveSurfer.create({
    container: containerRef.value,
    waveColor: props.waveColor,
    progressColor: props.progressColor,
    cursorColor: props.cursorColor,
    cursorWidth: 2,
    height: 96,
    interact: false,
    dragToSeek: false,
    minPxPerSec: SYNC_WAVEFORM_PX_PER_SEC,
    barWidth: 2,
    barGap: 2,
    barRadius: 4,
    normalize: props.normalizePeaks,
    hideScrollbar: true,
    autoScroll: false,
  })

  wavesurfer.value = ws

  const onReady = () => {
    isReady.value = true
    const dur = ws.getDuration() || 0
    emit('duration', dur)
    applyVisualShift()
    applyMasterTime(true)
    teardownPan = setupWaveformPan(ws, {
      enabled: () => !props.masterPlaying,
      onScroll: (scrollLeft) => {
        // Emit the raw scrollLeft — both tracks share the same coordinate space
        emit('pan-scroll', scrollLeft)
      },
      onClick: (event) => {
        if (props.soloPlaying) {
          ws.isPlaying() ? ws.pause() : ws.play().catch(() => {})
          return
        }
        seekFromClick(event)
      },
    })
  }

  ws.on('ready', onReady)

  if (props.transientPeaks) {
    loadWaveSurferWithOnsetPeaks(ws, props.audioUrl).catch(() => {
      ws.load(props.audioUrl).catch(() => {})
    })
  } else {
    ws.load(props.audioUrl).catch(() => {})
  }

  ws.on('timeupdate', (time) => {
    if (props.soloPlaying) {
      emit('timeupdate', masterFromTrackTime(time))
    }
  })

  ws.on('finish', () => {
    emit('solo-pause')
  })
}

function toggleSolo() {
  const ws = wavesurfer.value
  if (!ws || !isReady.value) return

  if (props.soloPlaying) {
    ws.pause()
    emit('solo-pause')
    return
  }

  // Always restart from the beginning of this track's audio.
  // For the guide (playbackDelayMs=0): start = 0s
  // For the studio (playbackDelayMs=offset): start = max(0, -offset/1000)
  const startSec = Math.max(0, -props.playbackDelayMs / 1000)
  ws.setTime(startSec)

  emit('solo-play')
  ws.play().catch(() => {})
}

function pause() {
  wavesurfer.value?.pause()
}

watch(() => [props.audioUrl, props.transientPeaks, props.normalizePeaks], initWaveSurfer)

// Re-apply shift whenever the visual offset or master duration changes
watch(() => [props.visualOffset, props.masterDurationMs], () => {
  if (isReady.value) applyVisualShift()
})

watch(
  () => [props.masterTimeMs, props.masterPlaying, props.playbackDelayMs],
  () => {
    if (!props.soloPlaying) {
      // Force scroll when paused (jump buttons / seek while paused).
      // During playback applyMasterTime debounces internally.
      applyMasterTime(!props.masterPlaying)
    }
  },
)

watch(
  () => props.soloPlaying,
  (solo) => {
    const ws = wavesurfer.value
    if (!ws || !isReady.value) return
    if (!solo && !props.masterPlaying) {
      ws.pause()
      applyMasterTime(true)
    }
  },
)

watch(
  () => props.masterPlaying,
  (playing) => {
    const ws = wavesurfer.value
    if (!ws || !isReady.value || props.soloPlaying) return
    if (!playing) ws.pause()
  },
)

onMounted(() => {
  updateContainerWidth()
  initWaveSurfer()
  if (typeof ResizeObserver !== 'undefined' && shellRef.value) {
    resizeObserver = new ResizeObserver(updateContainerWidth)
    resizeObserver.observe(shellRef.value)
  }
})

onBeforeUnmount(() => {
  teardownPan?.()
  resizeObserver?.disconnect()
  wavesurfer.value?.destroy()
})

defineExpose({ pause, toggleSolo, setScrollLeft })
</script>

<template>
  <div class="space-y-1.5">
    <div v-if="showControls" class="flex items-center justify-between gap-2">
      <span class="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
        <slot name="label">{{ label }}</slot>
        <span v-if="visualOffset" class="text-zinc-600 font-mono">
          ({{ visualOffset > 0 ? '+' : '' }}{{ visualOffset }} ms)
        </span>
      </span>
      <button
        type="button"
        class="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 disabled:opacity-40"
        :disabled="!isReady"
        @click="toggleSolo"
      >
        <Icon :name="soloPlaying ? 'lucide:pause' : 'lucide:play'" class="w-3 h-3" />
        {{ soloPlaying ? 'Pause' : 'Play' }}
      </button>
    </div>

    <!-- shell: padding-left pushes the waveform right for positive offset,
         so there is NO dark gap — just transparent track space that WaveSurfer
         fills as part of the scrollable area.  A thin silence strip is rendered
         as a CSS left border rather than a colour block. -->
    <div
      ref="shellRef"
      class="relative overflow-hidden bg-zinc-950 h-24"
      :class="showControls ? 'rounded-2xl border border-zinc-800/80' : 'rounded-none'"
    >
      <div
        v-if="showSyncMarker"
        class="absolute top-0 bottom-0 left-0 w-[2px] bg-red-500 z-30 pointer-events-none shadow-[0_0_12px_rgba(239,68,68,0.6)]"
      >
        <div class="absolute -top-0.5 left-0.5 bg-red-500 text-[8px] text-white font-bold px-1 py-0.5 rounded tracking-wider uppercase whitespace-nowrap shadow leading-none">
          Sync
        </div>
      </div>

      <!-- silence strip: shown left of audio when offset > 0 (positive) -->
      <div
        v-if="visualOffset > 0"
        class="absolute top-0 bottom-0 left-0 z-10 pointer-events-none"
        :style="{
          width: `${Math.min(visualShiftPx, containerWidth - 1)}px`,
          background: 'repeating-linear-gradient(90deg, transparent 0px, transparent 6px, rgba(63,63,70,0.25) 6px, rgba(63,63,70,0.25) 7px)',
          borderRight: '1px solid rgba(163,230,53,0.25)',
        }"
      />
      <!-- silence strip: shown right of audio when offset < 0 (negative) -->
      <div
        v-if="visualOffset < 0"
        class="absolute top-0 bottom-0 right-0 z-10 pointer-events-none"
        :style="{
          width: `${Math.min(-visualShiftPx, containerWidth - 1)}px`,
          background: 'repeating-linear-gradient(90deg, transparent 0px, transparent 6px, rgba(63,63,70,0.25) 6px, rgba(63,63,70,0.25) 7px)',
          borderLeft: '1px solid rgba(163,230,53,0.25)',
        }"
      />

      <!-- WaveSurfer mounts here. The visual offset is applied as margin-left
           on WaveSurfer's internal canvas wrapper via applyVisualShift() after init. -->
      <div ref="containerRef" class="h-full w-full cursor-grab" />
    </div>

    <p v-if="showControls" class="text-[10px] text-zinc-600">Click to seek · Drag to pan · Snaps at edges</p>
  </div>
</template>