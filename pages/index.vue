<script setup>
import { Motion } from 'motion-v'
</script>

<template>
  <div class="min-h-screen bg-[#FAFAFA] text-zinc-900 overflow-hidden relative selection:bg-zinc-950 selection:text-white">
    <!-- Ambient background accents -->
    <div class="absolute top-[-5%] left-[-5%] w-[500px] h-[500px] bg-red-500/5 rounded-full blur-[140px] pointer-events-none"></div>
    <div class="absolute top-[40%] right-[-5%] w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none"></div>

    <!-- ── Public Beta Announcement Strip ────────────────────────────────────── -->
    <div class="bg-zinc-950 text-white py-2.5 px-6 border-b border-zinc-800 text-center relative z-20">
      <div class="container mx-auto flex items-center justify-center gap-3 text-xs font-medium">
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-600 text-[9px] font-black tracking-widest uppercase text-white shadow-xs">
          Public Beta
        </span>
        <span class="text-zinc-300">
          Try AutoReel while we refine automatic sync & export. Beta access is currently free.
        </span>
      </div>
    </div>

    <!-- ── Hero Section (Asymmetrical Two-Column) ───────────────────────────── -->
    <header class="relative container mx-auto px-6 pt-16 pb-20 z-10">
      <!-- Background Sound Wave Overlay -->
      <div class="absolute inset-0 flex items-center justify-center opacity-[0.035] pointer-events-none select-none">
        <Motion
          v-for="i in 50"
          :key="i"
          tag="div"
          :initial="{ scaleY: 0.2 }"
          :animate="{ scaleY: [0.2, 1.2, 0.2, 0.8, 0.2] }"
          :transition="{
            duration: 2.5 + (i % 3) * 0.4,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.05,
          }"
          class="w-1.5 h-64 mx-1 bg-zinc-950 rounded-full"
        />
      </div>

      <div class="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <!-- Text Column (Left 7 Cols) -->
        <div class="lg:col-span-7 text-left space-y-7">
          <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-zinc-200/90 text-[10px] uppercase tracking-[0.25em] font-black text-zinc-800 shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
            AUTOREEL STUDIO / AUDIO-VIDEO SYNC
          </div>
          
          <h1 class="text-4xl sm:text-6xl lg:text-[4.8rem] font-black tracking-tighter leading-[0.94] text-zinc-950">
            Replace phone audio with <br class="hidden sm:inline" />
            <span class="font-serif italic font-normal text-red-600">studio sound.</span>
          </h1>

          <p class="text-base sm:text-lg text-zinc-600 max-w-xl leading-relaxed font-medium">
            AutoReel aligns the scratch audio from your performance video with your clean DAW recording, then exports a ready-to-post clip without a timeline, keyframes, or frame-by-frame dragging.
          </p>

          <div class="flex flex-wrap items-center gap-5 pt-2">
            <NuxtLink
              to="/upload"
              class="group relative bg-zinc-950 hover:bg-red-600 text-white font-black px-8 py-4 rounded-full text-xs tracking-widest uppercase transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 flex items-center gap-3"
            >
              <span>Try AutoReel Free</span>
              <Icon name="lucide:arrow-right" class="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </NuxtLink>

            <a
              href="#how-it-works"
              class="text-xs font-black uppercase tracking-widest text-zinc-600 hover:text-zinc-950 px-3 py-3 transition-colors inline-flex items-center gap-1.5"
            >
              <span>See how it works</span>
              <Icon name="lucide:arrow-down" class="w-3.5 h-3.5 text-red-600" />
            </a>
          </div>
        </div>

        <!-- Product Visual Column (Right 5 Cols - Framer Tier Mockup) -->
        <div class="lg:col-span-5 relative mt-6 lg:mt-0">
          <div class="relative w-full max-w-[310px] mx-auto aspect-[9/16] bg-zinc-950 border-[6px] border-white rounded-[38px] overflow-hidden shadow-[0_30px_70px_-15px_rgba(0,0,0,0.2)] rotate-1 transition-transform hover:rotate-0 duration-500">
            <!-- Simulated Video Preview Screen -->
            <div class="absolute inset-0 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black flex flex-col justify-between p-5">
              <!-- Top bar metadata -->
              <div class="flex justify-between items-center text-white/60 text-[9px] font-mono font-bold tracking-wider">
                <span>00:15 / 00:30</span>
                <span class="bg-zinc-800 px-2 py-0.5 rounded text-white/80">4K 60FPS</span>
              </div>
              
              <!-- Center Play / Locked indicator -->
              <div class="flex flex-col items-center gap-3 my-auto">
                <div class="w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-600/30 transform hover:scale-105 transition-transform">
                  <Icon name="lucide:play" class="w-6 h-6 ml-0.5" />
                </div>
                <div class="text-center space-y-0.5">
                  <span class="text-[10px] text-red-400 uppercase tracking-widest font-black block">Studio Audio Locked</span>
                  <span class="text-[9px] text-zinc-400 font-mono">Matched at +184 ms</span>
                </div>
              </div>

              <!-- Bottom Waveform Sync Card -->
              <div class="space-y-2 bg-zinc-900/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shadow-inner">
                <div class="flex items-center justify-between text-[8px] uppercase tracking-wider font-mono">
                  <span class="text-zinc-400 font-bold">Camera Audio vs Studio Track</span>
                  <span class="text-red-400 font-black">Aligned</span>
                </div>
                <div class="h-2 bg-zinc-800 rounded-full overflow-hidden flex items-center p-0.5">
                  <div class="h-full w-3/4 bg-red-600 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Floating proof chips (Framer Tier overlapping elements) -->
          <div class="absolute -top-4 -left-2 bg-white/95 border border-zinc-200/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl -rotate-4 transition-transform hover:scale-105">
            <div class="text-[8px] text-zinc-500 font-black uppercase tracking-widest">Auto Sync</div>
            <div class="text-xs font-black text-red-600 flex items-center gap-1.5">
              <Icon name="lucide:check-circle-2" class="w-3.5 h-3.5" />
              <span>Sample Accurate</span>
            </div>
          </div>

          <div class="absolute -bottom-4 -right-2 bg-white/95 border border-zinc-200/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl rotate-4 transition-transform hover:scale-105">
            <div class="text-[8px] text-zinc-500 font-black uppercase tracking-widest">Export</div>
            <div class="text-xs font-black text-zinc-950 flex items-center gap-1.5">
              <Icon name="lucide:smartphone" class="w-3.5 h-3.5 text-red-600" />
              <span>9:16 Reels & Shorts</span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- ── Trust Strip Below Hero ────────────────────────────────────────────── -->
    <section class="border-y border-zinc-200/80 bg-white py-6">
      <div class="container mx-auto px-6">
        <div class="flex flex-wrap items-center justify-center gap-y-3 gap-x-8 sm:gap-x-12 text-xs font-black uppercase tracking-wider text-zinc-600">
          <div class="flex items-center gap-2">
            <Icon name="lucide:check" class="w-4 h-4 text-red-600" />
            <span>Automatic Alignment</span>
          </div>
          <div class="flex items-center gap-2">
            <Icon name="lucide:check" class="w-4 h-4 text-red-600" />
            <span>Trim & Export</span>
          </div>
          <div class="flex items-center gap-2">
            <Icon name="lucide:check" class="w-4 h-4 text-red-600" />
            <span>Built for Performance Clips</span>
          </div>
          <div class="flex items-center gap-2">
            <Icon name="lucide:check" class="w-4 h-4 text-red-600" />
            <span>Temporary Media Handling</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Workflow Section ("How it Works") ─────────────────────────────────── -->
    <section id="how-it-works" class="container mx-auto px-6 py-24 z-10 relative">
      <div class="max-w-5xl mx-auto space-y-16">
        <div class="text-center space-y-3">
          <span class="text-[10px] font-black uppercase tracking-[0.35em] text-red-600">
            THE SHORTCUT TO A CLEAN PERFORMANCE CLIP
          </span>
          <h2 class="text-3xl sm:text-5xl font-black text-zinc-950 tracking-tighter">
            From two recordings to <span class="font-serif italic font-normal text-red-600">one finished video.</span>
          </h2>
          <p class="text-base text-zinc-600 max-w-lg mx-auto font-medium">
            Three simple steps replace hours of timeline syncing.
          </p>
        </div>

        <!-- 3-Step Sequence -->
        <div class="grid md:grid-cols-3 gap-8 relative">
          <!-- Step 1 -->
          <div class="bg-white border border-zinc-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 space-y-5 relative">
            <div class="w-12 h-12 rounded-2xl bg-zinc-950 text-white font-mono font-black text-base flex items-center justify-center shadow-md">
              01
            </div>
            <div class="space-y-2">
              <h3 class="text-lg font-black text-zinc-950 tracking-tight">Upload both recordings</h3>
              <p class="text-xs text-zinc-600 leading-relaxed font-medium">
                Add your phone performance video and clean studio audio track from your DAW.
              </p>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="bg-white border border-zinc-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 space-y-5 relative">
            <div class="w-12 h-12 rounded-2xl bg-red-600 text-white font-mono font-black text-base flex items-center justify-center shadow-md">
              02
            </div>
            <div class="space-y-2">
              <h3 class="text-lg font-black text-zinc-950 tracking-tight">AutoReel finds the match</h3>
              <p class="text-xs text-zinc-600 leading-relaxed font-medium">
                AutoReel compares the shared performance audio and aligns the tracks automatically.
              </p>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="bg-white border border-zinc-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 space-y-5 relative">
            <div class="w-12 h-12 rounded-2xl bg-zinc-950 text-white font-mono font-black text-base flex items-center justify-center shadow-md">
              03
            </div>
            <div class="space-y-2">
              <h3 class="text-lg font-black text-zinc-950 tracking-tight">Export the finished clip</h3>
              <p class="text-xs text-zinc-600 leading-relaxed font-medium">
                Trim the start and end of the result if needed, then download a ready-to-post video.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Product Differentiation Section ("Skip the Editor Timeline") ─────── -->
    <section class="bg-white border-y border-zinc-200/80 py-24">
      <div class="container mx-auto px-6 max-w-5xl space-y-16">
        <div class="grid lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6 space-y-6">
            <span class="text-[10px] font-black uppercase tracking-[0.35em] text-red-600">
              PURPOSE-BUILT UTILITY
            </span>
            <h2 class="text-3xl sm:text-5xl font-black text-zinc-950 tracking-tighter leading-tight">
              Skip the <span class="font-serif italic font-normal text-red-600">editor timeline.</span>
            </h2>
            <p class="text-base text-zinc-600 leading-relaxed font-medium">
              Most creators do not need another full video editor. They need the clean recording from their DAW to match the performance they filmed on their phone. AutoReel is built for that one job.
            </p>
          </div>

          <div class="lg:col-span-6 space-y-4">
            <!-- Manual NLE Card -->
            <div class="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-5 space-y-3">
              <div class="flex items-center justify-between text-xs font-black uppercase tracking-wider text-zinc-400">
                <span>Traditional Desktop NLE</span>
                <span class="text-zinc-500 font-mono">5 Steps · Manual Dragging</span>
              </div>
              <p class="text-xs text-zinc-600 leading-relaxed font-medium">
                Open editor → Import both files → Zoom waveform → Drag & check repeatedly → Render export
              </p>
            </div>

            <!-- AutoReel Card -->
            <div class="bg-zinc-950 border border-zinc-900 text-white rounded-2xl p-5 space-y-3 shadow-xl">
              <div class="flex items-center justify-between text-xs font-black uppercase tracking-wider text-red-400">
                <span class="flex items-center gap-1.5">
                  <Icon name="lucide:sparkles" class="w-4 h-4" />
                  AutoReel Workflow
                </span>
                <span class="text-zinc-300 font-mono">Automatic · 4 Seconds</span>
              </div>
              <p class="text-xs text-zinc-300 leading-relaxed font-medium">
                Upload → Auto-sync → Trim → Export
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Features Bento Grid Section ──────────────────────────────────────── -->
    <section id="features" class="container mx-auto px-6 py-24 z-10 relative">
      <div class="max-w-5xl mx-auto space-y-14">
        <div class="text-center space-y-3">
          <span class="text-[10px] font-black uppercase tracking-[0.35em] text-red-600">STUDIO CRAFT</span>
          <h2 class="text-3xl sm:text-5xl font-black text-zinc-950 tracking-tighter">
            Engineered for <span class="font-serif italic font-normal text-red-600">Musicians</span>
          </h2>
          <p class="text-base text-zinc-600 max-w-xl mx-auto font-medium">
            AutoReel replaces complex desktop timeline editors with a streamlined workspace built specifically for performance reels.
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-6 pt-2">
          <!-- Card 1 -->
          <div class="group bg-white border border-zinc-200/80 rounded-3xl p-8 shadow-xs hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            <div class="w-12 h-12 bg-zinc-950 rounded-2xl flex items-center justify-center text-white group-hover:bg-red-600 transition-colors mb-6 shadow-md">
              <Icon name="lucide:waves" class="w-6 h-6" />
            </div>
            <h3 class="text-lg font-black text-zinc-950 mb-2.5 tracking-tight">Automated Alignment</h3>
            <p class="text-xs text-zinc-600 leading-relaxed font-medium">
              AutoReel analyzes your camera video audio and DAW master track to detect exact sync points automatically.
            </p>
          </div>

          <!-- Card 2 -->
          <div class="group bg-white border border-zinc-200/80 rounded-3xl p-8 shadow-xs hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            <div class="w-12 h-12 bg-zinc-950 rounded-2xl flex items-center justify-center text-white group-hover:bg-red-600 transition-colors mb-6 shadow-md">
              <Icon name="lucide:sliders-horizontal" class="w-6 h-6" />
            </div>
            <h3 class="text-lg font-black text-zinc-950 mb-2.5 tracking-tight">Tactile Waveforms</h3>
            <p class="text-xs text-zinc-600 leading-relaxed font-medium">
              Prefer manual control? Nudge high-resolution audio waveforms left or right with millisecond precision.
            </p>
          </div>

          <!-- Card 3 -->
          <div class="group bg-white border border-zinc-200/80 rounded-3xl p-8 shadow-xs hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            <div class="w-12 h-12 bg-zinc-950 rounded-2xl flex items-center justify-center text-white group-hover:bg-red-600 transition-colors mb-6 shadow-md">
              <Icon name="lucide:crop" class="w-6 h-6" />
            </div>
            <h3 class="text-lg font-black text-zinc-950 mb-2.5 tracking-tight">Social Presets</h3>
            <p class="text-xs text-zinc-600 leading-relaxed font-medium">
              Format your video for Instagram & TikTok with 9:16 vertical crop options and instant video export.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Credibility & Trust Section ──────────────────────────────────────── -->
    <section class="bg-white border-t border-zinc-200/80 py-20">
      <div class="container mx-auto px-6 max-w-5xl space-y-12">
        <div class="text-center space-y-3">
          <span class="text-[10px] font-black uppercase tracking-[0.35em] text-red-600">TRUSTED WORKFLOW</span>
          <h2 class="text-3xl sm:text-4xl font-black text-zinc-950 tracking-tighter">
            Transparent & <span class="font-serif italic font-normal text-red-600">Temporary</span>
          </h2>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-zinc-950">No Timeline Required</h4>
            <p class="text-xs text-zinc-600 font-medium leading-relaxed">
              No manual keyframing or complex video tracks to manage.
            </p>
          </div>

          <div class="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-zinc-950">Phone Video + DAW Audio</h4>
            <p class="text-xs text-zinc-600 font-medium leading-relaxed">
              Works with standard MP4/MOV recordings and WAV/MP3 studio files.
            </p>
          </div>

          <div class="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-zinc-950">Manual Offset Nudge</h4>
            <p class="text-xs text-zinc-600 font-medium leading-relaxed">
              Tactile millisecond nudge controls if you want exact manual adjustment.
            </p>
          </div>

          <div class="p-5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-zinc-950">Temporary Media Storage</h4>
            <p class="text-xs text-zinc-600 font-medium leading-relaxed">
              Uploaded files are processed temporarily for your session and scheduled for retention deletion.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Final CTA Section ────────────────────────────────────────────────── -->
    <section class="bg-zinc-950 text-white py-24 relative overflow-hidden">
      <div class="container mx-auto px-6 max-w-4xl text-center space-y-8 relative z-10">
        <span class="text-[10px] font-black uppercase tracking-[0.35em] text-red-500 bg-red-950/60 border border-red-800/80 px-4 py-1.5 rounded-full inline-block">
          READY WHEN YOU ARE
        </span>

        <h2 class="text-4xl sm:text-6xl font-black tracking-tighter leading-tight">
          Your performance. <br />
          <span class="font-serif italic font-normal text-red-500">Your studio sound.</span>
        </h2>

        <p class="text-base sm:text-lg text-zinc-400 max-w-lg mx-auto font-medium">
          Stop dragging clips around a timeline just to find the right sync point.
        </p>

        <div class="pt-4 space-y-3">
          <NuxtLink
            to="/upload"
            class="group relative inline-flex bg-white hover:bg-red-600 text-zinc-950 hover:text-white font-black px-10 py-5 rounded-full text-xs tracking-widest uppercase transition-all duration-300 shadow-2xl hover:scale-105 active:scale-95 items-center gap-3"
          >
            <span>Enter Studio Workspace</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </NuxtLink>

          <p class="text-xs text-zinc-500 font-mono pt-2">
            Currently free during public beta.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
