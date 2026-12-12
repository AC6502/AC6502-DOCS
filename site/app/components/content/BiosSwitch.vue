<script setup lang="ts">
// Two versions of a passage. Both are in the page; <html data-bios> shows one, and with no script both show.
const { bios, setBios } = useChoices()

// Text above the switch changes length too, so keep what was pressed where it is.
async function choose(line: number, event: Event) {
  const button = event.currentTarget as HTMLElement
  const before = button.getBoundingClientRect().top
  setBios(line)
  await nextTick()
  window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' })
}
</script>

<template>
  <div class="bios">
    <div class="bios-bar" data-pagefind-ignore>
      <div role="radiogroup" aria-label="BIOS version" class="segmented" @keydown="onArrow">
        <button
          v-for="line in [2, 1]"
          :key="line"
          type="button"
          role="radio"
          :aria-checked="line === bios"
          :tabindex="line === bios ? 0 : -1"
          :data-choice="line"
          @click="choose(line, $event)"
        >BIOS {{ line }}.x</button>
      </div>
      <PageLink to="/first-power-on">Which do I have?</PageLink>
    </div>
    <slot />
  </div>
</template>
