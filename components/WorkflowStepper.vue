<script setup>
const props = defineProps({
  steps: { type: Array, required: true },
  current: { type: String, required: true },
})

const stepIndex = (id) => props.steps.findIndex((s) => s.id === id)
const currentIndex = computed(() => stepIndex(props.current))

function stepState(index) {
  if (index < currentIndex.value) return 'done'
  if (index === currentIndex.value) return 'active'
  return 'upcoming'
}
</script>

<template>
  <div class="w-full overflow-x-auto pb-2">
    <div class="flex items-center min-w-max gap-1">
      <template v-for="(step, index) in steps" :key="step.id">
        <div class="flex items-center gap-2 shrink-0">
          <div
            class="flex items-center gap-2 px-3 py-2 rounded-xl border transition-all"
            :class="{
              'bg-lime-950/30 border-lime-500/50 text-lime-300': stepState(index) === 'active',
              'bg-zinc-900 border-zinc-700 text-zinc-300': stepState(index) === 'done',
              'bg-zinc-950 border-zinc-800 text-zinc-600': stepState(index) === 'upcoming',
            }"
          >
            <div
              class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border"
              :class="{
                'bg-lime-400 text-zinc-950 border-lime-300': stepState(index) === 'active',
                'bg-zinc-800 text-lime-400 border-zinc-700': stepState(index) === 'done',
                'bg-zinc-900 text-zinc-600 border-zinc-800': stepState(index) === 'upcoming',
              }"
            >
              <Icon v-if="stepState(index) === 'done'" name="lucide:check" class="w-3.5 h-3.5" />
              <span v-else>{{ index + 1 }}</span>
            </div>
            <span class="text-xs font-semibold whitespace-nowrap">{{ step.label }}</span>
          </div>
        </div>
        <div
          v-if="index < steps.length - 1"
          class="w-6 h-px shrink-0"
          :class="index < currentIndex ? 'bg-lime-500/50' : 'bg-zinc-800'"
        />
      </template>
    </div>
  </div>
</template>