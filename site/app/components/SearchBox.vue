<script setup lang="ts">
// The search. Pagefind makes its index from the finished pages (npm run generate), and the browser fetches only the
// parts of it a search needs. A page with one address for each machine is found once, for the reader's own machine, or
// for another, with its name, if only that one has the answer.
import machines from '../../data/machines.json'

type Section = { title: string; url: string; excerpt: string; locations: number[] }
type Found = { url: string; machine?: string; meta: { title: string; bios?: string }; excerpt: string; sub_results: Section[] }
type Answer = { results: { data: () => Promise<Found> }[] }
type Pagefind = {
  options: (options: object) => Promise<void>
  search: (text: string, options: object) => Promise<Answer>
  debouncedSearch: (text: string, options: object, wait: number) => Promise<Answer | null>
}

const { machine } = useChoices()
const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const text = ref('')
const found = shallowRef<Found[]>([])
const status = ref('')
let pagefind: Pagefind | undefined

async function open() {
  dialog.value?.showModal()
  input.value?.select()
  if (pagefind) return
  try {
    pagefind = (await import(/* @vite-ignore */ `${location.origin}/pagefind/pagefind.js`)) as Pagefind
    await pagefind.options({ excerptLength: 24 })
    search()
  } catch {
    status.value = "The search couldn't be loaded."
  }
}

const plain = (words: string) => words.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
// Without a Kernal call's address or a section's BIOS tag.
const heading = (title: string) => plain(title.replace(/ (\$[0-9A-F]{4}|BIOS \d\.x)$/, ''))
const address = (url: string) => url.replace(/\.html(?=#|$)/, '')
async function search() {
  if (!pagefind) return
  if (!text.value.trim()) {
    found.value = []
    status.value = ''
    return
  }
  const words = text.value.replace(/[$?]/g, ' ') // the index has $A000 as a000, and LEFT$ as left
  const own = await pagefind.debouncedSearch(words, { filters: { machine: { any: ['all', machine.value] } } }, 120)
  if (!own) return // a later letter has started another search
  // A page with a heading that is exactly what was asked for, as a keyword or a Kernal call has, comes first.
  const near = await Promise.all(own.results.slice(0, 24).map((result) => result.data()))
  const named = near.filter((page) => [page.meta, ...page.sub_results].some(({ title }) => heading(title) === plain(text.value)))
  const pages = [...new Set([...named, ...near])].slice(0, 10)
  const others = machines.order.filter((id) => id !== machine.value)
  const rest = await pagefind.search(words, { filters: { machine: { any: others } } })
  const about = (page: Found) => page.url.split('/').slice(2).join('/')
  const have = new Set(pages.filter((page) => page.url.startsWith(`/${machine.value}`)).map(about))
  for (const page of await Promise.all(rest.results.slice(0, 8).map((result) => result.data()))) {
    if (have.has(about(page))) continue
    have.add(about(page))
    pages.push({ ...page, machine: machines.names[page.url.split(/[/.]/)[1] as MachineId].name })
  }
  found.value = pages
  const count = Math.max(own.results.length, pages.length)
  status.value = count ? `${count} ${count === 1 ? 'page' : 'pages'}` : `Nothing found for “${text.value}”`
}
watch([text, machine], search)

// A page's own opening comes back as a section without a heading, and the page's line already shows that.
// Of the others, the ones with the words in their heading come first, then the ones that have them most.
function sections(page: Found) {
  const asked = plain(text.value)
  const rank = ({ title, locations }: Section) => {
    const name = heading(title)
    return (name === asked ? 1000 : ` ${name} `.includes(` ${asked} `) ? 500 : 0) + locations.length
  }
  return page.sub_results.filter((section) => section.url.includes('#')).sort((a, b) => rank(b) - rank(a)).slice(0, 3)
}

function go(event: MouseEvent, url: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return
  event.preventDefault()
  dialog.value?.close()
  router.push(address(url))
}
function onArrow(event: KeyboardEvent) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  const stops = [input.value, ...(dialog.value?.querySelectorAll<HTMLElement>('ol a') ?? [])]
  stops[Math.min(stops.length - 1, Math.max(0, stops.indexOf(document.activeElement as HTMLElement) + step))]?.focus()
}
function first() {
  const page = found.value[0]
  if (!page) return
  dialog.value?.close()
  router.push(address(page.url))
}

function onKey(event: KeyboardEvent) {
  const typing = (event.target as HTMLElement).closest?.('input, textarea, [contenteditable]')
  if ((event.key === '/' && !typing) || (event.key === 'k' && (event.metaKey || event.ctrlKey))) {
    event.preventDefault()
    open()
  }
}
onMounted(() => addEventListener('keydown', onKey))
onUnmounted(() => removeEventListener('keydown', onKey))
</script>

<template>
  <div class="search">
    <button type="button" class="search-open" aria-haspopup="dialog" @click="open">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.75" /><path d="m10 10 4.5 4.5" /></svg>
      Search <kbd aria-hidden="true">/</kbd>
    </button>
    <dialog ref="dialog" aria-label="Search" @click.self="dialog?.close()" @keydown="onArrow" @keydown.esc.prevent="dialog?.close()">
      <div class="search-bar">
        <input
          ref="input"
          v-model="text"
          type="search"
          placeholder="Search the guide"
          aria-label="Search the guide"
          autocomplete="off"
          spellcheck="false"
          @keydown.enter.prevent="first"
        >
        <button type="button" @click="dialog?.close()">Close</button>
      </div>
      <p role="status" class="search-status">{{ status }}</p>
      <ol v-if="found.length">
        <li v-for="page in found" :key="page.url">
          <a :href="address(page.url)" class="search-page" @click="go($event, page.url)">
            <strong>{{ page.meta.title }}</strong> <BiosTag v-if="page.meta.bios" :v="Number(page.meta.bios)" /> <em v-if="page.machine">for the {{ page.machine }}</em>
            <!-- Pagefind's own text, with the words found in <mark> -->
            <span v-if="!sections(page).length" v-html="page.excerpt" />
          </a>
          <a v-for="section in sections(page)" :key="section.url" :href="address(section.url)" class="search-section" @click="go($event, section.url)">
            <b>{{ section.title }}</b><span v-html="section.excerpt" />
          </a>
        </li>
      </ol>
    </dialog>
  </div>
</template>
