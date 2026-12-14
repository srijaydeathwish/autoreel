<script setup>
const props = defineProps({
  kind: { type: String, required: true }, // 'video' | 'audio'
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})

const emit = defineEmits(['selected'])

const inputRef = ref(null)
const selectedFile = ref(null)
const inspection = ref(null)
const loading = ref(false)
const error = ref('')

const icon = computed(() => (props.kind === 'video' ? 'lucide:video' : 'lucide:music'))

function triggerInput() {
  inputRef.value?.click()
}

function isValidVideo(file) {
  const validTypes = ['video/mp4', 'video/quicktime', 'video/x-matroska', 'video/webm']
  const ext = file.name.split('.').pop()?.toLowerCase()
  return validTypes.includes(file.type) || ['mp4', 'mov', 'mkv', 'webm'].includes(ext)
}

function isValidAudio(file) {
  const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/flac', 'audio/ogg', 'audio/m4a']
  const ext = file.name.split('.').pop()?.toLowerCase()
  return validTypes.includes(file.type) || ['mp3', 'wav', 'flac', 'ogg', 'm4a'].includes(ext)
}

async function handleSelect(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const valid = props.kind === 'video' ? isValidVideo(file) : isValidAudio(file)
  if (!valid) {
    error.value = props.kind === 'video' ? 'Please select MP4 or MOV.' : 'Please select MP3 or WAV.'
    return
  }

  selectedFile.value = file
  error.value = ''
  inspection.value = null
  loading.value = true

  try {
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/inspect', { method: 'POST', body: formData })
    if (!res.ok) throw new Error('Failed to inspect file')
    inspection.value = await res.json()
    emit('selected', file, inspection.value)
  } catch (e) {
    error.value = e.message || 'Inspection failed'
    emit('selected', file, null)
  } finally {
    loading.value = false
  }
}

function formatDuration(seconds) {
  if (!seconds) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatSize(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / 1024 ** i).toFixed(1)} ${units[i]}`
}
</script>

<template>
  <div class="space-y-4">
    <div
      class="group relative border border-dashed border-zinc-800 hover:border-lime-500/50 rounded-2xl p-8 text-center transition-all cursor-pointer bg-zinc-950/30"
      @click="triggerInput"
    >
      <div class="w-14 h-14 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-800 group-hover:border-lime-500/30 text-zinc-400 group-hover:text-lime-400">
        <Icon :name="icon" class="w-6 h-6" />
      </div>
      <h4 class="text-base font-bold text-white group-hover:text-lime-400">{{ title }}</h4>
      <p v-if="subtitle" class="text-xs text-zinc-500 mt-1">{{ subtitle }}</p>
      <input
        ref="inputRef"
        type="file"
        class="hidden"
        :accept="kind === 'video' ? 'video/*,video/quicktime,video/mp4,video/x-m4v,.mov,.mp4,.m4v,.webm,.mkv,.avi' : 'audio/*,audio/wav,audio/x-wav,audio/mp3,audio/mpeg,audio/aac,audio/flac,audio/m4a,.wav,.mp3,.aac,.flac,.m4a'"
        @change="handleSelect"
      >
    </div>

    <div v-if="selectedFile" class="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-2 text-xs">
      <div class="flex items-center justify-between">
        <span class="font-semibold text-zinc-200 truncate max-w-[70%]">{{ selectedFile.name }}</span>
        <span class="text-zinc-500">{{ formatSize(selectedFile.size) }}</span>
      </div>
      <div v-if="loading" class="text-zinc-500 flex items-center gap-1.5">
        <Icon name="lucide:loader-2" class="w-3.5 h-3.5 animate-spin" /> Inspecting...
      </div>
      <div v-else-if="inspection" class="grid grid-cols-2 gap-2 text-zinc-400">
        <span>Duration: {{ formatDuration(inspection.duration) }}</span>
        <span v-if="kind === 'video' && inspection.video">
          {{ inspection.video.width }}×{{ inspection.video.height }}
          <span v-if="inspection.video.orientation === 'portrait'" class="text-zinc-500"> · portrait</span>
        </span>
        <span v-if="kind === 'video'">
          Audio: {{ inspection.hasAudio ? 'yes' : 'missing' }}
        </span>
        <span v-if="kind === 'audio' && inspection.audio">
          {{ inspection.audio.sampleRate }} Hz
        </span>
      </div>
      <p v-if="error" class="text-red-400">{{ error }}</p>
    </div>
  </div>
</template>