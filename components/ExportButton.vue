<script setup>
import { ref } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 }
})
const emit = defineEmits(['done'])

const isExporting = ref(false)
const exportedUrl = ref('')

const handleExport = async () => {
  if (!props.videoFile || !props.audioFile) return
  isExporting.value = true
  exportedUrl.value = ''
  // Simulate FFmpeg processing delay
  setTimeout(() => {
    isExporting.value = false
    // For now, just emit a dummy URL
    exportedUrl.value = URL.createObjectURL(props.videoFile)
    emit('done', exportedUrl.value)
  }, 2000)
}
</script>

<template>
  <div class="flex flex-col items-center">
    <button
      class="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-semibold py-4 px-10 rounded-full transition-all shadow-lg"
      :disabled="!videoFile || !audioFile || isExporting"
      @click="handleExport"
    >
      <span v-if="isExporting">Exporting...</span>
      <span v-else>Export & Download</span>
    </button>
    <a
      v-if="exportedUrl && !isExporting"
      :href="exportedUrl"
      download="synced-video.mp4"
      class="mt-4 text-green-300 underline"
    >
      Download Exported Video
    </a>
    <div v-if="isExporting" class="mt-2 text-xs text-gray-400">(Simulating FFmpeg.wasm processing...)</div>
  </div>
</template> 
