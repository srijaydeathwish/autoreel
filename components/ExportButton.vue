<script setup>
import { ref } from 'vue'
import { generateExportFilename } from '~/utils/exportNaming.js'

const props = defineProps({
  sessionId:      { type: String, required: true },
  offset:         { type: Number, default: 0 },
  videoTrimStart: { type: Number, default: 0 },
  videoTrimEnd:   { type: Number, default: 0 },
  cropMode:       { type: String, default: 'fit' },
  stylePreset:    { type: String, default: 'original' },
})
const emit = defineEmits(['done'])

const isExporting = ref(false)
const exportedUrl = ref('')
const downloadFilename = ref('')
const error       = ref('')

const handleExport = async () => {
  if (!props.sessionId) return
  isExporting.value = true
  exportedUrl.value = ''
  error.value = ''

  try {
    const response = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId:      props.sessionId,
        offset:         props.offset,
        videoTrimStart: props.videoTrimStart,
        videoTrimEnd:   props.videoTrimEnd,
        cropMode:       props.cropMode,
        stylePreset:    props.stylePreset,
      }),
    })

    if (!response.ok) throw new Error(await response.text())

    const serverFilename = response.headers.get('X-Export-Filename')
    downloadFilename.value = serverFilename || generateExportFilename('mp4')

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
  <div class="flex flex-col items-center p-6 bg-white border border-zinc-200/80 rounded-3xl relative overflow-hidden shadow-sm font-sans">
    <!-- Action Trigger -->
    <button
      class="relative group bg-zinc-950 hover:bg-red-600 text-white font-black py-4 px-12 rounded-full transition-all duration-300 shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-xs uppercase tracking-widest"
      :disabled="!sessionId || isExporting"
      @click="handleExport"
    >
      <div class="flex items-center gap-2.5">
        <Icon v-if="isExporting" name="lucide:loader-2" class="w-4 h-4 animate-spin text-red-500" />
        <Icon v-else name="lucide:sparkles" class="w-4 h-4 text-red-400" />
        <span>
          {{ isExporting ? 'Encoding Sync Output...' : 'Export Synced Reel' }}
        </span>
      </div>
    </button>

    <!-- Download link -->
    <div v-if="exportedUrl && !isExporting" class="mt-5 w-full text-center">
      <a
        :href="exportedUrl"
        :download="downloadFilename"
        class="inline-flex items-center gap-2 text-xs font-black text-red-600 bg-red-50 border border-red-200 px-6 py-3 rounded-full hover:bg-red-100 transition-all shadow-sm uppercase tracking-wider"
      >
        <Icon name="lucide:download" class="w-4 h-4" />
        Download Finished MP4
      </a>
    </div>

    <!-- Status Messages -->
    <div v-if="isExporting" class="mt-4 flex flex-col items-center gap-1">
      <div class="text-[10px] text-zinc-600 font-bold tracking-wider uppercase animate-pulse">Processing on server</div>
      <div class="text-[11px] text-zinc-500 max-w-xs text-center leading-normal font-medium">
        Combining video/audio channels and rendering output. Do not refresh this page.
      </div>
    </div>

    <div v-if="error" class="mt-4 bg-red-50 border border-red-200 p-3 rounded-2xl text-red-700 text-xs font-bold max-w-sm flex gap-2">
      <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0 text-red-600" />
      <span>{{ error }}</span>
    </div>
  </div>
</template>
