<script setup>
/**
 * VideoSyncPlayer — thin wrapper, just displays the video.
 * Play/pause is controlled entirely by PreviewPlayer.
 * This component only handles scrubbing and exposes the video element.
 */
import { ref, computed, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  src: { type: String, default: '' },
  durationSec: { type: Number, default: 0 },
  currentMs: { type: Number, default: 0 },
  cropMode: { type: String, default: 'fill' },
})

const emit = defineEmits(['timeupdate', 'seek'])

const videoRef = ref(null)
const isDragging = ref(false)

const displayDurationSec = computed(() =>
  props.durationSec > 0 ? props.durationSec : (videoRef.value?.duration || 0)
)

const progress = computed(() => {
  if (!displayDurationSec.value) return 0
  return Math.max(0, Math.min(1, props.currentMs / (displayDurationSec.value * 1000)))
})

function formatMs(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function onScrubInput(e) {
  isDragging.value = true
  const sec = Number(e.target.value) * displayDurationSec.value
  if (videoRef.value) videoRef.value.currentTime = sec
  const ms = Math.round(sec * 1000)
  emit('seek', ms)
  emit('timeupdate', ms)
}

function onScrubChange() { isDragging.value = false }

watch(() => props.currentMs, (ms) => {
  const video = videoRef.value
  if (!video || isDragging.value) return
  const t = ms / 1000
  if (Math.abs(video.currentTime - t) > 0.15) video.currentTime = t
})

onBeforeUnmount(() => videoRef.value?.pause())

defineExpose({ videoRef })
</script>

<template>
  <div class="space-y-2">
    <!-- Phone frame -->
    <div class="relative bg-black rounded-[40px] border-8 border-zinc-800
                shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] ring-1 ring-zinc-700/50
                aspect-[9/16] max-w-[280px] mx-auto overflow-hidden">
      <!-- Notch -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-zinc-800 rounded-b-2xl z-10" />

      <video
        ref="videoRef"
        :src="src"
        class="w-full h-full pointer-events-none select-none"
        :class="cropMode === 'fit' ? 'object-contain' : 'object-cover'"
        playsinline
        muted
        preload="auto"
      />

      <!-- Scrubber overlay at bottom -->
      <div v-if="src" class="absolute bottom-0 inset-x-0 px-3 pb-3 pt-6 z-20
                              bg-gradient-to-t from-black/80 via-black/40 to-transparent
                              pointer-events-none">
        <div class="flex justify-between text-[10px] font-mono text-white/60 mb-1">
          <span>{{ formatMs(currentMs) }}</span>
          <span>{{ formatMs(displayDurationSec * 1000) }}</span>
        </div>
        <input
          type="range" min="0" max="1" step="0.001"
          class="w-full h-1 accent-lime-400 pointer-events-auto"
          :value="progress"
          @input="onScrubInput"
          @change="onScrubChange"
        />
      </div>
    </div>
  </div>
</template>