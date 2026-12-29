#!/usr/bin/env node
//
// The facts of BIOS 1.x: its Kernal, its BASIC, its Monitor and its memory map.
//
//   npm run facts:bios1              # write data/bios-1/*.json
//   npm run facts:bios1 -- --check   # fail if one is out of date
//
// extract-facts.mjs does the same for BIOS 2.x. The two lines' sources are laid out differently, so each has its own
// extractor. This one reads the newest v1.x of AC6502-BIOS, from git, in the repository beside this one, or a folder
// given with --bios.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  commentBlockAbove,
  findLabel,
  hex,
  parseDocBlock,
  parseNumber,
  readSource
} from './lib/asm.mjs'
import {
  cellText,
  firstSpan,
  identifiers,
  section,
  spans,
  tableStartingWith,
  tables
} from './lib/markdown.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = join(ROOT, 'data/bios-1')

const BIOS_REPOSITORY = join(ROOT, '..', 'AC6502-BIOS')

// The v1.x branch as it is on GitHub, unpacked where nothing else is.
function newestV1() {
  const folder = mkdtempSync(join(tmpdir(), 'bios-1-'))
  const archive = spawnSync('git', ['-C', BIOS_REPOSITORY, 'archive', 'origin/v1.x'], { maxBuffer: 64e6 })
  if (archive.status !== 0) throw new Error(`extract-facts-bios1: no origin/v1.x in ${BIOS_REPOSITORY}`)
  spawnSync('tar', ['-x', '-C', folder], { input: archive.stdout })
  return folder
}

// ---------------------------------------------------------------------------
// Spelling
// ---------------------------------------------------------------------------

// Most of the prose in the fact base is lifted verbatim from the BIOS source
// and its README, and those are written in British English — "initialised",
// "colours". The docs are written in American English, and a table that says
// "colours" three rows above a chapter that says "colors" reads as two
// different people. Rather than ask the reader to live with that, or ask the
// BIOS to change its house style, every string in the output goes through this
// on the way out.
//
// Whole words only, so identifiers are safe: `TMS_GRAY` and `BAS_WARM` have no
// word boundary where the pattern would need one, and no BIOS symbol is a bare
// British word.
const BRITISH = {
  behaviour: 'behavior',
  centre: 'center',
  centred: 'centered',
  colour: 'color',
  coloured: 'colored',
  colours: 'colors',
  grey: 'gray',
  initialise: 'initialize',
  initialised: 'initialized',
  initialises: 'initializes',
  initialising: 'initializing',
  initialisation: 'initialization',
  labelled: 'labeled',
  recognise: 'recognize',
  recognised: 'recognized',
  recognises: 'recognizes',
  uninitialised: 'uninitialized'
}

const BRITISH_RE = new RegExp(`\\b(${Object.keys(BRITISH).join('|')})\\b`, 'gi')

/** Match the replacement to the case of what it replaces: Colour → Color. */
function americanize(text) {
  return text.replace(BRITISH_RE, (word) => {
    const us = BRITISH[word.toLowerCase()]
    if (word === word.toUpperCase()) return us.toUpperCase()
    if (word[0] === word[0].toUpperCase()) return us[0].toUpperCase() + us.slice(1)
    return us
  })
}

/** Americanize every string in a tree of plain objects, arrays and scalars. */
function americanizeDeep(value) {
  if (typeof value === 'string') return americanize(value)
  if (Array.isArray(value)) return value.map(americanizeDeep)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, americanizeDeep(v)]))
  }
  return value
}

// ---------------------------------------------------------------------------
// Kernal jump table  ($A000-$A0FF)
// ---------------------------------------------------------------------------

const JUMP_TABLE_BASE = 0xa000
const SLOT_SIZE = 3

