<script setup lang="ts">
import font from '../../../data/lcd-font.json'

// The KIM's two-line display, dot for dot, in the KIMulator's colors. 16 characters of 5 x 8 dots, with a gap between.
const props = defineProps<{ top: string; bottom: string; caption?: string }>()

const cells: string[] = []
const lit: string[] = []
;[props.top, props.bottom].forEach((text, row) => {
  if (text.length !== 16) throw new Error(`The KIM's display is 16 characters wide, and "${text}" is ${text.length}`)
  ;[...text].forEach((character, column) => {
    const bits = (font as Record<string, number[]>)[character]!
    cells.push(`M${column * 6} ${row * 9}h5v8h-5z`)
    bits.forEach((byte, x) => {
      for (let y = 0; y < 8; y++) if (byte & (0x80 >> y)) lit.push(`M${column * 6 + x} ${row * 9 + y}h.75v.75h-.75z`)
    })
  })
})
const dots = useId()
</script>

<template>
  <figure class="lcd">
    <svg viewBox="-3.125 -3.125 101 23" role="img" :aria-label="`The display: ${top} ${bottom}`">
      <defs><pattern :id="dots" width="1" height="1" patternUnits="userSpaceOnUse"><rect width=".75" height=".75" fill="#8aa33b" /></pattern></defs>
      <rect x="-3.125" y="-3.125" width="101" height="23" rx="2" fill="#afc85a" />
      <path :d="cells.join('')" :fill="`url(#${dots})`" />
      <path :d="lit.join('')" fill="#101b04" />
    </svg>
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>
