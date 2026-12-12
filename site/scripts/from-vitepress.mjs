// Turns a page of docs/ into a page of content/, once, as it moves:
//   node scripts/from-vitepress.mjs docs/basic/loops.md > content/basic/loops.md
// It does the mechanical part. Tables and lists made by a <script setup> are left in for a person to turn into a
// component, and fences with no language are listings or what the screen shows, which only a reader can tell apart.
// Delete this file when the last page has moved.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const quote = (text) => JSON.stringify(text.replace(/\s+/g, ' ').trim())
const NAMES = { Figure: 'photo', Emulator: 'emulator', KIM: 'kim', Diagram: 'diagram', ColorChart: 'color-chart', PlaceholderImage: 'placeholder' }

export function convert(source) {
  // Fences are kept apart, so nothing inside one is taken for markup.
  const fences = []
  let text = source.replace(/^( *)(`{3,})[^\n]*\n[\s\S]*?^\1\2 *$/gm, (fence) => `\u0000${fences.push(fence) - 1}\u0000`)

  text = text.replace(/^<<< @\/\.\.\/(samples\/\S+?)\{\w+\}/gm, '<<< $1')
  text = text.replace(/<(Figure|Emulator|KIM|Diagram|ColorChart|PlaceholderImage)\b([\s\S]*?)\/>/g, (_all, name, body) => {
    const props = [...body.matchAll(/([:\w-]+)(?:="([^"]*)")?/g)].map(([, key, value]) => [key, value])
    const screen = name === 'Figure' && props.some(([key]) => key === 'screen')
    const lines = props
      .filter(([key]) => !(name === 'Figure' && key === 'screen'))
      .map(([key, value]) => `${key.replace(/^:/, '')}: ${value === undefined ? true : key.startsWith(':') ? value : quote(value)}`)
    const tag = screen ? 'screen' : NAMES[name]
    return lines.length ? `::${tag}\n---\n${lines.join('\n')}\n---\n::` : `::${tag}\n::`
  })
  // A box can hold a component, so a box has three colons and a component two.
  text = text.replace(/^::: *(tip|warning|info|danger|details|code-group) *(.*)$/gm, (_all, kind, title) =>
    title ? `:::${kind}{title=${quote(title).replace(/\\"/g, '&quot;')}}` : `:::${kind}`,
  )
  return text.replace(/\u0000(\d+)\u0000/g, (_all, n) => fences[n])
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(convert(readFileSync(process.argv[2], 'utf8')))
