<script setup>
// No script needed for animations
</script>

<template>
  <div class="min-h-screen bg-gray-900 py-12">
    <div class="container mx-auto px-4">
      <div 
        v-motion
        :initial="{ opacity: 0, y: 10 }"
        :enter="{ opacity: 1, y: 0, transition: { delay: 200 } }"
        class="max-w-2xl mx-auto text-center"
      >
        <!-- Success Icon -->
        <div class="w-24 h-24 bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-8 border-2 border-green-400/50">
          <svg class="w-12 h-12 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>

        <!-- Success Message -->
        <h1 class="text-5xl font-bold text-white mb-4">
          Processing Complete!
        </h1>
        <p class="text-xl text-gray-300 mb-8">
          Your audio has been successfully processed. We've created 6 unique reel variations for you.
        </p>

        <!-- Processing Summary -->
        <div class="bg-gray-800/50 rounded-2xl shadow-lg p-8 mb-8 backdrop-blur-md border border-gray-700/50">
          <h2 class="text-3xl font-semibold text-white mb-6">Processing Summary</h2>
          
          <div class="grid md:grid-cols-2 gap-6 text-left">
            <!-- Original Audio Info -->
            <div class="bg-gray-700/50 rounded-lg p-6">
              <h3 class="font-semibold text-white mb-3">Original Audio</h3>
              <div class="space-y-2 text-sm text-gray-300">
                <p><span class="font-medium text-gray-200">File:</span> my_song.mp3</p>
                <p><span class="font-medium text-gray-200">Duration:</span> 3:15</p>
                <p><span class="font-medium text-gray-200">Size:</span> 7.4 MB</p>
              </div>
            </div>

            <!-- Generated Reels Info -->
            <div class="bg-blue-900/50 rounded-lg p-6">
              <h3 class="font-semibold text-white mb-3">Generated Reels</h3>
              <div class="space-y-2 text-sm text-gray-300">
                <p><span class="font-medium text-gray-200">Count:</span> 6 variations</p>
                <p><span class="font-medium text-gray-200">Format:</span> MP4 (1080p)</p>
                <p><span class="font-medium text-gray-200">Style:</span> Dynamic & Cinematic</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="space-x-4">
          <NuxtLink to="/preview" class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-lg">
            View All Reels
          </NuxtLink>
          <button class="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 px-10 rounded-full transition-all transform hover:scale-105">
            Create More
          </button>
        </div>
      </div>
    </div>
  </div>
</template> 
