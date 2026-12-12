<script setup lang="ts">
const drawings = import.meta.glob('../../../../docs/.vitepress/diagrams/*.svg', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>
const props = defineProps<{ name: string; caption?: string }>()
const load = drawings[`../../../../docs/.vitepress/diagrams/${props.name}.svg`]
if (!load) throw new Error(`There is no drawing called "${props.name}"`)
const { data: svg } = await useAsyncData(`diagram:${props.name}`, load)
</script>

<template>
  <figure><div v-html="svg" /><figcaption v-if="caption">{{ caption }}</figcaption></figure>
</template>
