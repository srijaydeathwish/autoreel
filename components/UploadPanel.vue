<script setup>
import { ref } from 'vue'

const emit = defineEmits(['video-selected', 'audio-selected'])
const videoInput = ref(null)
const audioInput = ref(null)
const videoFile = ref(null)
const audioFile = ref(null)

const videoInspection = ref(null)
const audioInspection = ref(null)
const videoLoading = ref(false)
const audioLoading = ref(false)
const videoError = ref('')
const audioError = ref('')

const triggerVideoInput = () => videoInput.value?.click()
const triggerAudioInput = () => audioInput.value?.click()

const handleVideoSelect = async (event) => {
  const file = event.target.files[0]
  if (file && isValidVideo(file)) {
    videoFile.value = file
    emit('video-selected', file)
    
    // Inspect on server
    videoLoading.value = true
    videoError.value = ''
    videoInspection.value = null
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/inspect', {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Failed to run diagnostics')
      videoInspection.value = await res.json()
    } catch (e) {
      videoError.value = e.message || 'Inspection failed'
    } finally {
      videoLoading.value = false
    }
  }
}

const handleAudioSelect = async (event) => {
  const file = event.target.files[0]
  if (file && isValidAudio(file)) {
    audioFile.value = file
    emit('audio-selected', file)
    
    // Inspect on server
    audioLoading.value = true
    audioError.value = ''
    audioInspection.value = null
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/inspect', {
        method: 'POST',
        body: formData
      })
      if (!res.ok) throw new Error('Failed to run diagnostics')
      audioInspection.value = await res.json()
    } catch (e) {
      audioError.value = e.message || 'Inspection failed'
    } finally {
      audioLoading.value = false
    }
  }
}

const isValidVideo = (file) => {
  const validTypes = ['video/mp4', 'video/quicktime', 'video/x-matroska', 'video/webm']
  const maxSize = 500 * 1024 * 1024 // 500MB
  // Accept standard extensions as fallback since file.type can be empty on some platforms
  const ext = file.name.split('.').pop().toLowerCase()
  const validExts = ['mp4', 'mov', 'mkv', 'webm']
  if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
    alert('Please select a valid video file (MP4 or MOV)')
    return false
  }
  if (file.size > maxSize) {
    alert('Video file size must be less than 500MB')
    return false
  }
  return true
}