function extractKernal(src) {
  const { lines } = src.kernal
  const slots = []
  let group = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    const heading = line.match(/^;\s*---\s*(.+?)\s*---\s*$/)
    if (heading) {
      group = heading[1]
      continue
    }

    if (/^;\s*Reserved entries/.test(line)) break

    const slot = line.match(
      /^(\w+):\s+jmp\s+(\w+)\s*;\s*\$([0-9A-Fa-f]{4})\s*-\s*(.*)$/
    )
    if (!slot) continue

    const [, name, target, addrText, summary] = slot
    const declared = parseInt(addrText, 16)
    const computed = JUMP_TABLE_BASE + slots.length * SLOT_SIZE

    // Self-check: the comment and the slot's position must agree, or the
    // table has been edited without renumbering.
    if (declared !== computed) {
      throw new Error(
        `Kernal.asm:${i + 1}: slot ${name} documents ${hex(declared)} but sits at ${hex(computed)}`
      )
    }

    slots.push({
      name,
      address: hex(computed),
      addressDecimal: computed,
      slot: slots.length,
      group,
      summary: summary.trim(),
      target,
      ...describeTarget(lines, target),
      source: `Kernal.asm:${i + 1}`,
      check: 'GREP'
    })
  }

  const reserved = readReservedRange(lines)

  // Self-check: the reserved range starts where the published slots end, or the
  // header comment was not updated when entries were added.
  const firstReserved = JUMP_TABLE_BASE + slots.length * SLOT_SIZE
  if (reserved.start !== hex(firstReserved)) {
    throw new Error(
      `${reserved.source}: reserved range documents ${reserved.start} but the ${slots.length} published slots end at ${hex(firstReserved)}`
    )
  }

  return {
    $meta: meta(
      'Kernal jump table',
      'Every published entry point, in slot order, plus the reserved range.',
      [src.kernal]
    ),
    base: hex(JUMP_TABLE_BASE),
    slotSize: SLOT_SIZE,
    publishedSlots: slots.length,
    reserved,
    totalSlots: slots.length + reserved.count,
    groups: [...new Set(slots.map((s) => s.group))],
    slots
  }
}

function describeTarget(lines, target) {
  const at = findLabel(lines, target)
  if (at === -1) return {}

  let block = commentBlockAbove(lines, at)
  // A routine that outgrew its place moved to the end of the Kernal, and its old address jumps there. The text about it
  // is where it went.
  const moved = lines[at + 1].match(/^\s+jmp\s+([A-Z]\w*)/)
  if (moved && (!block.length || block.some((l) => l.includes('moved past the vectors')))) {
    const to = findLabel(lines, moved[1])
    if (to === -1) throw new Error(`Kernal.asm:${at + 2}: ${target} jumps to ${moved[1]}, which isn't there`)
    block = commentBlockAbove(lines, to)
  }

  const doc = parseDocBlock(block)
  return {
    description: doc.summary || undefined,
    input: doc.input.length ? doc.input : undefined,
    output: doc.output.length ? doc.output : undefined,
    modifies: doc.modifies.length ? doc.modifies : undefined,
    notes: doc.notes.length ? doc.notes : undefined
  }
}

function readReservedRange(lines) {
  const header = lines.findIndex((l) => /^;\s*Reserved entries/.test(l))
  const range = lines[header].match(/\$([0-9A-Fa-f]{4})-\$([0-9A-Fa-f]{4})/)
  const repeat = lines
    .slice(header, header + 4)
    .map((l) => l.match(/^\s*\.repeat\s+(\d+)/))
    .find(Boolean)

  return {
    count: repeat ? Number(repeat[1]) : 0,
    start: hex(parseInt(range[1], 16)),
    end: hex(parseInt(range[2], 16)),
    behavior: 'Each reserved slot jumps to UnimplementedStub, which is a bare RTS.',
    source: `Kernal.asm:${header + 1}`,
    check: 'GREP'
  }
}

// ---------------------------------------------------------------------------
// Memory map  (BIOS.cfg segments + BIOS.inc symbols)
// ---------------------------------------------------------------------------

