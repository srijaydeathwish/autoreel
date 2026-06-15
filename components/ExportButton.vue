<script setup>
import { ref } from 'vue'

const props = defineProps({
  videoFile: File,
  audioFile: File,
  offset: { type: Number, default: 0 },
  trimStart: { type: Number, default: 0 },
  trimEnd: { type: Number, default: 0 },
  cropMode: { type: String, default: 'fit' },
  stylePreset: { type: String, default: 'original' }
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
    formData.append('cropMode', props.cropMode)
    formData.append('stylePreset', props.stylePreset)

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
  <div class="flex flex-col items-center p-6 bg-zinc-900 border border-zinc-800 rounded-3xl relative overflow-hidden backdrop-blur-md">
    <!-- Action Trigger -->
    <button
      class="relative group bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold py-4 px-12 rounded-full transition-all shadow-[0_0_30px_rgba(163,230,53,0.15)] hover:shadow-[0_0_30px_rgba(163,230,53,0.35)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
      :disabled="!videoFile || !audioFile || isExporting"
      @click="handleExport"
    >
      <div class="flex items-center gap-2.5">
        <Icon v-if="isExporting" name="lucide:loader-2" class="w-5 h-5 animate-spin" />
        <Icon v-else name="lucide:sparkles" class="w-5 h-5" />
        <span class="text-sm tracking-wider uppercase font-semibold">
          {{ isExporting ? 'Encoding Sync Output...' : 'Export Synced Reel' }}
        </span>
      </div>
    </button>

    <!-- Download link -->
    <div v-if="exportedUrl && !isExporting" class="mt-5 w-full text-center">
      <a
        :href="exportedUrl"
        download="synced-video.mp4"
        class="inline-flex items-center gap-2 text-xs font-bold text-lime-400 bg-lime-950/40 border border-lime-900/60 px-4 py-2.5 rounded-xl hover:bg-lime-950/60 transition-all"
      >
        <Icon name="lucide:download" class="w-4 h-4" />
        Download Finished MP4
      </a>
    </div>

    <!-- Status Messages -->
    <div v-if="isExporting" class="mt-4 flex flex-col items-center gap-1">
      <div class="text-[10px] text-zinc-400 font-medium tracking-wider uppercase animate-pulse">Processing on server</div>
      <div class="text-[9px] text-zinc-500 max-w-xs text-center leading-normal">
        Combining video/audio channels and applying style presets. Do not refresh this page.
      </div>
    </div>
    
    <div v-if="error" class="mt-4 bg-red-950/20 border border-red-900/40 p-3 rounded-xl text-red-400 text-xs font-medium max-w-sm flex gap-2">
      <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0 text-red-500" />
      <span>{{ error }}</span>
    </div>
  </div>
</template>
 
