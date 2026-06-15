<template>
  <div class="relative w-full" style="max-width: 700px;">
    <div
      ref="waveform"
      class="w-full h-24 bg-gray-900 rounded cursor-grab"
      @mousedown="onDragStart"
      @touchstart="onDragStart"
      :style="{ transform: `translateX(${offset * pxPerMs}px)` }"
    ></div>
    <div class="absolute top-0 left-0 w-full flex justify-center pointer-events-none">
      <span class="text-cyan-300 bg-gray-900/80 px-2 py-1 rounded mt-2 text-xs font-mono">Offset: {{ offset }} ms</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import WaveSurfer from 'wavesurfer.js'

const props = defineProps({
  audioUrl: String,
  offset: { type: Number, default: 0 }
})
const emit = defineEmits(['update:offset'])

const waveform = ref(null)
const wavesurfer = ref(null)
const dragStartX = ref(0)
const dragStartOffset = ref(0)
const dragging = ref(false)

const pxPerMs = 0.1 // 1ms = 0.1px (calibrate as needed)

onMounted(() => {
  if (!props.audioUrl) return
  wavesurfer.value = WaveSurfer.create({
    container: waveform.value,
    waveColor: '#334155',
    progressColor: '#22d3ee',
    cursorColor: 'transparent',
    height: 80,
    interact: false,
    responsive: true,
    barWidth: 2,
    barGap: 1,
    barRadius: 2,
    normalize: true,
    hideScrollbar: true,
  })
  wavesurfer.value.load(props.audioUrl)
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
  const newOffset = dragStartOffset.value + dx * pxPerMs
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

<style scoped>
.wavesurfer-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 8px;
  background: #22d3ee;
  border-radius: 4px;
  cursor: ew-resize;
}
</style>

<!-- Usage:
<WavesurferWaveform :audio-url="audioUrl" :offset="offset" @update:offset="setOffset" />
--> 
