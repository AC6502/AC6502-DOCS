<script setup lang="ts">
// ac6502.org's tour of a machine: its top-down picture, with a numbered point for each ::stop. The points and the
// pictures are copies of ac6502.org's (data/tours.json, public/images/tour/); the text of each stop is this guide's.
// With a script one stop shows at a time, and an address such as /ace/the-machine#sound opens its stop.
import tours from '../../../data/tours.json'

const props = defineProps<{ machine: MachineId }>()
const tour = computed(() => tours[props.machine])
const stops = computed(() => tour.value.stops.map((stop) => ({ ...stop, id: slugify(stop.title) })))
const at = ref(0)
provide('tour', { stops, at, choose })

function choose(n: number, focus = false) {
  at.value = (n + stops.value.length) % stops.value.length
  if (focus) nextTick(() => document.getElementById(`point-${stops.value[at.value]!.id}`)?.focus())
}
function onKey(event: KeyboardEvent) {
  const to = { ArrowRight: at.value + 1, ArrowDown: at.value + 1, ArrowLeft: at.value - 1, ArrowUp: at.value - 1, Home: 0, End: stops.value.length - 1 }[event.key]
  if (to === undefined) return
  event.preventDefault()
  choose(to, true)
}

const route = useRoute()
function fromAddress(scroll: boolean) {
  const n = stops.value.findIndex((stop) => `#${stop.id}` === route.hash)
  if (n < 0) return
  choose(n)
  if (scroll) nextTick(() => document.getElementById(stops.value[n]!.id)?.scrollIntoView())
}
onMounted(() => fromAddress(true))
watch(() => route.hash, () => fromAddress(true))

const picture = (width: number) => `/images/${tour.value.image.file}-${width}.webp`
// On a phone the picture is cropped to the machine, so the points don't touch.
const crop = computed(() => {
  const [x0, y0, x1, y1] = tour.value.box as [number, number, number, number]
  const [w, h] = [x1 - x0, y1 - y0]
  return {
    '--crop-ratio': `${w * tour.value.image.width} / ${h * tour.value.image.height}`,
    '--crop-w': `${100 / w}%`,
    '--crop-h': `${100 / h}%`,
    '--crop-x': `${(-100 * x0) / w}%`,
    '--crop-y': `${(-100 * y0) / h}%`,
  }
})
</script>

<template>
  <div class="tour">
    <div class="tour-frame" :style="crop">
      <div class="tour-zoom">
        <img
          :src="picture(1600)"
          :srcset="tour.image.widths.map((width) => `${picture(width)} ${width}w`).join(', ')"
          sizes="(width < 40rem) 115vw, 800px"
          :width="tour.image.width"
          :height="tour.image.height"
          :alt="tour.image.alt"
          decoding="async"
        >
        <div role="tablist" aria-label="Stops on the tour" data-pagefind-ignore>
          <button
            v-for="(stop, n) in stops"
            :id="`point-${stop.id}`"
            :key="stop.id"
            type="button"
            role="tab"
            :title="stop.title"
            :aria-label="stop.title"
            :aria-selected="n === at"
            :aria-controls="stop.id"
            :tabindex="n === at ? 0 : -1"
            :style="{ left: `${stop.x}%`, top: `${stop.y}%` }"
            @click="choose(n)"
            @keydown="onKey"
          >{{ n + 1 }}</button>
        </div>
      </div>
    </div>
    <slot />
  </div>
</template>
