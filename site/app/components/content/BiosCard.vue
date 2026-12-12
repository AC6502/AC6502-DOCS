<script setup lang="ts">
const props = defineProps<{ v: string; title: string }>()
const { bios, setBios } = useChoices()
// Two cards can have the same BIOS, so remember which was pressed.
const pressed = useState<string | null>('card', () => null)
const el = ref<HTMLElement>()
const checked = ref(false)
function look() {
  const cards = [...(el.value?.parentElement?.querySelectorAll<HTMLElement>(`[data-choice="${bios.value}"]`) ?? [])]
  checked.value = (cards.find((c) => c.dataset.title === pressed.value) ?? cards[0]) === el.value
}
onMounted(look)
watch([bios, pressed], look)
function choose() {
  pressed.value = props.title
  setBios(Number(props.v))
}
</script>

<template>
  <button ref="el" type="button" role="radio" :aria-checked="checked" :tabindex="checked ? 0 : -1" :data-choice="v" :data-title="title" @click="choose">
    <strong>{{ title }}</strong>
    <span class="card-text"><slot mdc-unwrap="p" /></span>
    <BiosTag :v="v" />
  </button>
</template>
