<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import TrimWaveformPlayer from './TrimWaveformPlayer.vue'

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  previewMode: { type: String, default: 'audio' }, // 'audio' | 'video'
  audioUrl: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  durationMs: { type: Number, default: 0 },
  regionStartMs: { type: Number, default: 0 },
  regionEndMs: { type: Number, default: 0 },
  accentClass: { type: String, default: 'text-lime-400' },
  minRegionMs: { type: Number, default: 3000 },
})

const emit = defineEmits(['update:regionStartMs', 'update:regionEndMs'])

const mediaRef = ref(null)
const waveformPlayerRef = ref(null)
const isPlaying = ref(false)
const waveformLoading = ref(false)
const waveformReady = ref(false)
const playheadMs = ref(0)

const playbackReady = computed(() => {
  if (props.audioUrl) return waveformReady.value && !waveformLoading.value
  return Boolean(props.videoUrl)
})

const effectiveDuration = computed(() => Math.max(props.durationMs, props.regionEndMs, 1))
const regionEnd = computed(() => props.regionEndMs || effectiveDuration.value)
const regionLengthMs = computed(() => Math.max(0, regionEnd.value - props.regionStartMs))

function formatMs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  const ds = Math.floor((ms % 1000) / 100)
  return `${m}:${s.toString().padStart(2, '0')}.${ds}`
}

function markIn() {
  const next = Math.max(0, Math.min(playheadMs.value, regionEnd.value - props.minRegionMs))
  emit('update:regionStartMs', next)
}

function markOut() {
  const end = Math.min(
    effectiveDuration.value,
    Math.max(playheadMs.value, props.regionStartMs + props.minRegionMs),
  )
  emit('update:regionEndMs', end)
}

function setPreset(startMs, endMs) {
  emit('update:regionStartMs', startMs)
  emit('update:regionEndMs', endMs)
}

function onWaveformTimeupdate(ms) {
  playheadMs.value = ms
}

function onWaveformPlaying(playing) {
  isPlaying.value = playing
}

function onWaveformLoading(loading) {
  waveformLoading.value = loading
  if (loading) waveformReady.value = false
}

function onWaveformReady() {
  waveformReady.value = true
  waveformLoading.value = false
}

function pause() {
  waveformPlayerRef.value?.pause()
}

function play() {
  waveformPlayerRef.value?.play()
}

function togglePlay() {
  waveformPlayerRef.value?.togglePlay()
}

function previewSelection() {
  waveformPlayerRef.value?.playSelection()
}

function zoomIn() { waveformPlayerRef.value?.zoomIn() }
function zoomOut() { waveformPlayerRef.value?.zoomOut() }
function zoomFit() { waveformPlayerRef.value?.zoomFit() }

// Fallback playback when no waveform (audio-only before extract completes)
const mediaRefPlaying = ref(false)
let boundaryTimer = null

function clearBoundaryTimer() {
  if (boundaryTimer) {
    clearInterval(boundaryTimer)
    boundaryTimer = null
  }
}

function fallbackPause() {
  clearBoundaryTimer()
  const el = mediaRef.value
  if (el && !el.paused) el.pause()
  mediaRefPlaying.value = false
  isPlaying.value = false
}

function fallbackPlaySelection() {
  const el = mediaRef.value
  if (!el) return

  const startSec = props.regionStartMs / 1000
  const endSec = regionEnd.value / 1000
  el.currentTime = startSec
  el.play().catch(() => {})
  mediaRefPlaying.value = true
  isPlaying.value = true

  clearBoundaryTimer()
  boundaryTimer = setInterval(() => {
    if (!el || el.paused) {
      fallbackPause()
      return
    }
    if (el.currentTime >= endSec) {
      el.pause()
      el.currentTime = startSec
      fallbackPause()
    }
  }, 50)
}

function handleTogglePlay() {
  if (props.audioUrl) togglePlay()
  else if (mediaRefPlaying.value) fallbackPause()
  else fallbackPlaySelection()
}

