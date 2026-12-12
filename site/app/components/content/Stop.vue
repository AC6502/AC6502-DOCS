<script setup lang="ts">
// One stop of the ::tour around it: the title names the point it belongs to.
import type { Ref } from 'vue'

type Point = { id: string; title: string; closeup: { file: string; widths: number[]; width: number; height: number; alt: string } }
const props = defineProps<{ title: string }>()
const { stops, at, choose } = inject('tour') as { stops: Ref<Point[]>; at: Ref<number>; choose: (n: number) => void }
const n = computed(() => stops.value.findIndex((stop) => stop.title === props.title))
const stop = computed(() => stops.value[n.value]!)
const picture = (width: number) => `/images/${stop.value.closeup.file}-${width}.webp`
</script>

<template>
  <section :id="stop.id" role="tabpanel" :aria-labelledby="`point-${stop.id}`" class="stop" :class="{ chosen: n === at }">
    <div class="stop-bar">
      <h3 :id="undefined"><span class="stop-number">{{ n + 1 }}</span> {{ title }}</h3>
      <div class="stop-onward" data-pagefind-ignore>
        <button type="button" aria-label="Previous stop" @click="choose(n - 1)">←</button>
        <button type="button" aria-label="Next stop" @click="choose(n + 1)">→</button>
      </div>
    </div>
    <div class="stop-text">
      <img
        :src="picture(1200)"
        :srcset="stop.closeup.widths.map((width) => `${picture(width)} ${width}w`).join(', ')"
        sizes="(width < 40rem) 90vw, 370px"
        :width="stop.closeup.width"
        :height="stop.closeup.height"
        :alt="stop.closeup.alt"
        loading="lazy"
        decoding="async"
      >
      <slot />
    </div>
  </section>
</template>
