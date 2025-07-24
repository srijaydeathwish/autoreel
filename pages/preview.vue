<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-gray-900 py-12">
    <div class="container mx-auto px-4">
      <!-- Page Header -->
      <Motion
        tag="div"
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 0.2 }"
        class="text-center mb-12"
      >
        <h1 class="text-5xl font-bold text-white mb-4">Preview & Export</h1>
        <p class="text-lg text-gray-300 max-w-2xl mx-auto">
          Your phone video and DAW audio are now synced. Preview, apply a visual style, and export your finished video for social media.
        </p>
      </Motion>

      <!-- Reels Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        <!-- Reel Card 1 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.4 }"
          :whileHover="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Synced Video Preview</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center backdrop-blur-sm">
                <svg class="w-8 h-8 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-semibold text-white mb-2">Original Style</h3>
            <p class="text-sm text-gray-300 mb-4">No filter, original colors and framing</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Ready for Export</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </Motion>

        <!-- Reel Card 2 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.6 }"
          :whileHover="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Synced Video Preview</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center backdrop-blur-sm">
                <svg class="w-8 h-8 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-semibold text-white mb-2">Warm Filter</h3>
            <p class="text-sm text-gray-300 mb-4">Soft color boost, ideal for cozy acoustic sets</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Ready for Export</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </Motion>

        <!-- Reel Card 3 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.8 }"
          :whileHover="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Synced Video Preview</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center backdrop-blur-sm">
                <svg class="w-8 h-8 text-blue-500 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="p-6">
            <h3 class="text-xl font-semibold text-white mb-2">Cinematic Crop</h3>
            <p class="text-sm text-gray-300 mb-4">Widescreen framing, great for dramatic performances</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Ready for Export</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </Motion>
      </div>

      <!-- Action Buttons -->
      <Motion
        tag="div"
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 1.4 }"
        class="text-center mt-12 space-x-4"
      >
        <button class="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg">
          Download All
        </button>
        <button class="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105">
          Start Over
        </button>
      </Motion>
    </div>
  </div>
</template> 
