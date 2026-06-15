<script setup>
import { ref } from 'vue'
import UploadPanel from '~/components/UploadPanel.vue'
import WaveformViewer from '~/components/WaveformViewer.vue'
import PreviewPlayer from '~/components/PreviewPlayer.vue'
import ExportButton from '~/components/ExportButton.vue'
import DualWaveformSync from '~/components/DualWaveformSync.vue'
// import { extractAudioFromVideo } from '~/composables/useExtractAudio'

const videoFile = ref(null)
const audioFile = ref(null)
const videoAudioUrl = ref('')
const offset = ref(0)
const exportedUrl = ref('')
const trimStart = ref(0)
const trimEnd = ref(0)
const autoSyncLoading = ref(false)
const autoSyncError = ref('')

const handleVideoSelected = async (file) => {
  videoFile.value = file
  videoAudioUrl.value = ''
  if (file) {
    // Extract audio from video using server endpoint
    const formData = new FormData()
    formData.append('video', file)
    const response = await fetch('/api/extract-audio', {
      method: 'POST',
      body: formData
    })
    if (response.ok) {
      const audioBlob = await response.blob()
      videoAudioUrl.value = URL.createObjectURL(audioBlob)
    } else {
      alert('Failed to extract audio from video')
    }
  }
}
const handleAudioSelected = (file) => {
  audioFile.value = file
}
const handleOffsetUpdate = (val) => {
  offset.value = val
}
const handleExportDone = (url) => {
  exportedUrl.value = url
}
const handleTrimUpdate = ({ trimStart: s, trimEnd: e }) => {
  trimStart.value = s
  trimEnd.value = e
}

const handleAutoSync = async () => {
  if (!videoFile.value || !audioFile.value) return
  autoSyncLoading.value = true
  autoSyncError.value = ''
  try {
    const formData = new FormData()
    formData.append('video', videoFile.value)
    formData.append('audio', audioFile.value)
    const response = await fetch('/api/auto-sync', {
      method: 'POST',
      body: formData
    })
    if (!response.ok) throw new Error(await response.text())
    const data = await response.json()
    offset.value = data.offset
  } catch (e) {
    autoSyncError.value = e.message || 'Auto sync failed.'
  } finally {
    autoSyncLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-900 py-12">
    <div class="container mx-auto px-4 max-w-3xl space-y-8">
      <UploadPanel v-if="!videoFile || !audioFile" @video-selected="handleVideoSelected" @audio-selected="handleAudioSelected" />

      <div v-if="videoFile && audioFile" class="flex items-center gap-4 mb-4">
        <button
          class="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-full transition-all"
          :disabled="autoSyncLoading"
          @click="handleAutoSync"
        >
          <span v-if="autoSyncLoading">Auto Syncing...</span>
          <span v-else>Auto Sync</span>
        </button>
        <span v-if="autoSyncError" class="text-red-400 text-sm">{{ autoSyncError }}</span>
      </div>
      <DualWaveformSync
        v-if="videoAudioUrl && audioFile"
        :video-audio-url="videoAudioUrl"
        :studio-audio-file="audioFile"
        :offset="offset"
        :trim-start="trimStart"
        :trim-end="trimEnd"
        @update:offset="handleOffsetUpdate"
        @update:trim="handleTrimUpdate"
      />

      <PreviewPlayer
        v-if="videoFile && audioFile"
        :videoFile="videoFile"
        :audioFile="audioFile"
        :offset="offset"
        :trimStart="trimStart"
        :trimEnd="trimEnd"
      />

      <ExportButton
        v-if="videoFile && audioFile"
        :videoFile="videoFile"
        :audioFile="audioFile"
        :offset="offset"
        :trimStart="trimStart"
        :trimEnd="trimEnd"
        @done="handleExportDone"
      />

      <div v-if="exportedUrl" class="text-center mt-8">
        <a :href="exportedUrl" download="synced-video.mp4" class="text-green-300 underline text-lg">
          Download Exported Video
        </a>
      </div>
    </div>
  </div>
</template> 
