<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  offset: {
    type: Number,
    default: 0
  }
})
const emit = defineEmits(['update:offset'])

const localOffset = ref(props.offset)

watch(() => props.offset, (val) => {
  localOffset.value = val
})

const updateOffset = (val) => {
  localOffset.value = val
  emit('update:offset', Number(val))
}
</script>

<template>
  <div class="bg-gray-800/60 rounded-xl p-6 shadow-lg flex flex-col items-center space-y-4">
    <div class="text-white font-semibold mb-2">Sync Offset</div>
    <div class="flex items-center space-x-4 w-full">
      <input
        type="range"
        min="-5000"
        max="5000"
        step="10"
        class="w-full accent-cyan-400"
        v-model="localOffset"
        @input="updateOffset($event.target.value)"
      />
      <input
        type="number"
        min="-5000"
        max="5000"
        step="10"
        class="w-24 bg-gray-900 text-cyan-300 rounded px-2 py-1 border border-cyan-700 focus:outline-none"
        v-model="localOffset"
        @input="updateOffset($event.target.value)"
      />
      <span class="text-gray-300">ms</span>
    </div>
    <div class="text-xs text-gray-400">Negative = audio starts before video, Positive = audio delayed</div>
  </div>
</template> 
