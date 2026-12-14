<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-zinc-950 py-16 text-zinc-100">
    <div class="container mx-auto px-6">
      <!-- Page Header -->
      <Motion
        tag="div"
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 0.2 }"
        class="text-center mb-12 space-y-3"
      >
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] uppercase tracking-wider font-semibold text-lime-400">
          <span class="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"></span>
          Export Studio
        </div>
        <h1 class="text-4xl sm:text-5xl font-black text-white tracking-tight">Preview & Export</h1>
        <p class="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Your phone video and DAW audio are now synced. Preview, apply visual styles, and export your finished video for social media.
        </p>
      </Motion>

      <!-- Reels Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <!-- Reel Card 1 -->
        <Motion
          tag="div"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: 0.4 }"
          :whileHover="{ y: -6 }"
          class="bg-zinc-900/60 rounded-3xl overflow-hidden backdrop-blur-md border border-zinc-800/80 shadow-2xl transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-zinc-950 flex items-center justify-center border-b border-zinc-800/60">
              <div class="text-center space-y-1">
                <Icon name="lucide:video" class="w-8 h-8 text-zinc-600 mx-auto" />
                <p class="text-xs text-zinc-500 font-mono">Synced Video Preview</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-14 h-14 bg-lime-400 text-zinc-950 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                <Icon name="lucide:play" class="w-6 h-6 ml-0.5" />
              </button>
            </div>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <h3 class="text-lg font-bold text-white">Original Style</h3>
              <p class="text-xs text-zinc-400">No filter, original colors and framing</p>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-zinc-800/60">
              <span class="text-xs font-mono text-lime-400">★ Ready for Export</span>
              <button class="bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-4 py-2 rounded-full text-xs transition-all shadow-[0_0_20px_rgba(163,230,53,0.2)] hover:scale-105">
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
          :whileHover="{ y: -6 }"
          class="bg-zinc-900/60 rounded-3xl overflow-hidden backdrop-blur-md border border-zinc-800/80 shadow-2xl transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-zinc-950 flex items-center justify-center border-b border-zinc-800/60">
              <div class="text-center space-y-1">
                <Icon name="lucide:sparkles" class="w-8 h-8 text-zinc-600 mx-auto" />
                <p class="text-xs text-zinc-500 font-mono">Warm Acoustic Filter</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-14 h-14 bg-lime-400 text-zinc-950 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                <Icon name="lucide:play" class="w-6 h-6 ml-0.5" />
              </button>
            </div>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <h3 class="text-lg font-bold text-white">Warm Filter</h3>
              <p class="text-xs text-zinc-400">Soft color boost, ideal for cozy acoustic sets</p>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-zinc-800/60">
              <span class="text-xs font-mono text-lime-400">★ Ready for Export</span>
              <button class="bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-4 py-2 rounded-full text-xs transition-all shadow-[0_0_20px_rgba(163,230,53,0.2)] hover:scale-105">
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
          :whileHover="{ y: -6 }"
          class="bg-zinc-900/60 rounded-3xl overflow-hidden backdrop-blur-md border border-zinc-800/80 shadow-2xl transition-all"
        >
          <div class="relative">
            <div class="aspect-video bg-zinc-950 flex items-center justify-center border-b border-zinc-800/60">
              <div class="text-center space-y-1">
                <Icon name="lucide:crop" class="w-8 h-8 text-zinc-600 mx-auto" />
                <p class="text-xs text-zinc-500 font-mono">9:16 Cinematic Crop</p>
              </div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
              <button class="w-14 h-14 bg-lime-400 text-zinc-950 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
                <Icon name="lucide:play" class="w-6 h-6 ml-0.5" />
              </button>
            </div>
          </div>
          <div class="p-6 space-y-4">
            <div>
              <h3 class="text-lg font-bold text-white">Cinematic Crop</h3>
              <p class="text-xs text-zinc-400">Widescreen framing, great for dramatic performances</p>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-zinc-800/60">
              <span class="text-xs font-mono text-lime-400">★ Ready for Export</span>
              <button class="bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-4 py-2 rounded-full text-xs transition-all shadow-[0_0_20px_rgba(163,230,53,0.2)] hover:scale-105">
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
        :transition="{ delay: 1.0 }"
        class="text-center mt-12 space-x-4"
      >
        <NuxtLink
          to="/upload"
          class="inline-flex items-center gap-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold py-3.5 px-8 rounded-full text-xs uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(163,230,53,0.25)] hover:scale-105"
        >
          <Icon name="lucide:download" class="w-4 h-4" />
          Download All Presets
        </NuxtLink>
        <NuxtLink
          to="/upload"
          class="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-3.5 px-8 rounded-full text-xs uppercase tracking-wider transition-all hover:scale-105"
        >
          Return to Workspace
        </NuxtLink>
      </Motion>
    </div>
  </div>
</template> 
