<script setup>
import { computed } from 'vue'
import { AVWaveform } from 'vue-audio-visual'

const props = defineProps({
  audioFile: Object,
  label: String
})

const audioUrl = computed(() => {
  if (!props.audioFile) return ''
  if (props.audioFile.blobUrl) return props.audioFile.blobUrl
  return process.client && props.audioFile ? URL.createObjectURL(props.audioFile) : ''
})
</script>

<template>
  <div class="bg-gray-800/50 rounded-xl p-6 shadow-lg">
    <div v-if="label" class="text-white font-semibold mb-2">{{ label }}</div>
    <div v-if="audioUrl">
      <AVWaveform
        :src="audioUrl"
        :audio-controls="false"
        type="wform"
        :canv-width="600"
        :canv-height="80"
        line-color="#22d3ee"
        noplayed-line-color="#334155"
        played-line-color="#6ee7b7"
        :line-width="1.5"
        :playtime="false"
        :playtime-slider="false"
      />
    </div>
    <div v-else class="h-12 bg-green-700 rounded flex items-center justify-center text-gray-200">
      No audio loaded
    </div>
  </div>
</template>
