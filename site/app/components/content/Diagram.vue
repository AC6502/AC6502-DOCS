<script setup lang="ts">
// A drawing from docs/.vitepress/diagrams. If app/assets/diagrams has one by the same name, that is the drawing for
// BIOS 1.x, and the page shows the one for the BIOS the reader has chosen.
type Drawings = Record<string, () => Promise<string>>
const drawings = import.meta.glob('../../../../docs/.vitepress/diagrams/*.svg', { query: '?raw', import: 'default' }) as Drawings
const drawings1 = import.meta.glob('../../assets/diagrams/*.svg', { query: '?raw', import: 'default' }) as Drawings
const props = defineProps<{ name: string; caption?: string }>()
const load = drawings[`../../../../docs/.vitepress/diagrams/${props.name}.svg`]
if (!load) throw new Error(`There is no drawing called "${props.name}"`)
const { data: svg } = await useAsyncData(`diagram:${props.name}`, async () => ({
  two: await load(),
  one: await drawings1[`../../assets/diagrams/${props.name}.svg`]?.(),
}))
</script>

<template>
  <figure>
    <div :data-only="svg?.one ? 2 : undefined" class="drawing" v-html="svg?.two" />
    <div v-if="svg?.one" data-only="1" class="drawing" v-html="svg.one" />
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>