// Regions the linker config cannot describe: it declares `$8000-$9FFF` as ROM
// so the image is padded to 32 KB, but the address decoder maps that window to
// the eight I/O slots and no segment ever loads there.
const RAM_REGIONS = [
  { start: 0x0000, end: 0x00ff, name: 'Zero page', purpose: 'Kernal, BASIC, Monitor and XModem workspace; $003A-$00FF is unclaimed by the Kernal' },
  { start: 0x0100, end: 0x01ff, name: 'CPU stack', purpose: 'Hardware stack; BASIC keeps its FOR and GOSUB frames here' },
  { start: 0x0200, end: 0x02ff, name: 'Keyboard ring buffer', purpose: '256-byte input buffer filled by the encoders, drained by Chrin' },
  { start: 0x0300, end: 0x03ff, name: 'Kernal variables', purpose: 'Interrupt vectors, cursor, HW_PRESENT, CF_DISK, BOOT_VECTOR, RTC and filesystem state, BASIC runtime pointers, save-slot owner ID' },
  { start: 0x0400, end: 0x05ff, name: 'BASIC line buffers', purpose: 'BAS_LINBUF raw input line ($0400) and BAS_TOKBUF tokenized scratch ($0500)' },
  { start: 0x0600, end: 0x07ff, name: 'CompactFlash sector buffer', purpose: '512-byte sector buffer; any filesystem call clobbers it' },
  { start: 0x0800, end: 0x7fff, name: 'Program RAM', purpose: 'BASIC program text grows up from $0800; variables, then arrays, then the string heap growing down from $8000' }
]

function extractMemoryMap(src) {
  const rom = parseLinkerMemory(src.cfg)
  const symbols = parseIncSymbols(src.inc)

  const inRange = (lo, hi) => (s) => s.isAddress && s.value >= lo && s.value <= hi

  return {
    $meta: meta(
      'Memory map',
      'RAM regions, ROM segments and the I/O window, with every named symbol in each.',
      [src.cfg, src.inc]
    ),
    ram: RAM_REGIONS.map((region) => ({
      ...formatRegion(region),
      symbols: symbols
        .filter(inRange(region.start, region.end))
        .map(publicSymbol),
      source: 'BIOS.inc',
      check: 'GREP'
    })),
    rom,
    io: {
      start: hex(0x8000),
      end: hex(0x9fff),
      note:
        'BIOS.cfg declares this window as a ROM region so the image pads to 32 KB, ' +
        'but no segment loads into it — the address decoder maps it to the eight ' +
        '1 KB I/O slots. See data/hardware.json for the slot assignments.',
      source: 'BIOS.cfg:2',
      check: 'GREP'
    },
    constants: {
      programStart: hex(0x0800),
      memoryTop: hex(0x8000),
      stringHeapTop: hex(0x8000),
      source: 'BIOS.inc:141-142',
      check: 'GREP'
    }
  }
}

function parseLinkerMemory(cfg) {
  const regions = []
  let inMemory = false

  cfg.lines.forEach((line, i) => {
    if (/^MEMORY\s*\{/.test(line)) return void (inMemory = true)
    if (inMemory && /^\}/.test(line)) return void (inMemory = false)
    if (!inMemory) return

    const match = line.match(
      /^\s*(\w+):\s*start=\$([0-9A-Fa-f]+),\s*size=\$([0-9A-Fa-f]+)/
    )
    if (!match) return

    const start = parseInt(match[2], 16)
    const size = parseInt(match[3], 16)
    regions.push({
      segment: match[1],
      ...formatRegion({ start, end: start + size - 1, name: match[1] }),
      source: `BIOS.cfg:${i + 1}`,
      check: 'GREP'
    })
  })

  // The KERNAL region's first 256 bytes are the public jump table; the docs
  // need that split, and it is not something the linker config records.
  const kernal = regions.find((r) => r.segment === 'KERNAL')
  if (kernal) {
    kernal.subregions = [
      { ...formatRegion({ start: 0xa000, end: 0xa0ff, name: 'Kernal jump table' }), note: 'Public API — call the slot, not the implementation' },
      { ...formatRegion({ start: 0xa100, end: 0xb7ff, name: 'Kernal routines' }), note: 'Implementations; addresses are not stable across BIOS releases' }
    ]
  }

  return regions
}

