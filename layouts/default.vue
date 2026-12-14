<script setup>
import { computed } from 'vue'

const route = useRoute()
const isHomePage = computed(() => route.path === '/')
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#FAFAFA] text-zinc-900 font-sans selection:bg-zinc-950 selection:text-white">
    <!-- Header (Homepage Only) -->
    <header
      v-if="isHomePage"
      class="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-xl border-b border-zinc-200/80 transition-all duration-300"
    >
      <div class="container mx-auto px-6 py-3.5 flex items-center justify-between">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-3 group">
          <div class="w-9 h-9 bg-zinc-950 rounded-xl flex items-center justify-center text-white group-hover:bg-red-600 group-hover:scale-105 shadow-md transition-all duration-300">
            <Icon name="lucide:waves" class="w-5 h-5" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xl font-black text-zinc-950 tracking-tight group-hover:text-red-600 transition-colors">AutoReel</span>
            <span class="text-[10px] font-black uppercase tracking-widest text-white bg-zinc-950 px-2.5 py-0.5 rounded-full">Studio</span>
          </div>
        </NuxtLink>

        <!-- Header Actions -->
        <div class="flex items-center gap-5 sm:gap-7">
          <a
            href="#how-it-works"
            class="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-950 transition-colors hidden sm:inline-block"
          >
            How It Works
          </a>

          <a
            href="#features"
            class="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-950 transition-colors hidden sm:inline-block"
          >
            Features
          </a>

          <NuxtLink
            to="/upload"
            class="group relative bg-zinc-950 hover:bg-red-600 text-white font-black px-5 sm:px-6 py-2.5 rounded-full text-xs uppercase tracking-widest transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <span>Launch Studio</span>
            <Icon name="lucide:arrow-right" class="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Main Workspace / Page Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer (Homepage Only) -->
    <footer v-if="isHomePage" class="bg-white border-t border-zinc-200/80 text-zinc-900 py-12">
      <div class="container mx-auto px-6 space-y-8">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-zinc-200/80">
          <!-- Logo & Description -->
          <div class="space-y-2 max-w-md">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-zinc-950 rounded-xl flex items-center justify-center text-white">
                <Icon name="lucide:waves" class="w-4 h-4" />
              </div>
              <span class="text-base font-black tracking-tight text-zinc-950">AutoReel Studio</span>
              <span class="text-[9px] font-black uppercase tracking-widest text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">Public Beta</span>
            </div>
            <p class="text-xs text-zinc-500 font-medium leading-relaxed">
              Audio-video synchronization for performance clips. Built specifically to replace phone audio with clean studio recordings without traditional editor timelines.
            </p>
          </div>

          <!-- Quick Navigation -->
          <div class="flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-zinc-600">
            <a href="#how-it-works" class="hover:text-zinc-950 transition-colors">How It Works</a>
            <a href="#features" class="hover:text-zinc-950 transition-colors">Features</a>
            <NuxtLink
              to="/upload"
              class="inline-flex items-center gap-1.5 text-zinc-950 hover:text-red-600 font-black transition-colors"
            >
              <span>Launch Studio</span>
              <Icon name="lucide:arrow-right" class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-medium">
          <p>© 2026 AutoReel Studio. High-fidelity performance clip synchronization.</p>
          <p class="text-[11px] text-zinc-400">Uploaded media is processed temporarily for your session and scheduled for retention deletion.</p>
        </div>
      </div>
    </footer>
  </div>
</template> 
