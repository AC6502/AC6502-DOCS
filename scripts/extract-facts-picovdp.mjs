#!/usr/bin/env node
//
// The facts of the BIOS 2.x video card: its modes, its frame, its memory, its colors and every register.
//
//   npm run facts:picovdp              # write data/picovdp.json
//   npm run facts:picovdp -- --check   # fail if it is out of date
//
// They are read from the tables of AC6502-PICOVDP's SPEC.md, in the repository beside this one, or from a file given with
// --spec. The words the site puts beside them are in data/picovdp-words.json, written by hand. The file also keeps each
// register's own text from the specification, which no page shows, so that `git diff data/` says which words to look at
// after the specification changes.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { cellText, tables } from './lib/markdown.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'data/picovdp.json')

const args = process.argv.slice(2)
const check = args.includes('--check')
const file = args.includes('--spec') ? resolve(args[args.indexOf('--spec') + 1]) : join(ROOT, '..', 'AC6502-PICOVDP', 'SPEC.md')
if (!existsSync(file)) {
  console.error(`extract-facts-picovdp: no ${file}; pass --spec <SPEC.md>`)
  process.exit(1)
}
const spec = readFileSync(file, 'utf8')
const lines = spec.split('\n')

function need(value, what) {
  if (value === undefined || value === null || value === false || (Array.isArray(value) && !value.length))
    throw new Error(`SPEC.md no longer has ${what}, or has it in another form: look at it, then change this script`)
  return value
}

// A numbered chapter is "5. Register Map" over a rule of dashes.
function chapter(number) {
  const isTitle = (n, at) => new RegExp(`^${n}\\. \\S`).test(lines[at]) && /^-{3,}$/.test(lines[at + 1] ?? '')
  const start = lines.findIndex((_, at) => isTitle(number, at))
  need(start >= 0, `chapter ${number}`)
  const end = lines.findIndex((line, at) => at > start + 1 && line === '---')
  return lines.slice(start + 2, end)
}

const table = (number, ...header) =>
  need(tables(chapter(number)).find((t) => header.every((name, n) => t.header[n] === name)), `the table "${header.join(' | ')}" in chapter ${number}`)
const block = (number, first) => {
  const text = chapter(number).join('\n')
  return need(text.match(new RegExp('```\\n(' + first + '[\\s\\S]*?)\\n```')), `the listing that starts "${first}" in chapter ${number}`)[1].split('\n')
}
const number = (text) => Number(text.replace(/[,*]/g, ''))
const plain = (cell) => cellText(cell).replace(/\*/g, '')
const hex2 = (n) => `$${n.toString(16).toUpperCase().padStart(2, '0')}`

// ---- The four modes, and where each sits in the frame

const frame = need(spec.match(/\*\*(\d+) × (\d+) virtual frame\*\*/), 'the size of the virtual frame').slice(1).map(Number)
const modes = table(9, '`VMODE`', 'Mode').rows
  .filter(([, , cells]) => /^\d+ × /.test(cells ?? ''))
  .map(([vmode, name, cells, cell, pixels, bytes, position]) => {
    const [columns, rows] = cells.split(' × ').map(Number)
    const [cellWidth, cellHeight] = cell.split(' × ').map(Number)
    const [width, height] = pixels.split(' × ').map(Number)
    const at = position.match(/x (\d+)–\d+, y (\d+)–\d+/)
    const [x, y] = at ? at.slice(1).map(Number) : [0, 0]
    need(columns * cellWidth === width && rows * cellHeight === height, `a ${plain(name)} mode whose cells fill it`)
    need(x * 2 + width === frame[0] && y * 2 + height === frame[1], `a ${plain(name)} mode in the middle of the frame`)
    need(number(bytes.replace(' B', '')) === columns * rows, `a ${plain(name)} name table of a byte a cell`)
    return { vmode: Number(plain(vmode).slice(1)), name: plain(name), columns, rows, cellWidth, cellHeight, width, height, x, y }
  })
need(modes.length === 4, 'four display modes')

// ---- A frame, line by line

const lineCount = Number(need(spec.match(/A frame is 525 VGA lines: (\d+)\n\*\*screen lines\*\*/), 'the number of screen lines')[1])
const blanks = table(14, 'Mode', 'Active', 'Window').rows.map(([names, active, , time, oneMHz, twoMHz]) => ({
  modes: names.split(', '),
  active: parseInt(active),
  milliseconds: parseFloat(time),
  cycles: number(oneMHz.slice(1)),
  cyclesAt2MHz: number(twoMHz.slice(1))
}))
for (const { modes: names, active } of blanks)
  for (const name of names) need(modes.find((m) => m.name === name)?.height === active, `a ${name} picture of ${active} lines`)

