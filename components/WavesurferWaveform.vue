<template>
  <div class="relative w-full overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-800/80 h-24">
    <!-- Drag overlay -->
    <div
      ref="waveform"
      class="w-full h-full cursor-grab active:cursor-grabbing transition-transform duration-75"
      @mousedown="onDragStart"
      @touchstart="onDragStart"
      :style="{ transform: `translateX(${offset * pxPerMs}px)` }"
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import WaveSurfer from 'wavesurfer.js'

const props = defineProps({
  audioUrl: String,
  offset: { type: Number, default: 0 },
  waveColor: { type: String, default: '#3f3f46' }, // zinc-700
  progressColor: { type: String, default: '#a3e635' } // lime-400
})
const emit = defineEmits(['update:offset'])

const waveform = ref(null)
const wavesurfer = ref(null)
const dragStartX = ref(0)
const dragStartOffset = ref(0)
const dragging = ref(false)

const pxPerMs = 0.1 // 100px per second = 0.1px per millisecond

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
    minPxPerSec: 100, // force exactly same zoom scale for sync matching
    barWidth: 2,
    barGap: 2,
    barRadius: 4,
    normalize: true,
    hideScrollbar: true,
  })
  wavesurfer.value.load(props.audioUrl)
}

onMounted(() => {
  initWavesurfer()
})

watch(() => props.audioUrl, () => {
  initWavesurfer()
})

onBeforeUnmount(() => {
  if (wavesurfer.value) wavesurfer.value.destroy()
})

const onDragStart = (e) => {
  dragging.value = true
  dragStartX.value = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX
  dragStartOffset.value = props.offset
  document.body.style.cursor = 'grabbing'
}

const onDragMove = (e) => {
  if (!dragging.value) return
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


<!-- Usage:
<WavesurferWaveform :audio-url="audioUrl" :offset="offset" @update:offset="setOffset" />
--> 
