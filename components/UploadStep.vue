<script setup>
const props = defineProps({
  uploading: { type: Boolean, default: false },
  uploadError: { type: String, default: '' }
})

const emit = defineEmits(['ready'])

const videoFile = ref(null)
const audioFile = ref(null)
const videoDragOver = ref(false)
const audioDragOver = ref(false)
const isSubmitting = ref(false)

const videoInputEl = ref(null)
const audioInputEl = ref(null)

const canProceed = computed(() => videoFile.value && audioFile.value)

function formatSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function onVideoChange(e) {
  const f = e.target.files?.[0]
  if (f) videoFile.value = f
}

function onAudioChange(e) {
  const f = e.target.files?.[0]
  if (f) audioFile.value = f
}

function isVideoFile(f) {
  if (!f) return false
  if (!f.name) return true
  const ext = f.name.slice(f.name.lastIndexOf('.')).toLowerCase()
  return f.type?.startsWith('video/') || f.type === 'video/quicktime' || f.type === '' || ['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi'].includes(ext)
}

function onVideoDrop(e) {
  videoDragOver.value = false
  const f = e.dataTransfer.files?.[0]
  if (f && isVideoFile(f)) videoFile.value = f
}

function onAudioDrop(e) {
  audioDragOver.value = false
  const f = e.dataTransfer.files?.[0]
  if (f) audioFile.value = f
}

function proceed() {
  if (!canProceed.value || isSubmitting.value || props.uploading) return
  isSubmitting.value = true
  emit('ready', { videoFile: videoFile.value, audioFile: audioFile.value })
}

