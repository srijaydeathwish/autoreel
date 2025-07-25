<script setup>
import { ref } from 'vue'

const emit = defineEmits(['video-selected', 'audio-selected'])
const videoInput = ref(null)
const audioInput = ref(null)
const videoFile = ref(null)
const audioFile = ref(null)

const triggerVideoInput = () => videoInput.value?.click()
const triggerAudioInput = () => audioInput.value?.click()

const handleVideoSelect = (event) => {
  const file = event.target.files[0]
  if (file && isValidVideo(file)) {
    videoFile.value = file
    emit('video-selected', file)
  }
}
const handleAudioSelect = (event) => {
  const file = event.target.files[0]
  if (file && isValidAudio(file)) {
    audioFile.value = file
    emit('audio-selected', file)
  }
}
const isValidVideo = (file) => {
  const validTypes = ['video/mp4', 'video/quicktime', 'video/mov']
  const maxSize = 500 * 1024 * 1024 // 500MB
  if (!validTypes.includes(file.type)) {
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
  const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/flac']
  const maxSize = 100 * 1024 * 1024 // 100MB
  if (!validTypes.includes(file.type)) {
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
</script>

<template>
  <div class="space-y-8">
    <!-- Video Upload -->
    <div>
      <label class="block text-lg font-semibold text-white mb-2">Phone Video</label>
      <div
        class="border-2 border-dashed border-blue-400 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-900/20"
        @click="triggerVideoInput"
      >
        <div class="w-16 h-16 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-blue-400/50">
          <svg class="w-8 h-8 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-white mb-2">Drop your phone video here</h3>
        <p class="text-gray-300 mb-4">MP4 or MOV, up to 500MB</p>
        <button class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full transition-all">
          Choose Video
        </button>
        <input ref="videoInput" type="file" accept="video/*" class="hidden" @change="handleVideoSelect">
      </div>
      <div v-if="videoFile" class="mt-4 p-4 bg-blue-900/50 rounded-lg border border-blue-400/50">
        <div class="flex items-center space-x-3">
          <svg class="w-6 h-6 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
          <div>
            <p class="font-semibold text-blue-100">{{ videoFile.name }}</p>
            <p class="text-sm text-blue-300">{{ formatFileSize(videoFile.size) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Audio Upload -->
    <div>
      <label class="block text-lg font-semibold text-white mb-2">DAW Audio</label>
      <div
        class="border-2 border-dashed border-green-400 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer bg-green-900/20"
        @click="triggerAudioInput"
      >
        <div class="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-green-400/50">
          <svg class="w-8 h-8 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-white mb-2">Drop your DAW audio here</h3>
        <p class="text-gray-300 mb-4">MP3, WAV, or FLAC, up to 100MB</p>
        <button class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full transition-all">
          Choose Audio
        </button>
        <input ref="audioInput" type="file" accept="audio/*" class="hidden" @change="handleAudioSelect">
      </div>
      <div v-if="audioFile" class="mt-4 p-4 bg-green-900/50 rounded-lg border border-green-400/50">
        <div class="flex items-center space-x-3">
          <svg class="w-6 h-6 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <div>
            <p class="font-semibold text-green-100">{{ audioFile.name }}</p>
            <p class="text-sm text-green-300">{{ formatFileSize(audioFile.size) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template> 