/**
 * Every `SYMBOL := value` / `SYMBOL = value` equate in BIOS.inc.
 *
 * `assigned` records which operator was used. The BIOS uses `:=` for anything
 * that names an address and plain `=` for pure constants (bit masks, protocol
 * bytes, sizes, the version numbers), and that distinction is what separates
 * the memory map from the constants that happen to share its numeric range.
 */
function parseIncSymbols(inc) {
  // BIOS.inc runs the RAM/zero-page map first and the memory-mapped I/O
  // registers after, starting at the "RAM Card | IO 1" banner. Both halves
  // contain `:=` equates with small values — `ST_CMD_READ := $20` is an ATA
  // command, not an address — so the split matters as much as the operator.
  const ioBanner = inc.lines.findIndex((l) => /^; RAM Card \| IO 1/.test(l))
  if (ioBanner === -1) throw new Error('BIOS.inc: cannot find the I/O register section banner')

  const symbols = []

  inc.lines.forEach((line, i) => {
    const match = line.match(
      /^([A-Z][A-Z0-9_]*)\s*(:?=)\s*(\$[0-9A-Fa-f]+|%[01]+|\d+)\s*(?:;\s*(.*))?$/
    )
    if (!match) return

    const value = parseNumber(match[3])
    if (value == null) return

    symbols.push({
      symbol: match[1],
      assigned: match[2],
      // Names an address only if it is a `:=` equate in the RAM half of the file.
      isAddress: match[2] === ':=' && i < ioBanner,
      isIoRegister: i > ioBanner,
      value,
      literal: match[3],
      comment: (match[4] ?? '').trim(),
      line: i + 1
    })
  })

  return symbols
}

function publicSymbol(s) {
  const digits = s.value <= 0xff ? 2 : 4
  // Comments are written `$02-$03 - String pointer (2 bytes)` or just
  // `$0300-$0301`; the leading span is redundant with the parsed address.
  const span = s.comment.match(/^\$([0-9A-Fa-f]{2,4})(?:-\$([0-9A-Fa-f]{2,4}))?\s*(?:-\s*)?/)
  const end = span?.[2]

  return {
    symbol: s.symbol,
    address: hex(s.value, digits),
    end: end ? hex(parseInt(end, 16), digits) : undefined,
    description: (span ? s.comment.slice(span[0].length) : s.comment).trim() || undefined,
    source: `BIOS.inc:${s.line}`
  }
}

function formatRegion({ start, end, name, purpose }) {
  return {
    name,
    start: hex(start),
    end: hex(end),
    size: end - start + 1,
    purpose
  }
}

// ---------------------------------------------------------------------------
// Hardware  (HW_PRESENT bits + I/O slots)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// BASIC keywords  (token table + dispatch table + README syntax)
// ---------------------------------------------------------------------------