watch(() => props.uploadError, (err) => {
  if (err) isSubmitting.value = false
})
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6 py-16">
    <div class="w-full max-w-2xl space-y-10">

      <!-- Header -->
      <div class="text-center space-y-3">
        <div class="inline-flex items-center gap-2 bg-white border border-zinc-200/90 text-zinc-800 text-[10px] font-black uppercase tracking-[0.25em] px-4 py-1.5 rounded-full shadow-sm mb-2">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
          AutoReel Studio
        </div>
        <h1 class="text-4xl sm:text-5xl font-black text-zinc-950 tracking-tighter">
          Sync Your <span class="font-serif italic font-normal text-red-600">Studio Audio</span>
        </h1>
        <p class="text-zinc-600 text-sm sm:text-base max-w-md mx-auto leading-relaxed font-medium">
          Drop your camera video and DAW audio. We'll automatically detect the sync point.
        </p>
      </div>

      <!-- Pickers -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">

        <!-- Video picker -->
        <div
          class="relative group rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden bg-white shadow-sm hover:shadow-xl"
          :class="videoDragOver
            ? 'border-red-500 bg-red-50/50'
            : videoFile
              ? 'border-zinc-900 bg-zinc-50'
              : 'border-zinc-300 hover:border-zinc-900'"
          @dragover.prevent="videoDragOver = true"
          @dragleave="videoDragOver = false"
          @drop.prevent="onVideoDrop"
          @click="videoInputEl?.click()"
        >
          <input
            ref="videoInputEl"
            type="file"
            accept="video/*,video/quicktime,video/mp4,video/x-m4v,.mov,.MOV,.mp4,.MP4,.m4v,.M4V,.webm,.WEBM,.mkv,.MKV,.avi,.AVI"
            class="hidden"
            @change="onVideoChange"
          >

          <div class="p-8 text-center space-y-3">
            <div
              class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto transition-all shadow-sm"
              :class="videoFile ? 'bg-zinc-950 text-white' : 'bg-zinc-100 border border-zinc-200 text-zinc-700 group-hover:bg-zinc-950 group-hover:text-white'"
            >
              <Icon
                :name="videoFile ? 'lucide:check-circle' : 'lucide:video'"
                class="w-6 h-6"
                :class="videoFile ? 'text-red-500' : ''"
              />
            </div>

            <div v-if="!videoFile" class="space-y-1">
              <p class="text-sm font-black text-zinc-950">Camera Video</p>
              <p class="text-xs text-zinc-500 font-medium">MP4, MOV, or photos video</p>
            </div>
            <div v-else class="space-y-1">
              <p class="text-xs font-black text-red-600 uppercase tracking-wider">Video ready ✓</p>
              <p class="text-xs text-zinc-900 truncate max-w-full font-bold" :title="videoFile.name">
                {{ videoFile.name }}
              </p>
              <p class="text-[10px] text-zinc-500 font-mono">{{ formatSize(videoFile.size) }}</p>
            </div>
          </div>
        </div>

        <!-- Audio picker -->
        <div
          class="relative group rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden bg-white shadow-sm hover:shadow-xl"
          :class="audioDragOver
            ? 'border-red-500 bg-red-50/50'
            : audioFile
              ? 'border-zinc-900 bg-zinc-50'
              : 'border-zinc-300 hover:border-zinc-900'"
          @dragover.prevent="audioDragOver = true"
          @dragleave="audioDragOver = false"
          @drop.prevent="onAudioDrop"
          @click="audioInputEl?.click()"
        >
          <input
            ref="audioInputEl"
            type="file"
            accept="audio/*,video/*,audio/wav,audio/x-wav,audio/mp3,audio/mpeg,audio/aac,audio/flac,audio/m4a,.wav,.WAV,.mp3,.MP3,.aac,.AAC,.flac,.FLAC,.m4a,.M4A,.mov,.MOV,.mp4,.MP4"
            class="hidden"
            @change="onAudioChange"
          >

          <div class="p-8 text-center space-y-3">
            <div
              class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto transition-all shadow-sm"
              :class="audioFile ? 'bg-zinc-950 text-white' : 'bg-zinc-100 border border-zinc-200 text-zinc-700 group-hover:bg-zinc-950 group-hover:text-white'"
            >
              <Icon
                :name="audioFile ? 'lucide:check-circle' : 'lucide:music'"
                class="w-6 h-6"
                :class="audioFile ? 'text-red-500' : ''"
              />
            </div>

            <div v-if="!audioFile" class="space-y-1">
              <p class="text-sm font-black text-zinc-950">DAW Studio Audio</p>
              <p class="text-xs text-zinc-500 font-medium">WAV, MP3, FLAC, AAC, or audio file</p>
            </div>
            <div v-else class="space-y-1">
              <p class="text-xs font-black text-red-600 uppercase tracking-wider">Audio ready ✓</p>
              <p class="text-xs text-zinc-900 truncate max-w-full font-bold" :title="audioFile.name">
                {{ audioFile.name }}
              </p>
              <p class="text-[10px] text-zinc-500 font-mono">{{ formatSize(audioFile.size) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="text-center space-y-3">
        <button
          type="button"
          class="inline-flex items-center gap-3 font-black py-4 px-10 rounded-full text-xs uppercase tracking-widest transition-all duration-300"
          :class="(canProceed && !uploading && !isSubmitting)
            ? 'bg-zinc-950 hover:bg-red-600 text-white shadow-xl hover:scale-105 active:scale-95 cursor-pointer'
            : 'bg-zinc-200 text-zinc-500 cursor-not-allowed'"
          :disabled="!canProceed || uploading || isSubmitting"
          @click="proceed"
        >
          <Icon
            :name="(uploading || isSubmitting) ? 'lucide:loader-2' : 'lucide:zap'"
            class="w-4 h-4 text-red-500"
            :class="(uploading || isSubmitting) ? 'animate-spin' : ''"
          />
          <span>{{ (uploading || isSubmitting) ? 'Uploading & Preparing Media...' : 'Analyze & Sync' }}</span>
        </button>

        <p v-if="uploading || isSubmitting" class="text-xs text-red-600 font-bold animate-pulse">
          Uploading video & audio files to studio server... Please wait a moment.
        </p>
        <p v-else-if="!canProceed" class="text-xs text-zinc-500 font-medium">
          Select both a video and audio file to continue
        </p>
        <p v-if="uploadError" class="text-xs text-red-600 font-bold">
          {{ uploadError }}
        </p>
      </div>

    </div>
  </div>
</template>