// ---- The ports and the registers

const ports = table(4, 'A1', 'A0', 'Address').rows.map(([, , address, name]) => ({ address: plain(address), names: plain(name).split(' / ') }))

const registers = []
const reserved = []
for (const t of tables(chapter(5)).filter((t) => t.header.join() === '#,Name,Reset,Bits')) {
  for (const [numbers, name, reset, bits] of t.rows) {
    const [from, to = from] = plain(numbers).split('–').map((n) => parseInt(n.slice(1), 16))
    if (name === '—') reserved.push({ from: hex2(from), to: hex2(to) })
    else registers.push({ number: hex2(from), name: plain(name), reset: plain(reset), spec: bits })
  }
}
// Every number from $00 to $7F is a register or reserved, once.
const covered = [...registers.map((r) => [r.number, r.number]), ...reserved.map((r) => [r.from, r.to])]
  .flatMap(([from, to]) => Array.from({ length: parseInt(to.slice(1), 16) - parseInt(from.slice(1), 16) + 1 }, (_, n) => parseInt(from.slice(1), 16) + n))
  .sort((a, b) => a - b)
need(covered.length === 128 && covered.every((n, at) => n === at), 'each of its 128 registers once')
// $02 to $06 are the layer and sprite registers under their old numbers.
for (const r of registers) {
  const first = registers.find((other) => other.name === r.name)
  if (first !== r) {
    need(first.reset === r.reset, `one reset value for ${r.name}`)
    first.sameAs = r.number
    r.sameAs = first.number
  }
}

const status = table(6, '#', 'Name', 'Contents').rows.map(([n, name, contents]) => ({ number: plain(n), name: plain(name).replace(/ /g, ''), spec: contents }))
need(status.length === 9 && status.at(-1).number === '8–15', 'sixteen status registers')

// ---- The memory

const bytes = (text) => {
  const [, n, unit] = need(text.match(/^([\d,]+) (B|KB)$/), `a size it can read in "${text}"`)
  return number(n) * (unit === 'KB' ? 1024 : 1)
}
const memory = block(7, ' +\\$0000 - \\$03BF   Layer 0 name table +960 B    L0NAME = \\$00\\n  \\$0400').map((line) => {
  const [, start, end, name, size, register, value] = need(line.match(/^ +(\$\w{4}) - (\$\w{4}) +(.+?) {2,}([\d,]+ K?B)(?: +(\w+) = (\$\w\w))?$/), `a memory map it can read: "${line}"`)
  const length = parseInt(end.slice(1), 16) - parseInt(start.slice(1), 16) + 1
  if (name !== 'free') need(length === bytes(size), `a size that matches its addresses in "${line.trim()}"`)
  return { start, end, name: name === 'free' ? null : name, size: length, ...(register && { register, value }) }
})
const alignment = table(7, 'Structure', 'Base register granularity').rows.map(([structure, granularity, size]) => ({ structure, granularity: plain(granularity), size: plain(size) }))
const font = need(spec.match(/\| SHA-256 \| `([0-9a-f]{64})` \|/), "the font's SHA-256")[1]

// ---- Tiles

const depths = table(8, 'b1:b0', 'Depth').rows.map(([code, depth, perTile, colors, tiles, set]) => ({
  code: plain(code), bits: parseInt(depth), bytesPerTile: Number(perTile), colors: plain(colors), tiles: Number(tiles), fullSet: bytes(set)
}))
for (const d of depths) need(d.bytesPerTile === d.bits * 8 && d.tiles * d.bytesPerTile === d.fullSet, `a ${d.bits}-bit tile set that adds up`)
const sources = table(8, 'b3:b2', 'Source').rows.map(([code, source, address, size]) => ({ code: plain(code), source: plain(source), address: plain(address), bytes: plain(size) }))
const tileAttribute = table(8, 'Bit', '2bpp and 4bpp').rows.map(([bits, low, high]) => ({ bits: plain(bits), low: plain(low), high: plain(high) }))
const spriteEntry = table(10, 'Offset', 'Contents').rows.map(([offset, contents]) => ({ offset: plain(offset), spec: contents }))
const spriteAttribute = table(10, 'Bit', 'Meaning').rows.map(([bits, meaning]) => ({ bits: plain(bits), spec: plain(meaning) }))
const priorities = table(12, 'Level', 'Source').rows.map(([level, source]) => ({ level: Number(level), source: plain(source) }))
need(priorities.map((p) => p.level).join('') === '6543210', 'seven priority levels')

