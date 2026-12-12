<script setup lang="ts">
// One side of a switch. The build puts the two sides in a BiosSwitch.
defineProps<{ v: string }>()
</script>

<template>
  <div class="bios-text" :data-only="v">
    <p class="bios-label display">BIOS {{ v }}.x</p>
    <slot />
  </div>
</template>