function handlePreviewSelection() {
  if (props.audioUrl) previewSelection()
  else fallbackPlaySelection()
}

onBeforeUnmount(() => {
  pause()
  fallbackPause()
})
</script>

<template>
  <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-5">
    <div>
      <h3 class="text-lg font-bold text-white">{{ label }}</h3>
      <p v-if="hint" class="text-xs text-zinc-400 mt-1">{{ hint }}</p>
    </div>

    <!-- Video preview (video trim step) -->
    <div v-if="previewMode === 'video' && videoUrl" class="rounded-2xl overflow-hidden bg-black border border-zinc-800">
      <video
        ref="mediaRef"
        :src="videoUrl"
        class="w-full max-h-64 object-contain bg-black"
        playsinline
        muted
        preload="auto"
      />
    </div>

    <!-- Interactive waveform with playhead + trim region -->
    <TrimWaveformPlayer
      v-if="audioUrl"
      ref="waveformPlayerRef"
      :audio-url="audioUrl"
      :region-start-ms="regionStartMs"
      :region-end-ms="regionEnd"
      :duration-ms="durationMs"
      :min-region-ms="minRegionMs"
      :sync-video-el="previewMode === 'video' ? mediaRef : null"
      @update:region-start-ms="emit('update:regionStartMs', $event)"
      @update:region-end-ms="emit('update:regionEndMs', $event)"
      @timeupdate="onWaveformTimeupdate"
      @playing="onWaveformPlaying"
      @loading="onWaveformLoading"
      @ready="onWaveformReady"
    />
    <div v-else-if="previewMode === 'audio'" class="h-24 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs text-zinc-500">
      Waiting for audio waveform...
    </div>

    <!-- Playback controls -->
    <div class="flex flex-wrap items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
      <button
        type="button"
        class="flex items-center gap-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs disabled:opacity-40"
        :disabled="!playbackReady"
        @click="handleTogglePlay"
      >
        <Icon :name="isPlaying ? 'lucide:pause' : 'lucide:play'" class="w-4 h-4" />
        {{ waveformLoading ? 'Loading...' : isPlaying ? 'Pause' : 'Play from playhead' }}
      </button>
      <button
        type="button"
        class="text-xs text-zinc-400 hover:text-white px-3 py-2 rounded-xl border border-zinc-700"
        :disabled="!playbackReady"
        @click="handlePreviewSelection"
      >
        Play selection only
      </button>
      <div class="text-xs text-zinc-500 ml-auto font-mono">
        Playhead: {{ formatMs(playheadMs) }}
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <button
        type="button"
        class="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40"
        :disabled="!playbackReady"
        @click="markIn"
      >
        <Icon name="lucide:flag" class="w-3.5 h-3.5" />
        Mark In
        <span class="font-mono text-zinc-400">{{ formatMs(regionStartMs) }}</span>
      </button>
      <button
        type="button"
        class="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl border border-lime-900/60 bg-lime-950/40 hover:bg-lime-950/60 text-lime-300 disabled:opacity-40"
        :disabled="!playbackReady"
        @click="markOut"
      >
        <Icon name="lucide:flag-triangle-right" class="w-3.5 h-3.5" />
        Mark Out
        <span class="font-mono text-lime-400/80">{{ formatMs(regionEnd) }}</span>
      </button>
      <p class="text-[10px] text-zinc-500">Click waveform to place playhead · Use buttons below to play/pause.</p>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800">
      <div class="text-xs text-zinc-400">
        Selected:
        <span class="font-mono text-zinc-200">{{ formatMs(regionStartMs) }}</span>
        →
        <span class="font-mono text-zinc-200">{{ formatMs(regionEnd) }}</span>
        <span class="text-zinc-500">({{ (regionLengthMs / 1000).toFixed(1) }}s)</span>
      </div>
      <button
        type="button"
        class="text-[10px] uppercase tracking-wider font-bold text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg border border-zinc-700"
        @click="setPreset(0, effectiveDuration)"
      >
        Use Full Clip
      </button>
    </div>
  </div>
</template>