function extractBasicKeywords(src) {
  const { lines } = src.basic

  const keywords = parseKeywordTable(lines)
  const dispatch = parseDispatchTable(lines)
  // DISK/BLOAD/BSAVE/FORMAT sit above the main dispatch table's range and are
  // routed through BasExtAddrTbl, whose bodies live in the Kernal. They are
  // statements despite their tokens falling in the function range.
  const extended = parseExtendedDispatchTable(src.kernal.lines)
  const memToken = parseNumber(
    lines.find((l) => /^TOK_MEM\s/.test(l))?.match(/=\s*(\$[0-9A-Fa-f]+)/)?.[1]
  )

  const readme = readmeBasicForms(src.biosReadme)

  const entries = keywords.map((kw) => {
    const handler = dispatch.get(kw.token) ?? extended.get(kw.token)
    const dispatchable = handler != null && handler !== 'SynErr'
    const isStatement = kw.token <= memToken || extended.has(kw.token)
    const forms = readme.get(kw.name) ?? []

    return {
      name: kw.name,
      token: hex(kw.token, 2),
      tokenDecimal: kw.token,
      kind: !isStatement
        ? 'function'
        : dispatchable
          ? 'statement'
          : 'keyword',
      handler,
      dispatch: !isStatement
        ? undefined
        : extended.has(kw.token)
          ? 'BasExtAddrTbl'
          : 'BasTokenAddrTbl',
      // A statement token whose dispatch slot is SynErr is a syntax particle
      // (TO, THEN, STEP) or an operator (AND, OR, NOT) — it tokenizes, but it
      // cannot start a statement.
      statementUsable: isStatement && dispatchable,
      forms,
      verified: false,
      source: `BASIC.asm:${kw.line}`,
      check: 'GREP'
    }
  })

  return {
    $meta: meta(
      'BASIC keywords',
      'Every keyword the tokenizer recognizes, with its token and dispatch. ' +
        'Token, name and dispatch are GREP-verified against BASIC.asm; syntax and ' +
        'description are lifted from the BIOS README (rank 4) and stay verified:false ' +
        'until a RUN-backed sample proves them.',
      [src.basic, src.biosReadme]
    ),
    tokenBase: hex(0x80, 2),
    lastStatementToken: hex(memToken, 2),
    counts: {
      total: entries.length,
      statements: entries.filter((e) => e.kind === 'statement').length,
      keywords: entries.filter((e) => e.kind === 'keyword').length,
      functions: entries.filter((e) => e.kind === 'function').length
    },
    limits: readmeLimits(src.biosReadme),
    operatorPrecedence: readmePrecedence(src.biosReadme),
    keywords: entries
  }
}

function parseKeywordTable(lines) {
  const start = lines.findIndex((l) => /^KeywordTbl:/.test(l))
  const entries = []

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*\.byte\s+0\s*$/.test(line)) break

    // `.byte   "LEFT",'$'|$80            ; $C9 LEFT$`
    const match = line.match(
      /^\s*\.byte\s+"([^"]*)",'(.)'\|\$80\s*;\s*\$([0-9A-Fa-f]{2})\s+(\S+)/
    )
    if (!match) continue

    const [, head, tail, tokenText, documented] = match
    const name = head + tail
    const token = parseInt(tokenText, 16)

    // The table's own comment must agree with the spelling it encodes.
    if (documented.toUpperCase() !== name.toUpperCase()) {
      throw new Error(
        `BASIC.asm:${i + 1}: keyword bytes spell ${name} but the comment says ${documented}`
      )
    }

    // Tokens are the table index off TOK_BASE; drift here means a renumber.
    const expected = 0x80 + entries.length
    if (token !== expected) {
      throw new Error(
        `BASIC.asm:${i + 1}: ${name} is entry ${entries.length} (token ${hex(expected, 2)}) but is commented ${hex(token, 2)}`
      )
    }

    entries.push({ name: name.toUpperCase(), token, line: i + 1 })
  }

  return entries
}

function parseDispatchTable(lines) {
  const start = lines.findIndex((l) => /^BasTokenAddrTbl:/.test(l))
  const map = new Map()

  for (let i = start + 1; i < lines.length; i++) {
    const match = lines[i].match(/^\s*\.word\s+(\w+)-1\s*;\s*\$([0-9A-Fa-f]{2})/)
    if (!match) break
    map.set(parseInt(match[2], 16), match[1])
  }

  return map
}

/** `BasExtAddrTbl` in Kernal.asm — the four extended statement tokens. */
function parseExtendedDispatchTable(kernalLines) {
  const start = kernalLines.findIndex((l) => /^BasExtAddrTbl:/.test(l))
  const map = new Map()
  if (start === -1) return map

  for (let i = start + 1; i < kernalLines.length; i++) {
    const match = kernalLines[i].match(
      /^\s*\.word\s+(\w+)\s*-\s*1\s*;\s*\$([0-9A-Fa-f]{2})/
    )
    if (!match) break
    map.set(parseInt(match[2], 16), match[1])
  }

  return map
}

