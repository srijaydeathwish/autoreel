<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-zinc-950 py-16 text-zinc-100 flex items-center justify-center">
    <div class="container mx-auto px-6">
      <Motion
        tag="div"
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 0.2 }"
        class="max-w-2xl mx-auto text-center space-y-8"
      >
        <!-- Success Icon -->
        <div class="w-24 h-24 bg-lime-950/60 rounded-3xl flex items-center justify-center mx-auto border border-lime-800/80 shadow-[0_0_40px_rgba(163,230,53,0.2)]">
          <Icon name="lucide:check-circle" class="w-12 h-12 text-lime-400" />
        </div>

        <!-- Success Message -->
        <div class="space-y-3">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] uppercase tracking-wider font-semibold text-lime-400">
            <span class="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"></span>
            Sync Complete
          </div>
          <h1 class="text-4xl sm:text-5xl font-black text-white tracking-tight">
            All Synced & Ready!
          </h1>
          <p class="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto leading-relaxed">
            Your phone video and DAW audio are perfectly aligned with 0ms drift. Download your finished reel or open in studio.
          </p>
        </div>

        <!-- Processing Summary -->
        <div class="bg-zinc-900/60 rounded-3xl p-8 backdrop-blur-md border border-zinc-800/80 shadow-2xl text-left space-y-6">
          <h2 class="text-xl font-bold text-white flex items-center gap-2">
            <Icon name="lucide:sliders-horizontal" class="w-5 h-5 text-lime-400" />
            Session Mux Summary
          </h2>
          <div class="grid md:grid-cols-2 gap-4">
            <!-- Original Video Info -->
            <div class="bg-zinc-950/80 rounded-2xl p-5 border border-zinc-800">
              <h3 class="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-2">Camera Video</h3>
              <div class="space-y-1.5 text-xs text-zinc-300 font-mono">
                <p><span class="text-zinc-500">File:</span> my_performance.mp4</p>
                <p><span class="text-zinc-500">Duration:</span> 00:30</p>
                <p><span class="text-zinc-500">Video Stream:</span> 4K 60FPS</p>
              </div>
            </div>
            <!-- DAW Audio Info -->
            <div class="bg-lime-950/30 rounded-2xl p-5 border border-lime-800/50">
              <h3 class="font-bold text-xs text-lime-400 uppercase tracking-wider mb-2">DAW Audio Master</h3>
              <div class="space-y-1.5 text-xs text-zinc-300 font-mono">
                <p><span class="text-zinc-500">File:</span> master_mix.wav</p>
                <p><span class="text-zinc-500">Sample Rate:</span> 48kHz / 24-bit</p>
                <p><span class="text-zinc-500">Cross-Correlation:</span> 99.9% Lock</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
          <NuxtLink
            to="/upload"
            class="inline-flex items-center gap-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold py-3.5 px-8 rounded-full text-xs uppercase tracking-wider transition-all shadow-[0_0_30px_rgba(163,230,53,0.25)] hover:scale-105"
          >
            <Icon name="lucide:sparkles" class="w-4 h-4" />
            Open Studio Workspace
          </NuxtLink>
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold py-3.5 px-8 rounded-full text-xs uppercase tracking-wider transition-all hover:scale-105"
          >
            Return to Home
          </NuxtLink>
        </div>
      </Motion>
    </div>
  </div>
</template> 