// ---- The colors

const colors = block(11, '  row +0 ').slice(2).map((line, row) => {
  const [name, ...values] = line.trim().split(/\s+/)
  need(parseInt(name, 16) === row && values.length === 16 && values.every((v) => /^[0-9A-F]{3}$/.test(v)), `sixteen colors in palette row ${row}`)
  return values
})
need(colors.length === 16, 'sixteen palette rows')
const rowNames = table(11, 'Row', 'Contents').rows.flatMap(([row, contents]) => {
  const [from, to = from] = row.split('–').map(Number)
  if (from === to) return [contents]
  const hues = contents.split('— ')[1].split(', ')
  need(hues.length === to - from + 1, 'a name for every hue row')
  return hues
})
need(rowNames.length === 16, 'a name for every palette row')

// ---- The interrupts, and how long a line takes

const interrupts = table(14, 'Source', '`IRQEN` bit').rows.map(([source, bit, , fires]) => ({ source, bit: Number(plain(bit).slice(1)), spec: fires }))
const cycles = (text) => number(plain(text))
const work = table(18, 'Work', 'Cycles').rows.map(([part, count]) => ({ part: plain(part), cycles: cycles(count) }))
const total = need(work.find((w) => w.part === 'Total'), 'the total of the work on one core')
const parts = work.slice(0, work.indexOf(total))
need(parts.reduce((sum, w) => sum + w.cycles, 0) === total.cycles, 'parts that add up to the total')
// The same four settings are measured with the bus quiet, and on the card with accesses 2 µs apart.
const measured = (...header) => table(18, ...header).rows.map(([sprites, all, , sixteen]) => ({ sprites, at32: cycles(all), at16: cycles(sixteen) }))
const quietAt = lines.indexOf('### Measured with the firmware')
const quiet = need(tables(lines.slice(need(quietAt > 0 && quietAt, 'the firmware’s measurements'))).find((t) => t.header[0] === 'Full mode, 4bpp, two layers'), 'the firmware’s times with the bus quiet')
  .rows.map(([sprites, all, , sixteen]) => ({ sprites, at32: cycles(all), at16: cycles(sixteen) }))
const line = {
  budget: number(need(spec.match(/to build the next: \*\*([\d,]+) cycles\*\* at 352 MHz/), 'the time there is for a line')[1]),
  oneCore: { parts, total: total.cycles },
  quiet,
  busy: measured('Full mode, 4bpp, two layers, 2 MHz bursts')
}

// ---------------------------------------------------------------------------

const facts = {
  $meta: {
    title: 'The AC6502-PICOVDP',
    description: 'The video card of BIOS 2.x, from its specification. A field called "spec" is the specification’s own text, to compare when it changes.',
    generator: 'scripts/extract-facts-picovdp.mjs',
    sources: [{ file: 'AC6502-PICOVDP/SPEC.md', draft: need(spec.match(/^\*\*Status:\*\* draft (\d+\.\d+)\./m), 'the draft it is')[1], sha256: createHash('sha256').update(spec).digest('hex') }],
    warning: 'Generated file: change SPEC.md and run npm run facts:picovdp, not this.'
  },
  frame: { width: frame[0], height: frame[1], lines: lineCount },
  modes, blanks, ports, registers, reserved, status, memory, alignment, font, depths, sources, tileAttribute, spriteEntry, spriteAttribute, priorities,
  palette: rowNames.map((name, row) => ({ name, colors: colors[row] })),
  interrupts, line
}
const text = JSON.stringify(facts, null, 2) + '\n'

if (check) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) {
    console.error('FAIL data/picovdp.json is out of date with SPEC.md. Run npm run facts:picovdp, read git diff data/, and bring the pages and data/picovdp-words.json up to date.')
    process.exit(1)
  }
  console.log(`ok   data/picovdp.json is SPEC.md's, draft ${facts.$meta.sources[0].draft}`)
} else {
  writeFileSync(OUT, text)
  console.log(`wrote data/picovdp.json  (${registers.length} registers, ${status.length} status rows, ${memory.length} blocks of memory, 256 colors)`)
}