/**
 * Collect every documented form of every keyword from the BIOS README's BASIC
 * tables. A keyword can have several (`LOAD "name"` and bare `LOAD`), and each
 * keeps the table it came from so the docs can group them.
 */
function readmeBasicForms(readme) {
  const basic = section(readme.lines, '### BASIC')
  const forms = new Map()

  const add = (name, form) => {
    if (!forms.has(name)) forms.set(name, [])
    forms.get(name).push(form)
  }

  for (const table of tables(basic)) {
    const [first, ...rest] = table.header
    if (!['Command', 'Function'].includes(first)) continue

    const hasSyntax = rest[0] === 'Syntax'

    for (const row of table.rows) {
      const names = identifiers(row[0])
      const description = row[hasSyntax ? 2 : 1]
      // The README groups related keywords on one row — `SIN(x)` / `COS(x)` /
      // `TAN(x)`, `LOAD "name"` / `SAVE "name"`. Reading only the first span
      // gave every keyword in such a row the *first* one's syntax, so COS was
      // documented as `SIN(x)` and SAVE as `LOAD "name"`. When the spans line
      // up one-to-one with the names, pair them; otherwise take the whole cell,
      // which is also what rescues a syntax line split around an escaped pipe.
      const cell = hasSyntax ? row[1] : row[0]
      const forms = spans(cell)
      const syntaxFor = (index) =>
        forms.length === names.length ? forms[index] : cellText(cell)

      names.forEach((name, index) => {
        add(name, {
          syntax: syntaxFor(index),
          description,
          verified: false,
          source: 'AC6502-BIOS/README.md',
          check: 'pending RUN'
        })
      })
    }
  }

  return forms
}

function readmeLimits(readme) {
  const basic = section(readme.lines, '### BASIC')
  const quotes = basic
    .filter((l) => l.trim().startsWith('>'))
    .map((l) => l.replace(/^\s*>\s?/, '').trim())
    .filter(Boolean)

  // These were transcribed from the BIOS README and four of them were wrong,
  // which is what typing all 85 keywords in found, and they were fixed
  // upstream. They now carry the measured values, so the fact base and the
  // README agree — and `check` says which method settled each one rather than
  // claiming the README as the source for numbers the README got wrong.
  return {
    notes: quotes,
    // 14, not 8: a FOR frame is 18 bytes on the hardware stack, so 14 fill
    // page 1, and BasCmdFor has no depth guard — the 15th corrupts the stack
    // and its NEXT reports `?NEXT WITHOUT FOR ERROR`.
    forNestingLevels: 14,
    gosubLevelsGuaranteed: 20,
    variableNames:
      'Any length of letters and digits, first two characters significant; a $ suffix makes it a string. Each name may also be DIMed as a 1-D array.',
    floatBytes: 5,
    significantDigits: 9,
    printZoneWidth: 14,
    source: 'AC6502-BIOS/README.md',
    check: 'RUN',
    verified: true
  }
}

function readmePrecedence(readme) {
  const basic = section(readme.lines, '### BASIC')
  const table = tableStartingWith(basic, 'Level')
  if (!table) return []

  return table.rows.map((row, i) => ({
    rank: i + 1,
    level: row[0],
    operators: [...row[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]),
    source: 'AC6502-BIOS/README.md',
    verified: false
  }))
}

// ---------------------------------------------------------------------------
// Monitor commands
// ---------------------------------------------------------------------------

