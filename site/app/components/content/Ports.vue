<script setup lang="ts">
// What plugs into the machine: ac6502.org's drawing for it, copied to public/images/ports/.
defineProps<{ alt: string; caption?: string }>()
const { machine } = useChoices()
const route = useRoute()
const id = computed(() => (isMachine(route.path.split('/')[1]) ? route.path.split('/')[1] : machine.value))
</script>

<template>
  <figure class="ports"><img :src="`/images/ports/${id}.svg`" :alt="alt" decoding="async"><figcaption v-if="caption">{{ caption }}</figcaption></figure>
</template>
