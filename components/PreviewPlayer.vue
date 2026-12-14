<script setup>
/**
 * PreviewPlayer — Plyr video (camera audio permanently muted) + synced studio <audio>.
 *
 * Why camera audio leaked before:
 *   Plyr reads volume/muted from localStorage on init and overrides muted:true option.
 *   Fix: storage: false disables Plyr's localStorage entirely.
 *
 * Why studio audio didn't play:
 *   syncStudioAudioPosition() called a.pause() when targetTime<0, then playStudioAudio()
 *   immediately called a.play() — the pause was pointless and the audio played at wrong time.
 *   Fix: playStudioAudio() now computes targetTime first, bails if null, then sets currentTime.
 */
import { ref, watch, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { studioTimeForVideoSec } from '~/composables/useSyncOffset.js'

const props = defineProps({
  videoUrl: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  offset: { type: Number, default: 0 },
  videoTrimStart: { type: Number, default: 0 },
  videoTrimEnd: { type: Number, default: 0 },
  trimStart: { type: Number, default: 0 },
  trimEnd: { type: Number, default: 0 },
  trimmedMode: { type: Boolean, default: false },
  cropMode: { type: String, default: 'fill' },
  showMock: { type: Boolean, default: true },
  showInfoPanel: { type: Boolean, default: true },
})

const emit = defineEmits(['timeupdate', 'play', 'pause', 'duration'])

// ── DOM refs ──────────────────────────────────────────────────────────────────
const videoEl = ref(null)
const audioEl = ref(null)

// ── State ─────────────────────────────────────────────────────────────────────
let player = null
const isPlaying = ref(false)
const currentMs = ref(0)
const isAudioReady = ref(false)
const audioDurationSec = ref(0)
let rafId = null

// ── Computed ──────────────────────────────────────────────────────────────────
const videoTrimStartSec = computed(() => props.trimmedMode ? 0 : props.videoTrimStart / 1000)
const videoTrimEndSec = computed(() => {
  if (props.trimmedMode) return null
  return props.videoTrimEnd > props.videoTrimStart ? props.videoTrimEnd / 1000 : null
})
const trimDurationSec = computed(() => {
  if (props.trimmedMode) return videoEl.value?.duration || null
  if (!videoTrimEndSec.value) return null
  return videoTrimEndSec.value - videoTrimStartSec.value
})

// ── URL management ────────────────────────────────────────────────────────────
// URLs come directly from the server — no blob URL creation needed.
watch(() => props.videoUrl, (url) => {
  if (player && url) {
    stopRaf(); pauseStudio()
    isPlaying.value = false; currentMs.value = 0
    applyVideoSource()
  }
}, { immediate: true })

watch(() => props.audioUrl, () => {
  isAudioReady.value = false
  audioDurationSec.value = 0
  pauseStudio()
}, { immediate: true })

function onAudioLoaded() {
  isAudioReady.value = true
  audioDurationSec.value = audioEl.value?.duration || 0
}

// ── Force video element permanently muted ─────────────────────────────────────
// Plyr reads localStorage ('plyr' key) on init and overrides muted:true.
// We disable storage in Plyr options AND enforce muted via volumechange listener.
function muteVideo() {
  const v = videoEl.value
  if (!v) return
  if (!v.muted) v.muted = true
  if (v.volume !== 0) v.volume = 0
}

// ── Studio audio target time calculation ──────────────────────────────────────
function getTargetAudioSec(videoTimeSec) {
  const dur = audioEl.value?.duration || 0
  const t = studioTimeForVideoSec(videoTimeSec, props.offset, 0)
  if (t < 0) return null
  if (dur > 0 && t >= dur) return null
  return t
}

// ── Studio audio controls ─────────────────────────────────────────────────────
function playStudio(videoTimeSec) {
  const a = audioEl.value
  if (!a || !props.audioUrl) return

  const target = getTargetAudioSec(videoTimeSec)
  if (target === null) {
    // Out of range — don't play studio audio yet; RAF will start it when in range
    if (!a.paused) a.pause()
    return
  }

  a.currentTime = target
  a.muted = false
  a.volume = 1
  a.play().catch(err => console.warn('[PreviewPlayer] studio play():', err.message))
}

function pauseStudio() {
  const a = audioEl.value
  if (a && !a.paused) a.pause()
}

// ── RAF drift correction ──────────────────────────────────────────────────────
function startRaf() {
  stopRaf()
  const tick = () => {
    if (!player || player.paused) return

    muteVideo() // enforce every frame — Plyr might restore volume from state

    const vt = player.currentTime
    currentMs.value = Math.max(0, Math.round(vt * 1000))
    emit('timeupdate', currentMs.value)

    const a = audioEl.value
    if (a && props.audioUrl) {
      const target = getTargetAudioSec(vt)
      if (target === null) {
        if (!a.paused) a.pause()
      } else if (a.paused) {
        // Studio audio should be playing but isn't — start it
        a.currentTime = target
        a.play().catch(() => {})
      } else if (Math.abs(a.currentTime - target) > 0.15) {
        // Drift > 150ms — resync
        a.currentTime = target
      }
    }

    rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
}

function stopRaf() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null }
}

