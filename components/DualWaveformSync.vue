<script setup>
import { ref, computed } from 'vue'
import WavesurferWaveform from './WavesurferWaveform.vue'

const props = defineProps({
  videoAudioUrl: String,
  studioAudioFile: Object,
  offset: { type: Number, default: 0 },
  trimStart: { type: Number, default: 0 },
  trimEnd: { type: Number, default: 0 },
})
const emit = defineEmits(['update:offset', 'update:trim'])

const studioAudioUrl = computed(() => {
  if (!props.studioAudioFile) return ''
  return props.studioAudioFile.blobUrl || (typeof window !== 'undefined' ? URL.createObjectURL(props.studioAudioFile) : '')
})

const studioOffset = ref(props.offset)
const videoOffset = ref(0)

const handleStudioOffset = (val) => {
  studioOffset.value = val
  emit('update:offset', val)
}
const handleVideoOffset = (val) => {
  videoOffset.value = val
  // Optionally, you could emit a different event if you want to support dual offsets
}
</script>

<template>
  <div class="space-y-4">
    <div class="text-white font-semibold mb-1">Manual Sync: Drag either waveform to align</div>
    <div class="flex flex-col gap-4">
      <div>
        <div class="text-xs text-cyan-300 mb-1">Studio Audio</div>
        <WavesurferWaveform
          :audio-url="studioAudioUrl"
          :offset="studioOffset"
          @update:offset="handleStudioOffset"
        />
      </div>
      <div>
        <div class="text-xs text-yellow-300 mb-1">Video Audio</div>
        <WavesurferWaveform
          :audio-url="videoAudioUrl"
          :offset="videoOffset"
          @update:offset="handleVideoOffset"
        />
      </div>
    </div>
    <div class="text-cyan-300 text-sm">Offset: <span class="font-mono">{{ studioOffset }} ms</span></div>
  </div>
</template> 
