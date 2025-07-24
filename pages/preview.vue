<script setup>
// No script needed for animations
</script>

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
        <h1 class="text-5xl font-bold text-white mb-4">Your AI-Generated Reels</h1>
        <p class="text-lg text-gray-300 max-w-2xl mx-auto">
          We've created multiple variations of your audio. Preview and download your favorites.
        </p>
      </div>

      <!-- Reels Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        <!-- Reel Card 1 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 400 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Dynamic Cut #1</h3>
            <p class="text-sm text-gray-300 mb-4">Fast-paced editing with energetic transitions</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:30</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>

        <!-- Reel Card 2 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 600 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Smooth Flow #2</h3>
            <p class="text-sm text-gray-300 mb-4">Cinematic transitions with elegant pacing</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:28</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>

        <!-- Reel Card 3 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 800 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Trending Style #3</h3>
            <p class="text-sm text-gray-300 mb-4">Popular social media format with viral appeal</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:32</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>

        <!-- Reel Card 4 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 1000 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Minimalist #4</h3>
            <p class="text-sm text-gray-300 mb-4">Clean, simple editing with focus on content</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:29</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>

        <!-- Reel Card 5 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 1200 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Story Mode #5</h3>
            <p class="text-sm text-gray-300 mb-4">Narrative-driven editing with emotional impact</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:31</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>

        <!-- Reel Card 6 -->
        <div 
          v-motion
          :initial="{ opacity: 0, y: 10 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 1400 } }"
          :hovered="{ y: -8, scale: 1.05 }"
          class="bg-gray-800/50 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md border border-gray-700/50 transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-gray-700 flex items-center justify-center">
              <div class="text-center">
                <p class="text-gray-400">Video Preview</p>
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
            <h3 class="text-xl font-semibold text-white mb-2">Action Packed #6</h3>
            <p class="text-sm text-gray-300 mb-4">High-energy cuts with dramatic effects</p>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-400">Duration: 0:27</span>
              <button class="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm transition-all transform hover:scale-105">
                Download
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div 
        v-motion
        :initial="{ opacity: 0, y: 10 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 1400 } }"
        class="text-center mt-12 space-x-4"
      >
        <button class="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg">
          Download All
        </button>
        <button class="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105">
          Create More Variations
        </button>
      </div>
    </div>
  </div>
</template> 