const isValidAudio = (file) => {
  const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/flac', 'audio/ogg', 'audio/m4a', 'audio/x-m4a']
  const maxSize = 100 * 1024 * 1024 // 100MB
  const ext = file.name.split('.').pop().toLowerCase()
  const validExts = ['mp3', 'wav', 'flac', 'ogg', 'm4a']
  if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
    alert('Please select a valid audio file (MP3, WAV, or FLAC)')
    return false
  }
  if (file.size > maxSize) {
    alert('Audio file size must be less than 100MB')
    return false
  }
  return true
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDuration = (seconds) => {
  if (!seconds) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Grid Uploaders -->
    <div class="grid md:grid-cols-2 gap-6">
      <!-- Video Upload Panel -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-zinc-300">Performance Video</label>
        <div
          class="group relative border border-dashed border-zinc-800 hover:border-lime-500/50 rounded-2xl p-6 text-center transition-all cursor-pointer bg-zinc-950/30 overflow-hidden"
          @click="triggerVideoInput"
        >
          <!-- Hover light -->
          <div class="absolute inset-0 bg-lime-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

          <div class="relative z-10">
            <div class="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-3 border border-zinc-800 group-hover:border-lime-500/30 group-hover:text-lime-400 text-zinc-400 transition-all">
              <Icon name="lucide:video" class="w-5 h-5" />
            </div>
            <h4 class="text-sm font-bold text-white group-hover:text-lime-400 transition-colors">
              {{ videoFile ? 'Change Performance Video' : 'Upload Performance Video' }}
            </h4>
            <p class="text-xs text-zinc-500 mt-1">MP4 or MOV, up to 500MB</p>
          </div>
          <input ref="videoInput" type="file" accept="video/*,video/quicktime,video/mp4,video/x-m4v,.mov,.mp4,.m4v,.webm,.mkv,.avi" class="hidden" @change="handleVideoSelect">
        </div>

        <!-- Video Selection Status -->
        <div v-if="videoFile" class="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800 text-zinc-400">
                <Icon name="lucide:video" class="w-4 h-4" />
              </div>
              <div class="max-w-[150px] sm:max-w-xs truncate">
                <p class="text-xs font-semibold text-zinc-200 truncate">{{ videoFile.name }}</p>
                <p class="text-[10px] text-zinc-500">{{ formatFileSize(videoFile.size) }}</p>
              </div>
            </div>
            <div v-if="videoLoading" class="flex items-center gap-1.5 text-[10px] text-zinc-500 font-medium">
              <Icon name="lucide:loader-2" class="w-3.5 h-3.5 animate-spin text-lime-400" />
              Analyzing...
            </div>
            <div v-else-if="videoInspection" class="text-xs font-bold text-lime-400 flex items-center gap-1">
              <Icon name="lucide:check-circle-2" class="w-4 h-4" /> Ready
            </div>
          </div>

          <!-- Video Diagnostics Info -->
          <div v-if="videoInspection" class="border-t border-zinc-900 pt-3 space-y-2 text-[10px] font-medium text-zinc-400">
            <div class="grid grid-cols-2 gap-2">
              <div><span class="text-zinc-500">Format:</span> {{ videoInspection.format }}</div>
              <div><span class="text-zinc-500">Duration:</span> {{ formatDuration(videoInspection.duration) }}</div>
              <div><span class="text-zinc-500">Resolution:</span> {{ videoInspection.video ? `${videoInspection.video.width}×${videoInspection.video.height}${videoInspection.video.orientation === 'portrait' ? ' (portrait)' : ''}` : 'N/A' }}</div>
              <div><span class="text-zinc-500">FPS:</span> {{ videoInspection.video ? videoInspection.video.frameRate : 'N/A' }}</div>
            </div>

            <!-- Health checks -->
            <div class="mt-2 pt-2 border-t border-zinc-900/60">
              <div v-if="!videoInspection.hasAudio" class="flex items-start gap-2 bg-red-950/20 border border-red-900/40 p-2 rounded-lg text-red-400 text-[9px] leading-relaxed">
                <Icon name="lucide:alert-triangle" class="w-4 h-4 shrink-0 text-red-500" />
                <div>
                  <span class="font-bold">Missing Scratch Audio Stream!</span> This video has no embedded audio. Automatic sync is impossible; you must align the waveforms manually.
                </div>
              </div>
              <div v-else class="flex items-center gap-1.5 text-zinc-500">
                <Icon name="lucide:check" class="w-3.5 h-3.5 text-lime-400" />
                Contains scratch audio track ({{ videoInspection.audio ? videoInspection.audio.codec : 'unknown codec' }}).
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Audio Upload Panel -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-zinc-300">Studio Mix (DAW)</label>
        <div
          class="group relative border border-dashed border-zinc-800 hover:border-lime-500/50 rounded-2xl p-6 text-center transition-all cursor-pointer bg-zinc-950/30 overflow-hidden"
          @click="triggerAudioInput"
        >
          <!-- Hover light -->
          <div class="absolute inset-0 bg-lime-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

          <div class="relative z-10">
            <div class="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-3 border border-zinc-800 group-hover:border-lime-500/30 group-hover:text-lime-400 text-zinc-400 transition-all">
              <Icon name="lucide:music" class="w-5 h-5" />
            </div>
            <h4 class="text-sm font-bold text-white group-hover:text-lime-400 transition-colors">
              {{ audioFile ? 'Change Studio Audio' : 'Upload Studio Audio' }}
            </h4>
            <p class="text-xs text-zinc-500 mt-1">MP3, WAV or FLAC, up to 100MB</p>
          </div>
          <input ref="audioInput" type="file" accept="audio/*,video/*,audio/wav,audio/x-wav,audio/mp3,audio/mpeg,audio/aac,audio/flac,audio/m4a,.wav,.mp3,.aac,.flac,.m4a,.mov,.mp4,.m4v,.webm" class="hidden" @change="handleAudioSelect">
        </div>

        <!-- Audio Selection Status -->
        <div v-if="audioFile" class="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800 text-zinc-400">
                <Icon name="lucide:music" class="w-4 h-4" />
              </div>
              <div class="max-w-[150px] sm:max-w-xs truncate">
                <p class="text-xs font-semibold text-zinc-200 truncate">{{ audioFile.name }}</p>
                <p class="text-[10px] text-zinc-500">{{ formatFileSize(audioFile.size) }}</p>
              </div>
            </div>
            <div v-if="audioLoading" class="flex items-center gap-1.5 text-[10px] text-zinc-500 font-medium">
              <Icon name="lucide:loader-2" class="w-3.5 h-3.5 animate-spin text-lime-400" />
              Analyzing...
            </div>
            <div v-else-if="audioInspection" class="text-xs font-bold text-lime-400 flex items-center gap-1">
              <Icon name="lucide:check-circle-2" class="w-4 h-4" /> Ready
            </div>
          </div>

          <!-- Audio Diagnostics Info -->
          <div v-if="audioInspection" class="border-t border-zinc-900 pt-3 space-y-2 text-[10px] font-medium text-zinc-400">
            <div class="grid grid-cols-2 gap-2">
              <div><span class="text-zinc-500">Codec:</span> {{ audioInspection.audio ? audioInspection.audio.codec : 'N/A' }}</div>
              <div><span class="text-zinc-500">Duration:</span> {{ formatDuration(audioInspection.duration) }}</div>
              <div><span class="text-zinc-500">Sample Rate:</span> {{ audioInspection.audio ? `${audioInspection.audio.sampleRate} Hz` : 'N/A' }}</div>
              <div><span class="text-zinc-500">Channels:</span> {{ audioInspection.audio ? (audioInspection.audio.channels === 2 ? 'Stereo' : 'Mono') : 'N/A' }}</div>
            </div>

            <!-- Health check warning if sample rates differ (just informational for DAW creators) -->
            <div v-if="videoInspection && videoInspection.audio && audioInspection.audio && videoInspection.audio.sampleRate !== audioInspection.audio.sampleRate" class="mt-2 pt-2 border-t border-zinc-900/60 flex items-start gap-1 text-[9px] text-zinc-500 leading-normal">
              <Icon name="lucide:info" class="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <span>Note: Sample rate mismatch ({{ videoInspection.audio.sampleRate }}Hz vs {{ audioInspection.audio.sampleRate }}Hz). AutoReel resampler will normalize them automatically.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
 
