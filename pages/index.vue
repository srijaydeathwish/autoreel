<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-black text-zinc-100 overflow-hidden relative selection:bg-lime-400 selection:text-black">
    <!-- Glowing background accent lines/gradients -->
    <div class="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-lime-500/10 rounded-full blur-[150px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none"></div>

    <!-- Hero Section with asymmetrical design -->
    <header class="relative container mx-auto px-6 pt-32 pb-20 z-10">
      <!-- Background Sound Wave overlay (breaking bounds) -->
      <div class="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
        <Motion
          v-for="i in 60"
          :key="i"
          tag="div"
          :initial="{ scaleY: 0.2 }"
          :animate="{ scaleY: [0.2, 1.2, 0.2, 0.8, 0.2] }"
          :transition="{
            duration: 2 + (i % 3) * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.05,
          }"
          class="w-1.5 h-64 mx-1 bg-lime-400 rounded-full"
        />
      </div>

      <div class="grid lg:grid-cols-12 gap-12 items-center">
        <!-- Text Column -->
        <div class="lg:col-span-7 text-left space-y-8">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] uppercase tracking-wider font-semibold text-lime-400">
            <span class="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"></span>
            AutoReel Studio v2
          </div>
          
          <h1 class="text-5xl sm:text-7xl font-black tracking-tight leading-[0.95] text-white">
            Sync Live Video & <br/>
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-400">Studio Audio</span>
            <br/>In Seconds.
          </h1>

          <p class="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
            Stop manually shifting clips. AutoReel aligns your phone's scratch audio with your master DAW output, crops it for socials, and exports lag-free.
          </p>

          <div class="flex flex-wrap gap-4 pt-2">
            <NuxtLink
              to="/upload"
              class="group relative bg-lime-400 hover:bg-lime-300 text-zinc-950 font-bold px-8 py-4 rounded-full text-sm tracking-wider uppercase transition-all shadow-[0_0_30px_rgba(163,230,53,0.2)] hover:shadow-[0_0_35px_rgba(163,230,53,0.4)] active:scale-95 flex items-center gap-2"
            >
              Enter Studio Workspace
              <Icon name="lucide:arrow-right" class="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </NuxtLink>
          </div>
        </div>

        <!-- Asymmetric visual showcase / Floating cards (breaking bounds) -->
        <div class="lg:col-span-5 relative mt-10 lg:mt-0">
          <div class="relative w-full max-w-[320px] mx-auto aspect-[9/16] bg-zinc-900 border-4 border-zinc-800 rounded-[32px] overflow-hidden shadow-2xl rotate-2">
            <!-- Simulated video clip screen -->
            <div class="absolute inset-0 bg-gradient-to-b from-zinc-800 to-black flex flex-col justify-between p-6">
              <!-- Top bar -->
              <div class="flex justify-between items-center text-white/40 text-[9px] font-mono">
                <span>00:15 / 00:30</span>
                <span>4K 60FPS</span>
              </div>
              
              <!-- Center play transient graphic -->
              <div class="flex flex-col items-center gap-2">
                <div class="w-12 h-12 bg-lime-400 text-zinc-950 rounded-full flex items-center justify-center shadow-lg">
                  <Icon name="lucide:play" class="w-5 h-5" />
                </div>
                <span class="text-[10px] text-lime-400 uppercase tracking-widest font-bold">Synced</span>
              </div>

              <!-- Bottom transient timeline overlay -->
              <div class="space-y-2 bg-black/40 backdrop-blur-md p-3 rounded-xl border border-white/5">
                <div class="h-1 bg-zinc-800 rounded overflow-hidden">
                  <div class="h-full w-2/3 bg-lime-400"></div>
                </div>
                <div class="flex justify-between text-[8px] text-zinc-400 font-mono">
                  <span>DAW Audio locked</span>
                  <span class="text-lime-400">0ms Drift</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Floating stat chip overlaid (Framer guideline) -->
          <div class="absolute -top-6 -left-6 bg-zinc-900/90 border border-zinc-800 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl -rotate-6">
            <div class="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Cross-correlation</div>
            <div class="text-lg font-black text-lime-400 font-mono">99.9% ACCURATE</div>
          </div>

          <div class="absolute -bottom-6 -right-6 bg-zinc-900/90 border border-zinc-800 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl rotate-6">
            <div class="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Muxing Speed</div>
            <div class="text-lg font-black text-white font-mono">&lt; 3 SECONDS</div>
          </div>
        </div>
      </div>
    </header>

    <!-- Marquee strip (Framer checklist) -->
    <div class="w-full bg-zinc-900 border-y border-zinc-800 py-3.5 overflow-hidden">
      <div class="flex gap-12 text-xs font-mono uppercase tracking-widest text-zinc-500 animate-marquee whitespace-nowrap">
        <span>★ LIVE PERFORMANCE SYNC</span>
        <span>★ STUDIO GRADE AUDIO LOCK</span>
        <span>★ SOCIAL CROP READY</span>
        <span>★ 9:16 TIMELINE GUIDES</span>
        <span>★ NO EXPORT DRIFT</span>
        <span>★ INSTANT FFmpeg MUXING</span>
        <span>★ LIVE PERFORMANCE SYNC</span>
        <span>★ STUDIO GRADE AUDIO LOCK</span>
        <span>★ SOCIAL CROP READY</span>
        <span>★ 9:16 TIMELINE GUIDES</span>
      </div>
    </div>

    <!-- Feature Grid Section -->
    <section class="container mx-auto px-6 py-24 z-10 relative">
      <div class="max-w-5xl mx-auto space-y-12">
        <div class="text-center space-y-4">
          <h2 class="text-3xl sm:text-5xl font-black text-white">Engineered For Musicians.</h2>
          <p class="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            AutoReel replaces your complex desktop timeline editor with a custom workspace built specifically for short performance reels.
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-6 pt-6">
          <!-- Card 1 -->
          <div class="group bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300">
            <div class="w-10 h-10 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800 text-zinc-400 group-hover:text-lime-400 transition-colors mb-6">
              <Icon name="lucide:waves" class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-bold text-white mb-2">Automated Muxing</h3>
            <p class="text-xs text-zinc-400 leading-relaxed">
              AutoReel extracts scratch audio, compares waveform envelopes using PCM cross-correlation, and aligns the high-fidelity track instantly.
            </p>
          </div>

          <!-- Card 2 -->
          <div class="group bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300">
            <div class="w-10 h-10 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800 text-zinc-400 group-hover:text-lime-400 transition-colors mb-6">
              <Icon name="lucide:sliders-horizontal" class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-bold text-white mb-2">Tactile Waveforms</h3>
            <p class="text-xs text-zinc-400 leading-relaxed">
              Prefer manual control? Slide high-resolution Wavesurfer waveforms left or right with 1ms granularity using our tactile track alignment deck.
            </p>
          </div>

          <!-- Card 3 -->
          <div class="group bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300">
            <div class="w-10 h-10 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800 text-zinc-400 group-hover:text-lime-400 transition-colors mb-6">
              <Icon name="lucide:crop" class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-bold text-white mb-2">Style Presets</h3>
            <p class="text-xs text-zinc-400 leading-relaxed">
              Choose between 9:16 aspect ratio vertical fills and letterbox fits. Add warm or cool color presets processed directly on export.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
@keyframes marquee {
  0% { transform: translateX(0%); }
  100% { transform: translateX(-50%); }
}
.animate-marquee {
  animation: marquee 25s linear infinite;
}
</style>
 