// ── Plyr ──────────────────────────────────────────────────────────────────────
function applyVideoSource() {
  if (player && props.videoUrl) {
    player.source = { type: 'video', sources: [{ src: props.videoUrl, type: 'video/mp4' }] }
  }
}

function initPlyr(PlyrClass) {
  if (player) { player.destroy(); player = null }
  if (!videoEl.value) return

  muteVideo()
  videoEl.value.addEventListener('volumechange', muteVideo)

  player = new PlyrClass(videoEl.value, {
    controls: ['play', 'progress', 'current-time', 'duration'],
    resetOnEnd: false,
    disableContextMenu: true,
    invertTime: false,
    clickToPlay: true,
    muted: true,
    volume: 0,
    storage: { enabled: false }, // ← KEY FIX: prevents Plyr restoring muted:false from localStorage
  })

  player.on('ready', () => muteVideo())

  player.on('loadedmetadata', () => {
    const dur = player.duration
    if (dur && dur > 0) emit('duration', Math.round(dur * 1000))
  })

  player.on('play', () => {
    muteVideo()
    isPlaying.value = true
    emit('play')
    playStudio(player.currentTime)
    startRaf()
  })

  player.on('pause', () => {
    isPlaying.value = false
    emit('pause')
    stopRaf()
    pauseStudio()
  })

  player.on('ended', () => {
    isPlaying.value = false
    stopRaf()
    pauseStudio()
  })

  player.on('seeking', () => pauseStudio())

  player.on('seeked', () => {
    if (player && !player.paused) {
      playStudio(player.currentTime)
    } else if (player) {
      // Update position without playing
      const a = audioEl.value
      const target = getTargetAudioSec(player.currentTime)
      if (a && target !== null) a.currentTime = target
    }
  })
}

