<script setup lang="ts">
import machines from '../../data/machines.json'

const { machine, setMachine } = useChoices()
const route = useRoute()

// On a page that changes with the machine, each item is that page for the machine. Anywhere else it is where the
// machine's own pages begin, and with a script it only changes the choice.
const rest = computed(() => {
  const [, first, ...others] = route.path.split('/')
  return isMachine(first) ? `/${others.join('/')}` : null
})
async function choose(id: MachineId) {
  setMachine(id)
  if (rest.value) await navigateTo(`/${id}${rest.value}`)
}
</script>

<template>
  <div class="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 px-[5%] py-3 backdrop-blur-sm">
    <div role="radiogroup" aria-label="Your machine" class="segmented mx-auto grid grid-cols-5 sm:flex sm:w-fit" @keydown="onArrow">
      <a
        v-for="id in machines.order as MachineId[]"
        :key="id"
        :href="`/${id}${rest ?? '/setting-up'}`"
        role="radio"
        :aria-checked="id === machine"
        :aria-label="`${machines.names[id].name}, ${machines.names[id].full}`"
        :tabindex="id === machine ? 0 : -1"
        :data-choice="id"
        @click.exact.prevent="choose(id)"
      >{{ machines.names[id].name }}</a>
    </div>
  </div>
</template>
