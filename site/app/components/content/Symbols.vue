<script setup lang="ts">
// The symbols on a cartridge's label, in their order: of="TMS or VDP, JOY or KEY, SID outline". The drawings are copies of
// AC6502-VCS's, in app/assets/symbols.
const drawings = import.meta.glob('../../assets/symbols/*.svg', { query: '?url&no-inline', import: 'default', eager: true }) as Record<string, string>
const props = defineProps<{ of: string }>()
const symbols = computed(() =>
  props.of.split(',').map((part) => {
    const file = part.trim()
    const src = drawings[`../../assets/symbols/${file}.svg`]
    if (!src) throw new Error(`There is no cartridge symbol called "${file}"`)
    const name = file.replace(/ outline$/, '')
    const wide = name.split(' or ').length
    return { file, src, wide, alt: file === name ? `Needs ${name}` : `Uses ${name} if it's fitted` }
  }),
)
</script>

<template>
  <span class="symbols"><img v-for="s in symbols" :key="s.file" :src="s.src" :alt="s.alt" :title="s.alt" :width="44 * s.wide" height="44" decoding="async"></span>
</template>
