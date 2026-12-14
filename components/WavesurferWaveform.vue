<template>
  <div class="relative w-full overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-800/80 h-24">
    <!-- Fade mask: misaligned audio vanishes toward the sync anchor (left edge) -->
    <div
      v-if="draggable && offset > 0"
      class="absolute top-0 bottom-0 z-10 pointer-events-none bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-transparent"
      :style="{
        left: 0,
        width: `${Math.min(syncAnchorPx + offset * pxPerMs, containerWidth)}px`,
      }"
    />
    <div
      v-if="draggable && offset < 0"
      class="absolute top-0 bottom-0 z-10 pointer-events-none bg-gradient-to-l from-zinc-950 via-zinc-950/85 to-transparent"
      :style="{
        right: 0,
        width: `${Math.min(-offset * pxPerMs, containerWidth)}px`,
      }"
    />

    <div
      ref="waveform"
      class="w-full h-full transition-transform duration-75"
      :class="draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'"
      :style="{ transform: `translateX(${syncAnchorPx + offset * pxPerMs}px)` }"
      @mousedown="onDragStart"
      @touchstart="onDragStart"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import WaveSurfer from 'wavesurfer.js'

const props = defineProps({
  audioUrl: String,
  offset: { type: Number, default: 0 },
  draggable: { type: Boolean, default: true },
  syncAnchorPx: { type: Number, default: 16 },
  waveColor: { type: String, default: '#3f3f46' },
  progressColor: { type: String, default: '#a3e635' },
})

const emit = defineEmits(['update:offset'])

const waveform = ref(null)
const wavesurfer = ref(null)
const containerWidth = ref(400)
const dragStartX = ref(0)
const dragStartOffset = ref(0)
const dragging = ref(false)

const pxPerMs = 0.1
let resizeObserver = null

function updateContainerWidth() {
  if (waveform.value?.parentElement) {
    containerWidth.value = waveform.value.parentElement.clientWidth
  }
}

const initWavesurfer = () => {
  if (!props.audioUrl || !waveform.value) return
  if (wavesurfer.value) wavesurfer.value.destroy()

  wavesurfer.value = WaveSurfer.create({
    container: waveform.value,
    waveColor: props.waveColor,
    progressColor: props.progressColor,
    cursorColor: 'transparent',
    height: 96,
    interact: false,
    minPxPerSec: 100,
    barWidth: 2,
    barGap: 2,
    barRadius: 4,
    normalize: true,
    hideScrollbar: true,
  })

  wavesurfer.value.on('error', (err) => {
    console.warn('Waveform decode failed:', err)
  })

  wavesurfer.value.load(props.audioUrl).catch((err) => {
    console.warn('Waveform load failed:', err)
  })
}

onMounted(() => {
  updateContainerWidth()
  initWavesurfer()
  if (typeof ResizeObserver !== 'undefined' && waveform.value?.parentElement) {
    resizeObserver = new ResizeObserver(updateContainerWidth)
    resizeObserver.observe(waveform.value.parentElement)
  }
})

watch(() => props.audioUrl, () => {
  initWavesurfer()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  if (wavesurfer.value) wavesurfer.value.destroy()
})

const onDragStart = (e) => {
  if (!props.draggable) return
  dragging.value = true
  dragStartX.value = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX
  dragStartOffset.value = props.offset
  document.body.style.cursor = 'grabbing'
}

const onDragMove = (e) => {
  if (!dragging.value || !props.draggable) return
  const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX
  const dx = clientX - dragStartX.value
  const newOffset = dragStartOffset.value + dx / pxPerMs
  emit('update:offset', Math.round(newOffset))
}

const onDragEnd = () => {
  dragging.value = false
  document.body.style.cursor = ''
}

if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', onDragMove)
  window.addEventListener('touchmove', onDragMove)
  window.addEventListener('mouseup', onDragEnd)
  window.addEventListener('touchend', onDragEnd)
}
</script>