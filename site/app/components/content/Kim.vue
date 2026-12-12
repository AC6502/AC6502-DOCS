<script setup lang="ts">
import kimulator from '../../../../data/kimulator.json'

// A KIM on the page. Nothing loads until it is pressed. It waits for ESC, as a real one does, unless keys has it pressed.
const props = defineProps<{ keys?: string; panels?: string; breadboard?: 'led-latch'; label?: string; caption?: string }>()
const src = ref('')

function start() {
  const query = new URLSearchParams()
  if (props.breadboard) query.set('breadboard', props.breadboard)
  if (props.panels) query.set('panels', props.panels)
  if (props.keys) query.set('keys', props.keys)
  query.set('origins', location.origin)
  src.value = `${kimulator.web.frame}?${query}`
}
</script>

<template>
  <figure class="emulator">
    <div data-pagefind-ignore class="emulator-frame" :class="{ upright: panels === 'lcd,keys' }" :style="{ aspectRatio: `${kimulator.frame.width} / ${kimulator.frame.height}` }">
      <iframe v-if="src" :src="src" :title="caption ?? label ?? 'The KIMulator'" :allow="kimulator.frame.allow" />
      <button v-else type="button" class="btn" @click="start">{{ label ?? 'Start the KIM' }}</button>
    </div>
    <figcaption>{{ caption }} <a :href="kimulator.web.app">Open the full KIMulator</a></figcaption>
  </figure>
</template>
