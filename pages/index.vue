<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-gray-100 overflow-hidden">
    <!-- Hero Section -->
    <section class="relative container mx-auto px-4 py-24 text-center">
      <!-- Background Sound Wave -->
      <div class="absolute inset-0 flex items-center justify-center opacity-10">
        <Motion
          v-for="i in 50"
          :key="i"
          tag="div"
          :initial="{ scaleY: 0.2, opacity: 0 }"
          :animate="{ scaleY: [0.2, 1, 0.2, 0.6, 0.2], opacity: 1 }"
          :transition="{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
            delay: i * 0.1,
          }"
          class="w-1 h-32 mx-0.5 bg-blue-400"
        />
      </div>
      
      <div class="relative max-w-4xl mx-auto">
        <Motion
          tag="h1"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.2 }"
          class="text-7xl font-bold text-white mb-6"
        >
          Sync Your Live Video and Studio Audio—Fast
        </Motion>
        <Motion
          tag="p"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.4 }"
          class="text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
        >
          Stop wasting hours lining up your phone video and DAW audio. AutoReel Studio makes it easy to sync, style, and export performance videos for social media.
        </Motion>
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.6 }"
        >
          <NuxtLink
            to="/upload"
            class="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-4 px-10 rounded-full text-lg transition-all shadow-lg inline-block"
          >
            Get Started
          </NuxtLink>
        </Motion>
      </div>
    </section>

    <!-- Features Section -->
    <section class="container mx-auto px-4 py-20">
      <div class="grid md:grid-cols-4 gap-10 max-w-6xl mx-auto">
        <!-- Feature 1 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.8 }"
          class="bg-gray-800/50 p-8 rounded-2xl shadow-lg text-center backdrop-blur-md border border-gray-700/50"
        >
          <div class="w-20 h-20 bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-blue-400/50">
            <svg class="w-10 h-10 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-white mb-4">Upload Your Clips</h3>
          <p class="text-gray-300">
            Record your performance on your phone and your DAW. Drop both files here—no complicated setup.
          </p>
        </Motion>

        <!-- Feature 2 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 1.0 }"
          class="bg-gray-800/50 p-8 rounded-2xl shadow-lg text-center backdrop-blur-md border border-gray-700/50"
        >
          <div class="w-20 h-20 bg-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-purple-400/50">
            <svg class="w-10 h-10 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-white mb-4">Automatic Sync</h3>
          <p class="text-gray-300">
            AutoReel Studio lines up your video and high-quality audio in seconds. No more dragging waveforms or guessing.
          </p>
        </Motion>

        <!-- Feature 3 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 1.2 }"
          class="bg-gray-800/50 p-8 rounded-2xl shadow-lg text-center backdrop-blur-md border border-gray-700/50"
        >
          <div class="w-20 h-20 bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-green-400/50">
            <svg class="w-10 h-10 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5M4 15h5v5M15 4h5v5M15 15h5v5"/>
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-white mb-4">Easy Visual Presets</h3>
          <p class="text-gray-300">
            Apply simple color filters or framing to make your video pop—no editing skills required.
          </p>
        </Motion>

        <!-- Feature 4 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 1.4 }"
          class="bg-gray-800/50 p-8 rounded-2xl shadow-lg text-center backdrop-blur-md border border-gray-700/50"
        >
          <div class="w-20 h-20 bg-yellow-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-yellow-400/50">
            <svg class="w-10 h-10 text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-white mb-4">Export for Socials</h3>
          <p class="text-gray-300">
            Download a finished video, perfectly synced and ready for Instagram Reels, YouTube Shorts, or TikTok.
          </p>
        </Motion>
      </div>
    </section>
  </div>
</template> 