// ── Click capture: unlock browser autoplay on first interaction ───────────────
function onContainerPointerDown() {
  // Calling play() synchronously inside a user gesture unlocks autoplay for audioEl
  const a = audioEl.value
  if (a && props.audioUrl && a.paused && !isPlaying.value) {
    a.muted = false
    a.volume = 1
    a.play().then(() => a.pause()).catch(() => {})
  }
  muteVideo()
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
onMounted(async () => {
  await nextTick()
  const { default: PlyrClass } = await import('plyr')
  initPlyr(PlyrClass)
  if (props.videoUrl) applyVideoSource()
})

onBeforeUnmount(() => {
  stopRaf(); pauseStudio()
  videoEl.value?.removeEventListener('volumechange', muteVideo)
  player?.destroy()
})

// ── Imperative seek (called by parent for transport buttons) ─────────────────
function seekTo(ms) {
  if (!player) return
  const sec = Math.max(0, ms / 1000)
  player.currentTime = sec
  // Sync studio audio immediately
  const a = audioEl.value
  if (a) {
    const target = getTargetAudioSec(sec)
    if (target !== null) a.currentTime = target
    else if (!a.paused) a.pause()
  }
}

defineExpose({ isPlaying, seekTo })
</script>

<template>
  <div :class="showInfoPanel || showMock ? 'bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md' : 'relative w-full h-full flex flex-col items-center justify-center'">
    <div v-if="showInfoPanel || showMock" class="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

    <div :class="showInfoPanel ? 'flex flex-col md:flex-row gap-8 items-center w-full' : 'w-full h-full flex flex-col items-center justify-center'">

      <!-- Video Player Container -->
      <div :class="showInfoPanel ? 'w-full md:w-[300px] shrink-0' : 'w-full h-full flex items-center justify-center'">
        <div
          class="relative bg-black overflow-hidden flex flex-col transition-all duration-200"
          :class="showMock
            ? 'rounded-[40px] border-8 border-zinc-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] ring-1 ring-zinc-700/50 aspect-[9/16] max-w-[300px] mx-auto'
            : 'rounded-2xl border border-zinc-800 shadow-2xl w-full h-full max-h-full mx-auto flex items-center justify-center'"
          @pointerdown.capture="onContainerPointerDown"
        >
          <!-- Phone Notch (only if showMock) -->
          <div v-if="showMock" class="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-zinc-800 rounded-b-2xl z-10 pointer-events-none" />

          <!-- Camera video — muted attribute + volumechange guard + storage:false prevents unmuting -->
          <video
            ref="videoEl"
            :src="videoUrl"
            class="w-full h-full"
            :class="(cropMode === 'fit' || !showMock) ? 'object-contain' : 'object-cover'"
            playsinline
            muted
            preload="auto"
          />
        </div>

        <!-- Studio audio element -->
        <audio
          ref="audioEl"
          :src="audioUrl"
          preload="auto"
          class="hidden"
          @loadedmetadata="onAudioLoaded"
        />
      </div>

      <!-- Info panel -->
      <div v-if="showInfoPanel" class="flex-1 space-y-5">
        <div>
          <h3 class="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Studio Monitoring
          </h3>
          <p class="text-sm text-zinc-400">
            Use the player controls to preview. Studio audio follows the detected sync offset.
          </p>
        </div>

        <div class="bg-zinc-950/50 border border-zinc-800/80 rounded-2xl p-4 space-y-2.5 text-sm">
          <div class="flex justify-between items-center">
            <span class="text-zinc-400">Studio delay:</span>
            <span class="font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-900/50 px-2 py-0.5 rounded text-xs">
              {{ offset > 0 ? '+' : '' }}{{ offset }} ms
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-zinc-400">{{ trimmedMode ? 'Trimmed take:' : 'Video region:' }}</span>
            <span class="font-mono text-zinc-300 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-xs">
              <template v-if="trimmedMode">
                {{ trimDurationSec ? `${trimDurationSec.toFixed(1)}s` : 'ready' }}
              </template>
              <template v-else>
                {{ (videoTrimStart / 1000).toFixed(1) }}s → {{ videoTrimEnd ? (videoTrimEnd / 1000).toFixed(1) : 'end' }}s
              </template>
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-zinc-400">Studio audio:</span>
            <span
              class="font-mono text-xs px-2 py-0.5 rounded border"
              :class="isAudioReady
                ? 'text-emerald-400 bg-emerald-950/50 border-emerald-900/50'
                : 'text-zinc-500 bg-zinc-900 border-zinc-800'"
            >
              {{ isAudioReady ? `ready (${audioDurationSec.toFixed(1)}s)` : audioUrl ? 'loading...' : 'no file' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
:root {
  --plyr-color-main: #a3e635;
  --plyr-video-background: transparent;
  --plyr-control-icon-size: 15px;
  --plyr-control-spacing: 8px;
  --plyr-font-size-time: 11px;
  --plyr-range-fill-background: #a3e635;
  --plyr-video-controls-background: linear-gradient(transparent, rgba(0,0,0,0.75));
}

.plyr {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
}

.plyr--video { display: flex; flex-direction: column; }
.plyr video { flex: 1; min-height: 0; }
.plyr video.object-contain { object-fit: contain !important; }
.plyr video.object-cover { object-fit: cover !important; }
.plyr__controls { border-radius: 0 0 16px 16px; }

.plyr .plyr__controls {
  opacity: 1 !important;
  visibility: visible !important;
  transform: translateY(0) !important;
  pointer-events: auto !important;
}
.plyr--hide-controls .plyr__controls {
  opacity: 1 !important;
  visibility: visible !important;
  transform: translateY(0) !important;
}
</style>