function extractMonitorCommands(src) {
  const { lines } = src.monitor

  const start = lines.findIndex((l) => /^MonCmdTable:/.test(l))
  const commands = []

  for (let i = start + 1; i < lines.length; i++) {
    const charLine = lines[i].match(/^\s*\.byte\s+'(.)'/)
    if (!charLine) break

    const handler = lines[i + 1].match(/^\s*\.word\s+(\w+)\s*-\s*1/)?.[1]
    commands.push({
      command: charLine[1],
      handler,
      ...describeMonitorCommand(lines, handler),
      source: `Monitor.asm:${i + 1}`,
      check: 'GREP'
    })
    i++
  }

  const readme = readmeMonitorRows(src.biosReadme)
  for (const cmd of commands) {
    const row = readme.get(cmd.command)
    if (row) {
      cmd.readmeSyntax = row.syntax
      cmd.readmeDescription = row.description
      cmd.readmeGroup = row.group
    }
  }

  return {
    $meta: meta(
      'Monitor commands',
      'The Supermon-style command set, in dispatch-table order.',
      [src.monitor, src.biosReadme]
    ),
    prompt: '.',
    entryPoints: [
      { name: 'MonitorEntry', address: hex(0xee00), description: 'Cold entry from the boot menu, or X back from BASIC' },
      { name: 'MonitorBrkEntry', address: hex(0xee03), description: 'BRK entry with the register display' }
    ],
    entryRoutes: [
      'ESC at the boot splash',
      'The BRK statement in BASIC',
      'Any BRK opcode in user code'
    ],
    wozmon: {
      address: hex(0xff00),
      // `J`, not `G`. MonCmdGo does `sei` before its `rti`, so Wozmon comes up
      // with interrupts off and never receives a character — see ACCURACY.md
      // A18. MonCmdJsr leaves interrupts alone and returns on RTS.
      fromMonitor: 'J FF00',
      fromBasic: 'SYS 65280',
      note: 'The original Apple I monitor, kept as an easter egg.',
      source: 'BIOS.cfg:7',
      check: 'GREP + RUN'
    },
    commands
  }
}

/**
 * Read a command's `; MonCmdXxx — what it does` / `; Syntax: ...` banner.
 *
 * The Monitor documents each handler with that banner, but not always directly
 * above the label — Hunt has its pattern-buffer equates in between — so the
 * banner is located by name rather than by position.
 */
function describeMonitorCommand(lines, handler) {
  const banner = new RegExp(`^;\\s*${handler}\\s+[—-]\\s*(.+)$`)
  const at = lines.findIndex((line) => banner.test(line))
  if (at === -1) return {}

  const summary = lines[at].match(banner)[1].trim()
  const notes = []
  let syntax

  for (let i = at + 1; i < lines.length && /^\s*;/.test(lines[i]); i++) {
    const text = lines[i].replace(/^\s*;\s?/, '').trim()
    if (/^[=-]{4,}$/.test(text)) break
    if (/^Syntax:/.test(text)) syntax = text.replace(/^Syntax:\s*/, '')
    else if (text) notes.push(text)
  }

  return { summary, syntax, notes: notes.length ? notes : undefined }
}

function readmeMonitorRows(readme) {
  const monitor = section(readme.lines, '### Machine Code Monitor')
  const rows = new Map()
  let group = null

  for (const line of monitor) {
    const bold = line.match(/^\*\*(.+)\*\*$/)
    if (bold) group = bold[1]
  }

  // Re-walk with group tracking, since tables() flattens the section.
  let currentGroup = null
  let inTable = false
  for (const line of monitor) {
    const bold = line.trim().match(/^\*\*(.+)\*\*$/)
    if (bold) {
      currentGroup = bold[1]
      inTable = false
      continue
    }
    const trimmed = line.trim()
    if (!trimmed.startsWith('|')) {
      inTable = false
      continue
    }
    const cells = trimmed.slice(1, -1).split('|').map((c) => c.trim())
    if (cells[0] === 'Command') {
      inTable = true
      continue
    }
    if (!inTable || cells.every((c) => /^:?-{2,}:?$/.test(c))) continue

    const command = firstSpan(cells[0])
    rows.set(command, {
      syntax: firstSpan(cells[1]),
      description: cells[2],
      group: currentGroup ?? group
    })
  }

  return rows
}

// ---------------------------------------------------------------------------
// Errors  (BASIC error table + Monitor messages)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Character set  (the CP437 glyphs the video card is seeded with)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Boot sequence  (splash strings, straight from the ROM)
// ---------------------------------------------------------------------------

