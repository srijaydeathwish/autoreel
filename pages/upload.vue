<template>
  <div class="min-h-screen bg-gray-900 py-12">
    <div class="container mx-auto px-4">
      <!-- Page Header -->
      <div 
        v-motion
        :initial="{ opacity: 0, y: 10 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 200 } }"
        class="text-center mb-12"
      >
        <h1 class="text-5xl font-bold text-white mb-4">Upload Your Audio</h1>
        <p class="text-lg text-gray-300 max-w-2xl mx-auto">
          Drop your audio file below. We support MP3, WAV, and FLAC formats up to 100MB.
        </p>
      </div>

      <!-- Upload Area -->
      <div 
        v-motion
        :initial="{ opacity: 0, y: 10 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 400 } }"
        class="max-w-2xl mx-auto bg-gray-800/50 rounded-2xl shadow-lg p-8 backdrop-blur-md border border-gray-700/50"
      >
        <!-- Drag & Drop Zone -->
        <div 
          class="border-2 border-dashed border-gray-600 rounded-lg p-12 text-center hover:border-blue-400 transition-colors cursor-pointer"
          @click="triggerFileInput"
          @dragover.prevent
          @drop.prevent="handleFileDrop"
        >
          <div class="w-20 h-20 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-blue-400/50">
            <svg class="w-10 h-10 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-white mb-2">Drop your audio here</h3>
          <p class="text-gray-300 mb-4">or click to browse files</p>
          <button class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-full transition-all">
            Choose File
          </button>
        </div>

        <!-- Hidden File Input -->
        <input 
          ref="fileInput"
          type="file" 
          accept="audio/*" 
          class="hidden" 
          @change="handleFileSelect"
        >

        <!-- File Info (when file is selected) -->
        <div v-if="selectedFile" class="mt-6 p-4 bg-green-900/50 rounded-lg border border-green-400/50">
          <div class="flex items-center space-x-4">
            <svg class="w-8 h-8 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <div>
              <p class="font-semibold text-green-100">{{ selectedFile.name }}</p>
              <p class="text-sm text-green-300">{{ formatFileSize(selectedFile.size) }}</p>
            </div>
          </div>
        </div>

        <!-- Upload Button -->
        <div class="mt-8 text-center">
          <button 
            :disabled="!selectedFile"
            class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg"
            @click="handleUpload"
          >
            {{ isUploading ? 'Uploading...' : 'Generate Reel' }}
          </button>
        </div>

        <!-- Progress Bar (when uploading) -->
        <div v-if="isUploading" class="mt-6">
          <div class="w-full bg-gray-700 rounded-full h-2.5">
            <div class="bg-gradient-to-r from-blue-400 to-purple-500 h-2.5 rounded-full transition-all duration-300" :style="{ width: uploadProgress + '%' }"></div>
          </div>
          <p class="text-sm text-gray-300 mt-2 text-center">{{ uploadProgress }}% complete</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const selectedFile = ref(null)
const isUploading = ref(false)
const uploadProgress = ref(0)
const fileInput = ref(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file && isValidFile(file)) {
    selectedFile.value = file
  }
}

const handleFileDrop = (event) => {
  const file = event.dataTransfer.files[0]
  if (file && isValidFile(file)) {
    selectedFile.value = file
  }
}

const isValidFile = (file) => {
  const validTypes = ['audio/mp3', 'audio/wav', 'audio/flac']
  const maxSize = 100 * 1024 * 1024 // 100MB
  
  if (!validTypes.includes(file.type)) {
    alert('Please select a valid audio file (MP3, WAV, or FLAC)')
    return false
  }
  
  if (file.size > maxSize) {
    alert('File size must be less than 100MB')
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

const handleUpload = async () => {
  if (!selectedFile.value) return
  
  isUploading.value = true
  uploadProgress.value = 0
  
  // Simulate upload progress
  const interval = setInterval(() => {
    uploadProgress.value += Math.random() * 15
    if (uploadProgress.value >= 100) {
      uploadProgress.value = 100
      clearInterval(interval)
      
      // Simulate upload completion
      setTimeout(() => {
        isUploading.value = false
        // Navigate to preview page
        navigateTo('/preview')
      }, 1000)
    }
  }, 200)
}
</script> 
