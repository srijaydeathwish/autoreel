<script setup>
import { ref } from 'vue'
import UploadPanel from '~/components/UploadPanel.vue'
import WaveformViewer from '~/components/WaveformViewer.vue'
import SyncControls from '~/components/SyncControls.vue'
import PreviewPlayer from '~/components/PreviewPlayer.vue'
import ExportButton from '~/components/ExportButton.vue'

const videoFile = ref(null)
const audioFile = ref(null)
const offset = ref(0)
const exportedUrl = ref('')

const handleVideoSelected = (file) => {
  videoFile.value = file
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
</script>

<template>
  <div class="min-h-screen bg-gray-900 py-12">
    <div class="container mx-auto px-4 max-w-3xl space-y-8">
      <UploadPanel @video-selected="handleVideoSelected" @audio-selected="handleAudioSelected" />

      <WaveformViewer
        v-if="audioFile"
        :audioFile="audioFile"
      />

      <SyncControls
        v-if="videoFile && audioFile"
        :offset="offset"
        @update:offset="handleOffsetUpdate"
      />

      <PreviewPlayer
        v-if="videoFile && audioFile"
        :videoFile="videoFile"
        :audioFile="audioFile"
        :offset="offset"
      />

      <ExportButton
        v-if="videoFile && audioFile"
        :videoFile="videoFile"
        :audioFile="audioFile"
        :offset="offset"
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
