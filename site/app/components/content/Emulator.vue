<script setup lang="ts">
import emulator from '../../../../data/emulator.json'

// A machine on the page. Nothing loads until it is pressed. A program starts by itself, unless the page says run: false.
// It runs the BIOS the reader has chosen, or the one its program or page is for, which modules/markdown.ts puts in bios.
const props = withDefaults(
  defineProps<{ sample?: string; cart?: string; label?: string; caption?: string; type?: string; sound?: boolean; run?: boolean; bios?: string }>(),
  // Left out, a Boolean would be false.
  { run: true },
)
const choices = useChoices()
const bios = computed(() => Number(props.bios ?? choices.bios.value))
const src = ref('')
const card = computed(() => (bios.value === 1 ? 'tms9918a' : emulator.card))

async function start() {
  const query = new URLSearchParams({ vdp: card.value })
  if (props.sample) {
    const { default: embeds } = await import('../../../../data/embeds.json')
    query.set('prg64', (embeds.programs as Record<string, { prg64: string }>)[props.sample]!.prg64)
  }
  if (props.cart) query.set('cart', props.cart)
  const typed = props.type ?? (props.sample && props.run ? 'RUN\r' : '')
  if (typed) query.set('autotype', typed)
  if (props.sound) query.set('muted', '0')
  query.set('origins', location.origin)
  src.value = `${emulator.web.frame}?${query}`
}
watch(bios, () => (src.value = ''))
</script>

<template>
  <figure class="emulator">
    <div data-pagefind-ignore class="emulator-frame" :style="{ aspectRatio: `${emulator.frame.width} / ${emulator.frame.height}` }">
      <iframe v-if="src" :src="src" :title="caption ?? label ?? 'The emulator'" :allow="emulator.frame.allow" />
      <button v-else type="button" class="btn" @click="start">{{ label ?? (sample ? 'Run this program' : 'Start the machine') }}</button>
    </div>
    <figcaption>{{ caption }} <a :href="`${emulator.web.app}?vdp=${card}`">Open the full emulator</a></figcaption>
  </figure>
</template>
