<script setup lang="ts">
import contents from '../../data/contents.json'

// A link in the text. To a page that changes with the machine, it goes to the reader's own.
const props = defineProps<{ to: string }>()
const { machine } = useChoices()
const perMachine = new Set(contents.flatMap((s) => s.pages as { path?: string; machines?: boolean }[]).filter((p) => p.machines).map((p) => p.path))
const target = computed(() => (perMachine.has(props.to.split('#')[0]) ? `/${machine.value}${props.to}` : props.to))
// The printable cards are files of their own, not pages of this site.
const file = computed(() => /\.(html|pdf|png|jpg)([#?]|$)/.test(props.to))
</script>

<template>
  <a v-if="file" :href="to"><slot /></a>
  <NuxtLink v-else :to="target"><slot /></NuxtLink>
</template>
