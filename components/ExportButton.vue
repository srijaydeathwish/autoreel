<script setup>
import { ref } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 },
  trimStart: { type: Number, default: 0 },
  trimEnd: { type: Number, default: 0 }
})
const emit = defineEmits(['done'])

const isExporting = ref(false)
const exportedUrl = ref('')
const error = ref('')
const progress = ref(0)

const handleExport = async () => {
  if (!props.videoFile || !props.audioFile) return
  if (typeof window === 'undefined') {
    error.value = 'Export only works in the browser.'
    return
  }
  isExporting.value = true
  exportedUrl.value = ''
  error.value = ''
  progress.value = 0
  try {
    const formData = new FormData()
    formData.append('video', props.videoFile)
    formData.append('audio', props.audioFile)
    formData.append('offset', props.offset)
    formData.append('trimStart', props.trimStart)
    formData.append('trimEnd', props.trimEnd)

    // Use fetch to POST to the server API
    const response = await fetch('/api/export', {
      method: 'POST',
      body: formData
    })
    if (!response.ok) throw new Error(await response.text())
    // Download the file as a blob
    const blob = await response.blob()
    exportedUrl.value = URL.createObjectURL(blob)
    emit('done', exportedUrl.value)
  } catch (e) {
    error.value = e.message || 'Export failed.'
  } finally {
    isExporting.value = false
  }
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
    <div v-if="isExporting" class="mt-2 text-xs text-gray-400">Processing on server...</div>
    <div v-if="error" class="mt-2 text-xs text-red-400">{{ error }}</div>
  </div>
</template> 