function versionEquate(inc, symbol) {
  const line = inc.lines.find((l) => new RegExp(`^${symbol}\\s*=`).test(l))
  return Number(line.split('=')[1].trim())
}

// ---------------------------------------------------------------------------
// samples/lib/6502.inc — the assembler's view of the same fact base
// ---------------------------------------------------------------------------

// The docs' assembly samples assemble against an include generated from the
// fact base rather than a copy of `AC6502-PRG/6502.inc`. Both describe the same
// machine, but this one is derived from the BIOS source directly (rank 1), so a
// sample can never assemble against a stale address — and any disagreement with
// the template is an accuracy finding rather than a silent divergence.

// ---------------------------------------------------------------------------
// Driver
// ---------------------------------------------------------------------------

function meta(title, description, sources) {
  return {
    title,
    description,
    generator: 'scripts/extract-facts.mjs',
    biosVersion: BIOS_VERSION,
    sources: sources.map((s) => ({ file: s.name, sha256: s.sha256 })),
    warning: 'Generated file — edit the BIOS source and re-run the extractor, not this.'
  }
}

let BIOS_VERSION = 'unknown'

function main() {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const biosDir = resolve(
    args[args.indexOf('--bios') + 1] && args.includes('--bios')
      ? args[args.indexOf('--bios') + 1]
      : newestV1()
  )

  if (!existsSync(join(biosDir, 'BIOS.inc'))) {
    console.error(`extract-facts: no BIOS source at ${biosDir}`)
    console.error('  pass --bios <path>, or set $BIOS_SRC')
    process.exit(1)
  }

  const src = {
    inc: readSource(biosDir, 'BIOS.inc'),
    cfg: readSource(biosDir, 'BIOS.cfg'),
    kernal: readSource(biosDir, 'Kernal.asm'),
    basic: readSource(biosDir, 'BASIC.asm'),
    monitor: readSource(biosDir, 'Monitor.asm'),
    biosReadme: readSource(biosDir, 'README.md')
  }

  BIOS_VERSION = `${versionEquate(src.inc, 'BIOS_VERSION_MAJOR')}.${versionEquate(src.inc, 'BIOS_VERSION_MINOR')}`

  const outputs = americanizeDeep({
    'kernal.json': extractKernal(src),
    'memory-map.json': extractMemoryMap(src),
    'basic-keywords.json': extractBasicKeywords(src),
    'monitor-commands.json': extractMonitorCommands(src)
  })

  const files = Object.entries(outputs).map(([name, value]) => ({
    label: `data/bios-1/${name}`,
    path: join(DATA_DIR, name),
    content: JSON.stringify(value, null, 2) + '\n',
    note: summarize(name, value)
  }))

  let stale = 0
  for (const file of files) {
    if (check) {
      const current = existsSync(file.path) ? readFileSync(file.path, 'utf-8') : ''
      if (current !== file.content) {
        console.error(`FAIL ${file.label} is out of date`)
        stale++
      } else {
        console.log(`ok   ${file.label}`)
      }
      continue
    }

    mkdirSync(dirname(file.path), { recursive: true })
    writeFileSync(file.path, file.content)
    console.log(`wrote ${file.label}  (${file.note})`)
  }

  if (check && stale) {
    console.error(`\n${stale} file(s) stale — run: npm run facts:bios1`)
    process.exit(1)
  }
  if (check) console.log(`\nfact base current against BIOS v${BIOS_VERSION}`)
}

function summarize(name, value) {
  if (name === 'kernal.json') return `${value.publishedSlots} published + ${value.reserved.count} reserved slots`
  if (name === 'basic-keywords.json') return `${value.counts.total} keywords`
  if (name === 'monitor-commands.json') return `${value.commands.length} commands`
  if (name === 'memory-map.json') return `${value.ram.length} RAM regions, ${value.rom.length} ROM segments`
  return ''
}

main()
