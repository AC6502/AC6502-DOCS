import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import htmlTags from '@nuxtjs/mdc/runtime/parser/utils/html-tags-list'
import { kebabCase } from 'scule'
import contents from '../data/contents.json'
import machines from '../data/machines.json'
import tours from '../data/tours.json'
import { slugify, textOf, type Node } from '../app/utils/tree'
import { fact, tables } from './lib/tables'

// A block that is left open or closed with the wrong number of colons loses text without a word, so check them first.
function checkBlocks(id: string, body: string) {
  const open: { colons: string; line: number }[] = []
  let code = ''
  body.split('\n').forEach((text, n) => {
    const fence = text.match(/^ *(`{3,})/)?.[1]
    if (fence && !code) code = fence
    else if (fence && code && text.trim() === code) code = ''
    if (fence || code) return
    const [, colons, name] = text.match(/^ *(:{2,})([a-z][\w-]*)?/) ?? []
    if (!colons) return
    const outer = open.at(-1)
    if (name) {
      if (outer && colons.length >= outer.colons.length)
        throw new Error(`${id}, line ${n + 1}: a block inside another needs fewer colons than the one around it`)
      open.push({ colons, line: n + 1 })
    } else if (outer?.colons === colons) open.pop()
    else throw new Error(`${id}, line ${n + 1}: "${colons}" doesn't close the block from line ${outer?.line ?? '(none open)'}`)
  })
  if (open.length) throw new Error(`${id}: the block from line ${open[0]!.line} is never closed`)
}

// Two neighbors, ::bios{v="2"} and ::bios{v="1"}, are the two sides of one switch.
function pairBios(path: string, nodes: Node[]): Node[] {
  const out: Node[] = []
  for (let n = 0; n < nodes.length; n++) {
    const node = nodes[n]!
    if (typeof node === 'string') {
      out.push(node)
      continue
    }
    const [tag, props, ...children] = node
    if (tag !== 'bios') {
      out.push([tag, props, ...pairBios(path, children)])
      continue
    }
    const second = nodes[n + 1]
    if (typeof second !== 'object' || second[0] !== 'bios' || props.v !== '2' || second[1].v !== '1')
      throw new Error(`${path}: ::bios{v="2"} needs ::bios{v="1"} straight after it. For only one of them, tag its heading.`)
    out.push(['bios-switch', {}, node, second])
    n++
  }
  return out
}

// What Nuxt Content doesn't do for us: a listing taken from samples/, and headings that keep today's addresses.
export default defineNuxtModule({
  meta: { name: 'markdown' },
  setup(_options, nuxt) {
    const repository = resolve(nuxt.options.rootDir, '..')
    const made = tables(repository)
    const embeds = JSON.parse(readFileSync(join(repository, 'data/embeds.json'), 'utf8'))

    // <<< samples/basic/countdown.bas
    // puts the tested file in the page. With #name after it, only the lines between
    // "; #region name" and "; #endregion name" (REM in BASIC).
    nuxt.hook('content:file:beforeParse', ({ file }) => {
      if (!file.id.endsWith('.md')) return
      checkBlocks(file.id, file.body)
      file.body = file.body.replace(/^<<< +(samples\/\S+?)(?:#([\w-]+))? *$/gm, (_line, path: string, region?: string) => {
        const source = join(repository, path)
        if (!existsSync(source)) throw new Error(`${file.id}: there is no ${path}`)
        let code = readFileSync(source, 'utf8').trimEnd()
        if (region) {
          const lines = code.split('\n')
          const start = lines.findIndex((line) => line.trimEnd().endsWith(`#region ${region}`))
          const end = lines.findIndex((line) => line.trimEnd().endsWith(`#endregion ${region}`))
          if (start < 0 || end < start) throw new Error(`${file.id}: ${path} has no region "${region}"`)
          code = lines.slice(start + 1, end).join('\n')
        }
        return `\`\`\`${path.endsWith('.bas') ? 'basic' : 'asm'}\n${code}\n\`\`\``
      })
      // <<< table kernal-calls is one of the tables in lib/tables.ts, and {{ kernal.publishedSlots }} one value from data/.
      file.body = file.body.replace(/^<<< table ([\w-]+) *$/gm, (_line, name: string) => {
        if (!made[name]) throw new Error(`${file.id}: there is no table "${name}"`)
        return made[name]()
      })
      file.body = file.body.replace(/\{\{ ([\w-]+(?:\.[\w-]+)+) \}\}/g, (_all, path: string) => {
        const value = fact(repository, path)
        if (value === undefined) throw new Error(`${file.id}: data/ has no ${path}`)
        return value
      })
    })

    // A block with no component by its name is written out as an empty tag, without a word, so that is an error too.
    const blocks = new Set(
      readdirSync(join(nuxt.options.rootDir, 'app/components/content')).map((file) => kebabCase(file.replace('.vue', ''))),
    )
    const listed = new Map(
      contents.flatMap((s) => s.pages as { path?: string; bios?: number; machines?: boolean }[]).filter((p) => p.path).map((p) => [p.path, p]),
    )
    nuxt.hook('content:file:afterParse', ({ content }) => {
      const page = content as { path: string; bios?: number; body: { value: Node[] } }
      const entry = listed.get(page.path)
      if (!entry) throw new Error(`${page.path} isn't in data/contents.json`)
      if (entry.bios !== page.bios) throw new Error(`${page.path}: the page and data/contents.json differ on its BIOS`)

      page.body.value = pairBios(page.path, page.body.value)

      const visit = (node: Node, used: Set<string>) => {
        if (typeof node === 'string') return
        const [tag, props, ...children] = node
        if (!htmlTags.has(tag) && !blocks.has(kebabCase(tag)) && !['machine', 'binding', 'svg', 'path'].includes(tag))
          throw new Error(`${page.path}: there is no component for ::${tag}`)
        if (tag === 'emulator' && props.sample && !embeds.programs[props.sample])
          throw new Error(`${page.path}: data/embeds.json has no ${props.sample} (npm run embeds makes it)`)
        // A program for one BIOS line runs on it, and so does any machine on a page for one line. Elsewhere the reader chooses.
        const line = tag === 'emulator' && (embeds.programs[props.sample ?? '']?.bios ?? page.bios)
        if (line) props.bios = String(line)
        if (tag === 'symbols')
          for (const name of (props.of ?? '').split(','))
            if (!existsSync(join(nuxt.options.rootDir, 'app/assets/symbols', `${name.trim()}.svg`)))
              throw new Error(`${page.path}: there is no cartridge symbol "${name.trim()}"`)
        if (tag === 'tour') {
          const points = tours[props.machine as keyof typeof tours] as { stops: { title: string }[] } | undefined
          const want = points?.stops.map((stop) => stop.title).join(', ')
          const have = children.flatMap((child) => (typeof child !== 'string' && child[0] === 'stop' ? [child[1].title] : [])).join(', ')
          if (have !== want) throw new Error(`${page.path}: the ${props.machine} tour's stops are ${want}; the page has ${have}`)
          for (const stop of points!.stops) used.add(slugify(stop.title))
        }
        if (tag === 'binding' && props.value !== 'name') throw new Error(`${page.path}: {{ ${props.value} }} isn't anything`)
        if (/^h[2-6]$/.test(tag)) {
          // ## A heading {#its-address} keeps the address it gives.
          const last = node.at(-1)
          const given = typeof last === 'string' ? last.match(/ *\{#([\w-]+)\}$/) : null
          if (given) node[node.length - 1] = (last as string).slice(0, given.index)
          const slug = given?.[1] ?? slugify(textOf(node))
          let id = slug
          for (let n = 1; used.has(id); n++) id = `${slug}-${n}`
          used.add(id)
          props.id = id
        }
        // The parser drops any attribute that starts with "on" or that HTML already has a use for, so not only= or for=.
        if (tag === 'machine') {
          const named = (props.name ?? props.not ?? '').split(' ')
          if (!entry.machines || !named.every((id) => machines.order.includes(id)))
            throw new Error(`${page.path}: ::machine needs name="…" or not="…", and "machines" in data/contents.json`)
        }
        // Two machines' texts are never on one page, so each can have the same heading.
        const scope = tag === 'machine' ? new Set(used) : used
        children.forEach((child) => visit(child, scope))
      }
      const used = new Set<string>()
      page.body.value.forEach((node) => visit(node, used))
    })
  },
})
