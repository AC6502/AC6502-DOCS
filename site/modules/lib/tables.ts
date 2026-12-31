import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The tables and lists that come from data/, as a page asks for them:
//   <<< table kernal-calls
// Each is written into the page as it is built, so the reader's browser loads the table and not the data.

// Grouped by the job a reader came to do, and not by the chip.
const KERNAL_JOBS: [string, string[], string][] = [
  ['Console', ['Chrout', 'Chrin', 'PrintStr', 'PrintCRLF', 'PrintDecU16', 'WriteBuffer', 'ReadBuffer', 'BufferSize', 'SetIOMode', 'GetIOMode'], '/assembly/console'],
  ['The screen', ['InitVideo', 'VideoClear', 'VideoPutChar', 'VideoChroutRaw', 'VideoSetCursor', 'VideoGetCursor', 'VideoScroll', 'VideoSetColor'], '/assembly/video'],
  ['Sound', ['InitSID', 'Beep', 'SidPlayNote', 'SidSilence', 'SidSetVolume'], '/assembly/sound'],
  ['Keyboard and sticks', ['InitKB', 'ReadJoystick1', 'ReadJoystick2', 'KBDisable', 'KBEnable'], '/assembly/input'],
  ['Files', ['FsLoadFileAddr', 'FsSaveFileAddr', 'FsLoadFile', 'FsSaveFile', 'FsDeleteFile', 'FsFormatDisk', 'FsSetDisk', 'FsGetDisk', 'FsPrintDisk'], '/assembly/storage'],
  ['The card itself', ['StReadSector', 'StWriteSector', 'StWaitReady'], '/assembly/storage'],
  ['Serial', ['InitSC', 'SerialChrout', 'XModemLoad', 'XModemSave'], '/assembly/serial'],
  ['Clock and lasting memory', ['RtcReadTime', 'RtcReadDate', 'RtcWriteTime', 'RtcWriteDate', 'RtcReadNVRAM', 'RtcWriteNVRAM', 'NvStat', 'NvRead', 'NvWrite', 'NvErase', 'NvFind', 'NvFormat'], '/assembly/clock'],
  ['The machine', ['SysDelay', 'KernalInit', 'KernalVersion'], '/assembly/detection'],
  ['The PICOVDP', ['VdpInfo', 'VdpWriteReg', 'VdpSetMode', 'VdpPoke', 'VdpPeek', 'VdpSetPalette', 'WaitVBlank', 'VdpLoadFile', 'VdpLoadFont', 'VdpSprite', 'VdpSetScroll', 'VdpLayer', 'VdpStatus'], '/assembly/graphics']
]

const KEYWORD_JOBS: [string, string[]][] = [
  ['Writing and running', ['RUN', 'LIST', 'NEW', 'CLR', 'REM', 'END', 'STOP', 'CONT']],
  ['Values', ['LET', 'DIM', 'DEF', 'FN']],
  ['Showing things', ['PRINT', 'TAB', 'SPC', 'POS', 'HEX']],
  ['Asking', ['INPUT', 'INKEY', 'JOY']],
  ['Deciding', ['IF', 'THEN', 'ELSE', 'AND', 'OR', 'NOT']],
  ['Repeating', ['FOR', 'NEXT', 'TO', 'STEP']],
  ['Jumping', ['GOTO', 'GOSUB', 'RETURN', 'ON']],
  ['Built-in lists', ['DATA', 'READ', 'RESTORE']],
  ['Arithmetic', ['SGN', 'INT', 'ABS', 'SQR', 'RND', 'LOG', 'EXP', 'SIN', 'COS', 'TAN', 'ATN', 'MIN', 'MAX']],
  ['Text', ['LEN', 'LEFT$', 'RIGHT$', 'MID$', 'CHR$', 'ASC', 'STR$', 'VAL']],
  ['Screen and sound', ['CLS', 'LOCATE', 'COLOR', 'SOUND', 'VOL']],
  ['The video card', ['SCREEN', 'VPOKE', 'VPEEK', 'VREG', 'VSTAT', 'PALETTE', 'VSYNC', 'VLOAD', 'SPRITE', 'SCROLL', 'LAYER']],
  ['The memory card', ['DIR', 'LOAD', 'SAVE', 'DEL', 'DISK', 'FORMAT', 'BLOAD', 'BSAVE']],
  ['Clock and lasting memory', ['TIME', 'DATE', 'SETTIME', 'SETDATE', 'NVRAM', 'NVSAVE', 'NVLOAD', 'NVERASE', 'NVSTAT', 'NVFIND']],
  ['The machine underneath', ['PEEK', 'POKE', 'SYS', 'BRK', 'BANK', 'MEM', 'FRE', 'WAIT', 'PAUSE']]
]

// BASIC's own messages come from data/errors.json; what each means, and its usual cause, are written here.
const CURES: Record<string, [string, string]> = {
  SYNTAX: ['BASIC could not read the line at all.', 'A missing bracket or quote, a misspelled keyword — or a variable name with a keyword buried in it, like SCORE, which contains OR.'],
  OVERFLOW: ['A number got too big to hold.', 'Anything past about 1.7 × 10³⁸. Usually a runaway multiplication, or a division that should have been the other way up.'],
  'OUT OF MEMORY': ['No room left.', 'A very long program or a big DIM — but far more often GOSUBs that never RETURN, or loops jumped out of and never finished. Both leave litter behind that adds up.'],
  "UNDEF'D STATEMENT": ['A jump to a line that does not exist.', 'GOTO or GOSUB pointing at a deleted line, or a FN called before its DEF has run.'],
  'BAD SUBSCRIPT': ['An array index outside the array.', 'Remember DIM S(4) gives you S(0) to S(4). Also what you get for a two-dimensional DIM, which this BASIC does not have.'],
  "REDIM'D ARRAY": ['The same array was DIMmed twice.', 'Usually a DIM inside a loop or in a subroutine that gets called more than once. DIM each array once, near the top.'],
  'DIVISION BY ZERO': ['Something was divided by zero.', 'Check the divisor with an IF before you divide by a variable.'],
  'ILLEGAL DIRECT': ['A statement that only works inside a program was typed at the prompt.', 'INPUT is the one you will meet. Give the line a number and RUN it.'],
  'TYPE MISMATCH': ['A string where a number belongs, or the other way around.', 'Nearly always a missing or stray $.'],
  'STRING TOO LONG': ['A string went past 255 characters.', 'Usually a loop that keeps adding to the same string.'],
  'FORMULA TOO COMPLEX': ['An expression nested deeper than BASIC can follow.', 'Break it into two lines with a variable in between.'],
  'ILLEGAL QUANTITY': ['An argument outside what the function or statement allows.', 'A negative SQR, a CHR$ over 255, a LOCATE row past 23, a HEX over 65535, a negative ON, a SPRITE past 63, a save slot past 15.'],
  'RETURN WITHOUT GOSUB': ['A RETURN with no GOSUB waiting.', 'Classically, a main program with no END that runs on into its own subroutines.'],
  'NEXT WITHOUT FOR': ['A NEXT with no loop open.', 'A NEXT naming the wrong variable — or the comma form, NEXT J, I, which this BASIC does not accept. Give each loop its own NEXT.'],
  'OUT OF DATA': ['READ ran off the end of the DATA.', 'A missing sentinel value, or a loop that reads once too often.'],
  'NO DEVICE': ['The card being asked for is not fitted.', 'Most often NVSAVE or TIME on a machine without the clock card. PEEK(781) or MEM will tell you what the machine actually found at switch-on.'],
  "CAN'T CONTINUE": ['CONT has nothing to go back to.', 'Either nothing had stopped, or the program was edited after it stopped. Editing always throws the resume point away.']
}

const esc = (text: unknown) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\{\{/g, '&#123;{').replace(/`([^`]+)`/g, '<code>$1</code>')
const code = (text: unknown) => `<code>${esc(String(text).replace(/`/g, '\u0000')).replace(/\u0000/g, '&#96;')}</code>`
const row = (cells: string[], tag = 'td') => `<tr>${cells.map((cell) => `<${tag}>${cell}</${tag}>`).join('')}</tr>`
const table = (head: string[], rows: string[][]) =>
  `<table><thead>${row(head, 'th')}</thead><tbody>${rows.map((cells) => row(cells)).join('')}</tbody></table>`
const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`
const lines = (items?: string[]) => (items ?? []).map(esc).join('<br>')
const fence = (language: string, text: string[]) => `\`\`\`${language}\n${text.join('\n')}\n\`\`\``

// The two BIOS lines. What only one has gets its tag; where a call's text differs, the page has both.
const tag = (line: number) => `<bios-tag v="${line}"></bios-tag>`
// What BIOS 1.x's source says of these two is how they were fitted into its ROM, and the callers see no difference.
const SAME_CALLS = ['Chrout', 'WriteBuffer', 'KernalInit']
// A keyword both lines have, with less to it in 1.x.
const SYNTAX_1: Record<string, [string, string]> = {
  SYS: ['SYS addr', 'It takes the address alone, and no registers.'],
  COLOR: ['COLOR fg, bg', 'It takes both numbers, and sets the colors of the whole screen, with the border following the background.'],
  BLOAD: ['BLOAD addr, "name"', 'It needs the name: it loads from the disk only.'],
  BSAVE: ['BSAVE addr, length, "name"', 'It needs the name: it saves to the disk only.'],
}

// A group that leaves something out, or names something the machine doesn't have, stops the build.
function sameNames(what: string, have: string[], grouped: string[]) {
  const missing = have.filter((name) => !grouped.includes(name))
  const unknown = grouped.filter((name) => !have.includes(name))
  if (missing.length || unknown.length) throw new Error(`modules/lib/tables.ts, ${what}: not in a group: ${missing.join(', ') || 'none'}; unknown: ${unknown.join(', ') || 'none'}`)
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function tables(repository: string) {
  const read = (file: string): any => JSON.parse(readFileSync(join(repository, 'data', `${file}.json`), 'utf8'))
  const card = picovdp(repository, read)
  const machine = (id: string) => read('systems').systems.find((m: any) => m.id === id)
  const keywords = () => {
    const examples = read('basic-examples').keywords
    const [two, one] = [read('basic-keywords').keywords, read('bios-1/basic-keywords').keywords]
    const has = (list: any[], name: string) => list.some((kw: any) => kw.name === name)
    const all = [...two, ...one.filter((kw: any) => !has(two, kw.name))].map((kw: any) => ({
      name: kw.name,
      only: !has(one, kw.name) ? 2 : !has(two, kw.name) ? 1 : undefined,
      syntax: kw.forms?.[0]?.syntax ?? kw.name,
      summary: kw.forms?.[0]?.description ?? '',
      ...examples[kw.name],
    }))
    sameNames('KEYWORD_JOBS', all.map((kw: any) => kw.name), KEYWORD_JOBS.flatMap(([, names]) => names))
    return all.sort((a: any, b: any) => a.name.localeCompare(b.name))
  }
  const keywordLink = (name: string) => `<a href="#${keywordId(name)}">${code(name)}</a>`
  // The same, marked when only one BIOS line has it.
  const marked = (kw: any) => (kw.only ? `<span class="only">${keywordLink(kw.name)} ${tag(kw.only)}</span>` : keywordLink(kw.name))
  const keywordId = (name: string) => `kw-${name.toLowerCase().replace('$', '-string')}`
  // Both lines keep their variables at the same addresses, and each has a few of its own.
  const symbols = (region: string) => {
    const [two, one] = [read('memory-map'), read('bios-1/memory-map')].map((map) => map.ram.find((r: any) => r.name === region).symbols)
    const has = (list: any[], symbol: string) => list.some((s: any) => s.symbol === symbol)
    const all = [...two.map((s: any) => ({ ...s, only: has(one, s.symbol) ? 0 : 2 })), ...one.filter((s: any) => !has(two, s.symbol)).map((s: any) => ({ ...s, only: 1 }))]
    return table(['Address', 'Name', "What it's for"], all.sort((a, b) => parseInt(a.address.slice(1), 16) - parseInt(b.address.slice(1), 16))
      .map((s: any) => [code(s.address), code(s.symbol), esc(s.description) + (s.only ? ` ${tag(s.only)}` : '')]))
  }
  // What there is comes from AC6502-VCS's list, copied beside the drawings; the words are data/cartridge-symbols.json.
  const drawn = (of: string) => `<symbols of="${esc(of)}"></symbols>`
  const cartridgeSymbols = () => {
    const made = JSON.parse(readFileSync(join(repository, 'site/app/assets/symbols/Symbols.json'), 'utf8'))
    const words = read('cartridge-symbols')
    const joined = made.joined.map((s: any) => ({ name: s.names.join(' or '), styles: s.styles }))
    sameNames('cartridge symbols', made.symbols.map((s: any) => s.name), Object.keys(words.symbols))
    sameNames('joined cartridge symbols', joined.map((s: any) => s.name), Object.keys(words.joined))
    // In the order of the words, which starts with what most cartridges need.
    const order = (all: any[], names: object) => Object.keys(names).map((name) => all.find((s) => s.name === name))
    return { words, kinds: order(made.symbols, words.symbols), joined: order(joined, words.joined) }
  }
  const colors = (constants: boolean) =>
    `<table class="colors"><thead>${row(['#', '', 'Name', ...(constants ? ['Constant'] : [])], 'th')}</thead><tbody>${read('hardware').colors.entries
      .map((c: any) => row([code(c.index), `<span class="swatch" style="background-color:${c.hex}"></span>`, esc(c.name), ...(constants ? [code(c.symbol)] : [])]))
      .join('')}</tbody></table>

0 and 1 look the same: text mode draws color 0 as black. In a graphics layer, 0 is usually transparent instead.`

  return {
    'ace-parts': () => table(['Part of the machine', 'Chip', 'Notes'], machine('ace').onboard.map((p: any) => [esc(p.role), esc(p.part), esc(p.detail)])),
    'ace-notes': () => list(machine('ace').builderNotes.map(esc)),
    'ace-revisions': () => list(machine('ace').revisions.map((r: any) => `<strong>${esc(r.board)} Rev ${esc(r.revision)}</strong>: ${esc(r.notes)}`)),
    'cob-boards': () => list(machine('cob').boards.map((b: any) => `<strong>${esc(b.name)}</strong>${b.detail ? `: ${esc(b.detail)}` : ''}`)),
    'cob-cards': () => table(['Card', 'What it adds'], machine('cob').optional.map((c: any) => [esc(c.part), esc(c.role) + (c.detail ? `: ${esc(c.detail)}` : '')])),

    ...Object.fromEntries([['memory-map', 'memory-map'], ['memory-map-1', 'bios-1/memory-map']].map(([name, file]) => [name!, () => {
      const map = read(file!)
      const names: Record<string, string> = {
        KERNAL: 'The Kernal: the jump table, then the routines behind it',
        CHARS: 'The character set',
        BASIC: 'BASIC',
        MONITOR: 'The Monitor',
        WOZMON: 'Wozmon',
        VECTORS: "The processor's NMI, reset and interrupt vectors",
      }
      return table(['From', 'To', "What's there"], [
        ...map.ram.map((r: any) => [code(r.start), code(r.end), esc(r.name)]),
        [code(map.io.start), code(map.io.end), 'The eight hardware slots'],
        ...map.rom.filter((r: any) => r.name !== 'ROM').map((r: any) => [code(r.start), code(r.end), esc(names[r.name] ?? r.name)]),
      ])
    }])),
    'zero-page': () => symbols('Zero page'),
    'kernal-variables': () => symbols('Kernal variables'),
    'monitor-commands': () => table(['Type', 'What it does'], read('bios-1/monitor-commands').commands
      .map((c: any) => [code(c.readmeSyntax ?? c.command), esc(c.readmeDescription ?? c.summary)])),
    'slots': () => table(['Slot', 'From', 'To', "What's there"], read('hardware').slots.map((s: any) => [esc(s.slot), code(s.start), code(s.end), esc(s.chip)])),
    'slot-bits': () => table(['Bit', 'Mask', 'Slot', "What's there"], read('hardware').slots.map((s: any) => [esc(s.bit), code(s.symbol), esc(s.slot), esc(s.chip)])),
    'slot-values': () => table(['Value', 'Part'], [...read('hardware').slots].reverse().map((s: any) => [code(s.maskHex), esc(s.card)])),
    'cartridge-symbols': () => {
      const { kinds, words } = cartridgeSymbols()
      return table(['Needs it', "Uses it if it's fitted", 'What it is'], kinds
        .map((s: any) => [drawn(s.name), s.styles.includes('outline') ? drawn(`${s.name} outline`) : '', `<strong>${esc(s.name)}</strong><br>${esc(words.symbols[s.name].expects)}`]))
    },
    'cartridge-symbols-joined': () => {
      const { joined, words } = cartridgeSymbols()
      return table(['Needs one', "Uses one if it's fitted", 'What it is'], joined
        .map((s: any) => [drawn(s.name), s.styles.includes('outline') ? drawn(`${s.name} outline`) : '', esc(words.joined[s.name])]))
    },
    'cartridge-needs': () => {
      // Paddles are read by either of two parts: each is its own piece of code
      const either = (text: string, before = '') => text.split(' or ').map((one) => code(before + one)).join(' or ')
      const { kinds, words } = cartridgeSymbols()
      return table(['On the label', 'In `NEEDS`', 'What it prints'].map(esc), kinds.filter((s: any) => words.symbols[s.name].needs)
        .map((s: any) => [drawn(s.name), either(words.symbols[s.name].needs), either(words.symbols[s.name].prints, 'NEEDS ')]))
    },
    'colors': () => colors(false),
    'colors-constants': () => colors(true),

    'kernal-calls': () => {
      const slots = read('kernal').slots
      const old = new Map(read('bios-1/kernal').slots.map((s: any) => [s.name, s]))
      const gone = [...old.keys()].filter((name) => !slots.some((s: any) => s.name === name))
      if (gone.length) throw new Error(`modules/lib/tables.ts: only BIOS 1.x has ${gone.join(', ')}; kernal-calls has no place for it`)
      sameNames('KERNAL_JOBS', slots.map((s: any) => s.name), KERNAL_JOBS.flatMap(([, names]) => names))
      return KERNAL_JOBS.map(([title, names, chapter]) => [
        `### ${title}`,
        `[The chapter](${chapter})`,
        ...names.map((name) => {
          const s = slots.find((slot: any) => slot.name === name)
          const s1: any = old.get(name)
          const parts = (c: any) => ({ '': esc(c.summary), In: lines(c.input), Out: lines(c.output), Clobbers: esc(c.modifies?.join(', ')), Notes: lines(c.notes) }) as Record<string, string>
          const [now, before] = [parts(s), s1 && !SAME_CALLS.includes(name) ? parts(s1) : null]
          const rows = ['In', 'Out', 'Clobbers', 'Notes'].flatMap((label) => {
            const two = now[label] ? [`<tr><th>${label}</th><td>${now[label]}</td></tr>`] : []
            if (!before || before[label] === now[label]) return two
            return [now, before].map((c, n) => `<tr><th>${label} ${tag(2 - n)}</th><td>${c[label] || 'None'}</td></tr>`)
          })
          if (s1 && s1.address !== s.address) throw new Error(`modules/lib/tables.ts: ${name} is at two addresses`)
          return [
            `<h4 class="call" data-pagefind-weight="10"><code>${name}</code>${s1 ? '' : ` ${tag(2)}`} <span>${s.address}</span>{#k-${name.toLowerCase()}}</h4>`,
            before && before[''] !== now[''] ? `<p>${tag(2)} ${now['']}</p><p>${tag(1)} ${before['']}</p>` : `<p>${now['']}</p>`,
            rows.length ? `<table class="call-table"><tbody>${rows.join('')}</tbody></table>` : '',
          ].join('\n\n')
        }),
      ].join('\n\n')).join('\n\n')
    },
    'save-slots': () => {
      const slots = read('kernal').slots.filter((s: any) => s.name.startsWith('Nv'))
      if (slots.length !== 6) throw new Error(`modules/lib/tables.ts: expected six save-slot calls, found ${slots.length}`)
      return table(['Entry', 'In', 'Out'], slots.map((s: any) => [code(s.name), lines(s.input ?? ['nothing']), lines(s.output)]))
    },

    'keyword-index': () => `<p class="chips">${keywords().map(marked).join(' ')}</p>`,
    'keyword-jobs': () => {
      const all = new Map(keywords().map((kw: any) => [kw.name, kw]))
      return table(['Job', 'Keywords'], KEYWORD_JOBS.map(([title, names]) => {
        const lines = new Set(names.map((name) => all.get(name).only))
        const whole = lines.size === 1 && [...lines][0]
        return [esc(title) + (whole ? ` ${tag(whole)}` : ''), names.map((name) => (whole ? keywordLink(name) : marked(all.get(name)))).join(', ')]
      }))
    },
    'precedence': () => table(['Level', 'Operators'], read('basic-keywords').operatorPrecedence.map((l: any) => [esc(l.level), l.operators.map(code).join(' ')])),
    'keywords': () => keywords().map((kw: any) => [
      `<h3 data-pagefind-weight="10">${esc(kw.name)}${kw.only ? ` ${tag(kw.only)}` : ''}{#${keywordId(kw.name)}}</h3>`,
      `<p>${code(kw.syntax)}</p>`,
      `<p>${esc(kw.summary)}</p>`,
      SYNTAX_1[kw.name] ? `<p>${tag(1)} ${code(SYNTAX_1[kw.name]![0])}</p><p>${SYNTAX_1[kw.name]![1]}</p>` : '',
      kw.example ? fence('basic', kw.example) : '',
      kw.output ? fence('output', kw.output) : '',
      kw.result ? `<p>${esc(kw.result)}</p>` : '',
      kw.errors ? `<p class="aside"><strong>Errors:</strong> ${kw.errors.map((e: string) => code(`?${e} ERROR`)).join(', ')}</p>` : '',
      kw.see ? `<p class="aside"><strong>See also:</strong> ${kw.see.map(keywordLink).join(', ')}</p>` : '',
    ].filter(Boolean).join('\n\n')).join('\n\n'),
    'reserved': () => `<p class="chips">${keywords().map((kw: any) => code(kw.name)).join(' ')}</p>`,
    'errors': () => {
      const errors = read('errors').basic.errors
      sameNames('CURES', errors.map((e: any) => e.text), Object.keys(CURES))
      return errors.map((e: any) => [
        `<h3 data-pagefind-weight="10">${code(e.printed)}{#${e.text.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '-')}}</h3>`,
        `<p>${esc(CURES[e.text]![0])}</p>`,
        `<p><strong>Usually:</strong> ${esc(CURES[e.text]![1])}</p>`,
      ].join('\n\n')).join('\n\n')
    },

    // Each glyph is drawn from the eight bytes the video card holds. A text cell is the top six bits of each.
    'character-set': () => {
      const chars = read('charset').chars
      const hex = (n: number) => n.toString(16).toUpperCase()
      const glyph = (bytes: number[]) => bytes.flatMap((byte, y) => [0, 1, 2, 3, 4, 5].filter((x) => byte & (0x80 >> x)).map((x) => `M${x} ${y}h1v1h-1z`)).join('')
      const columns = Array.from({ length: 16 }, (_, n) => n)
      return `<table class="characters"><thead><tr><td></td>${columns.map((n) => `<th>${hex(n)}</th>`).join('')}</tr></thead><tbody>${columns
        .map((high) => `<tr><th>${hex(high)}x</th>${chars.slice(high * 16, high * 16 + 16)
          .map((ch: any) => `<td title="${esc(`${ch.hex}  ${ch.name}`).replace(/"/g, '&quot;')}"><svg viewBox="0 0 6 8" role="img" aria-label="${esc(ch.name).replace(/"/g, '&quot;')}"><path d="${glyph(ch.rows)}"></path></svg></td>`)
          .join('')}</tr>`).join('')}</tbody></table>`
    },

    ...card,
  } as Record<string, () => string>
}

// The PICOVDP: what its specification says (data/picovdp.json) beside the words for it (data/picovdp-words.json).
function picovdp(repository: string, read: (file: string) => any): Record<string, () => string> {
  const number = (text: string) => parseInt(text.slice(1), 16)
  const hex = (n: number, digits = 2) => `$${n.toString(16).toUpperCase().padStart(digits, '0')}`
  const count = (n: number) => n.toLocaleString('en-US')
  const size = (bytes: number) => (bytes >= 1024 && bytes % 1024 === 0 ? `${bytes / 1024} KB` : `${count(bytes)} bytes`)
  const and = (items: string[]) => items.join(' and ')

  // Every name a page gives has to be in the include file, with the bits the table says it has.
  const include = () => new Map([...readFileSync(join(repository, 'samples/lib/6502-VDP.inc'), 'utf8').matchAll(/^(VC_\w+)\s*=\s*([$%]?)([0-9A-F]+)/gm)]
    .map(([, name, base, digits]) => [name!, parseInt(digits!, base === '$' ? 16 : base === '%' ? 2 : 10)]))
  const bitsTable = (what: string, bits: [string, string | null, string][]) => {
    const names = include()
    const all = bits.map(([range]) => range.split('–').map(Number)).map(([from, to = from]) => [from!, to!] as const)
    if (all[0]![0] !== 7 || all.at(-1)![1] !== 0 || all.some(([from], n) => n && from !== all[n - 1]![1] - 1))
      throw new Error(`data/picovdp-words.json, ${what}: its bits aren't 7 to 0, each once`)
    const named = bits.some(([, name]) => name)
    return table(['Bits', ...(named ? ['Name'] : []), 'What it does'], bits.map(([range, name, text], n) => {
      const [from, to] = all[n]!
      if (name && !(names.get(name) === ((2 << from) - 1 & ~((1 << to) - 1)))) throw new Error(`data/picovdp-words.json, ${what}: ${name} isn't bit ${range} in 6502-VDP.inc`)
      for (const [, other] of text.matchAll(/`(VC_\w+)`/g))
        if (!names.has(other!) && !['VC_STATUS', 'VC_STATUS2'].includes(other!)) throw new Error(`data/picovdp-words.json, ${what}: 6502-VDP.inc has no ${other}`)
      return [code(range), ...(named ? [name ? code(name) : ''] : []), esc(text)]
    }))
  }
  const heading = (names: string[], title: string) => `### ${names.map((name) => `\`${name}\``).join(' and ')}: ${title[0]!.toLowerCase()}${title.slice(1)} {#${names[0]!.split('–')[0]!.toLowerCase()}}`

  const facts = () => {
    const spec = read('picovdp')
    const words = read('picovdp-words')
    const homes = spec.registers.filter((r: any) => !r.sameAs || number(r.number) > 7)
    sameNames('picovdp-words.json registers', homes.map((r: any) => r.name), Object.values(words.registers).flat().flatMap((e: any) => e.names))
    sameNames('picovdp-words.json status registers', spec.status.map((r: any) => r.name), words.status.map((e: any) => e.name))
    const names = include()
    for (const r of homes) if (names.get(`VC_REG_${r.name}`) !== number(r.number)) throw new Error(`modules/lib/tables.ts: VC_REG_${r.name} isn't ${r.number} in 6502-VDP.inc`)
    return { spec, words, homes, text: read('hardware').videoLayouts.text as Record<string, string> }
  }
  // What a register holds once the text screen is up. The BIOS leaves alone the ones it doesn't name.
  const inText = (r: any, text: Record<string, string>) => (r.name === 'COLOR' ? 'the last `COLOR`' : `\`${text[r.name] ?? r.reset}\``)
  const title = (words: any, name: string) => {
    const { names, title } = (Object.values(words.registers).flat() as any[]).find((e) => e.names.includes(name))
    const layer = name.match(/^L([01])/)
    return layer ? `Layer ${layer[1]}: ${title[0].toLowerCase()}${title.slice(1)}` : names.length > 1 ? title.replace('each port', `port ${name.slice(-1)}`) : title
  }

  const details = (group: string) => () => {
    const { words, homes, text } = facts()
    return words.registers[group].map((entry: any) => {
      const these = entry.names.map((name: string) => homes.find((r: any) => r.name === name))
      const each = (value: (r: any) => string) => {
        const all = these.map(value)
        return new Set(all).size === 1 ? all[0] : and(all)
      }
      const [reset, now] = [each((r) => `\`${r.reset}\``), each((r) => inText(r, text))]
      const old = these.filter((r: any) => r.sameAs)
      return [
        heading(entry.names, entry.title),
        `${these.length > 1 ? 'Registers' : 'Register'} ${and(these.map((r: any) => `\`${r.number}\``))}, written with the command ${and(these.map((r: any) => `\`${hex(number(r.number) | 0x80)}\``))}. `
          + (reset === now ? `${reset} after a reset, and in text mode.` : `${reset} after a reset. In text mode, ${now}.`)
          + (old.length ? ` ${old.map((r: any) => `\`${r.name}\` is also register \`${r.sameAs}\`, its number on a TMS9918A.`).join(' ')}` : ''),
        bitsTable(entry.names.join(), entry.bits),
        ...(entry.text ?? []),
      ].join('\n\n')
    }).join('\n\n')
  }

  return {
    ...Object.fromEntries(['display', 'memory', 'interrupts', 'palette', 'layers', 'sprites', 'font'].map((group) => [group === 'palette' ? 'picovdp-palette-register' : `picovdp-${group}`, details(group)])),
    'picovdp-registers': () => {
      const { spec, words, text } = facts()
      const anchor = (name: string) => (Object.values(words.registers).flat() as any[]).find((e) => e.names.includes(name)).names[0].toLowerCase()
      const rows = spec.registers.map((r: any) => [
        number(r.number),
        [code(r.number), `<a href="#${anchor(r.name)}">${code(r.name)}</a>`, r.sameAs && number(r.number) < 8 ? `The same register as ${code(r.sameAs)}` : esc(title(words, r.name)), code(r.reset), esc(inText(r, text).replace(/^the/, 'The'))],
      ])
      const empty = spec.reserved.map((r: any) => [number(r.from), [r.from === r.to ? code(r.from) : `${code(r.from)} to ${code(r.to)}`, '', 'Nothing. Write 0, or leave it alone', '', '']])
      return table(['Register', 'Name', 'What it sets', 'After a reset', 'In text mode'], [...rows, ...empty].sort((a, b) => a[0] - b[0]).map(([, cells]) => cells))
    },
    'picovdp-status-index': () => {
      const { words } = facts()
      return table(['Number', 'Name', 'What it says'], words.status.map((s: any) => [code(s.name.replaceAll('STAT', '')), `<a href="#${s.name.split('–')[0].toLowerCase()}">${code(s.name)}</a>`, esc(s.title)]))
    },
    'picovdp-status': () => facts().words.status.map((s: any) => [heading([s.name], s.title), bitsTable(s.name, s.bits), ...(s.text ?? [])].join('\n\n')).join('\n\n'),

    'picovdp-modes': () => table(['Layout', '`VMODE`', 'Cells', 'Pixels', 'Name table', 'Starts at'].map(esc), read('picovdp').modes
      .map((m: any) => [`<strong>${m.name}</strong>`, code(m.vmode), `${m.columns} × ${m.rows} of ${m.cellWidth} × ${m.cellHeight}`, `${m.width} × ${m.height}`, `${count(m.columns * m.rows)} bytes`, `${m.x} across, ${m.y} down`])),
    'picovdp-depths': () => table(['Bits per pixel', 'Colors in a cell', 'Bytes for a tile', 'Tiles', 'The whole set'], read('picovdp').depths
      .map((d: any) => [String(d.bits), String(2 ** d.bits), String(d.bytesPerTile), String(d.tiles), size(d.fullSet)])),
    'picovdp-scroll': () => table(['Layout', 'Wraps across at', 'Wraps down at'], read('picovdp').modes.map((m: any) => [m.name, String(m.width), String(m.height)])),
    'picovdp-blank': () => table(['Layout', 'Lines in the picture', 'The gap', 'Cycles at 1 MHz'], read('picovdp').blanks
      .map((b: any) => [b.modes.join(', '), String(b.active), `${b.milliseconds} ms`, `About ${count(b.cycles)}`])),
    'picovdp-layouts': () => {
      const { text, screen } = read('hardware').videoLayouts
      const { memory } = read('picovdp')
      const steps: Record<string, number> = { NAME: 0x400, ATTR: 0x400, PAT: 0x800 }
      const at = (name: string, value?: string) => (value === undefined ? '' : `${code(hex(number(value) * (name === 'SPRATTR' ? 0x80 : name === 'PALBASE' ? 0x400 : steps[name.replace(/^(L.|SPR)/, '')]!), 4))} (${code(value)})`)
      return table(['Table', 'Register', 'Text mode', '`SCREEN 1`, `2`, `3`', 'Packed closer'].map(esc), memory.filter((m: any) => m.register).map((m: any) => [
        m.name.replace('pattern table', 'patterns'), code(m.register),
        /^(L1|SPR)/.test(m.register) ? '' : at(m.register, text[m.register]),
        at(m.register, screen[m.register] ?? text[m.register]),
        at(m.register, m.value),
      ]))
    },
    'picovdp-line': () => {
      const { quiet, busy, budget } = read('picovdp').line
      const kinds = ['16 × 16', '16 × 16, noting which touch', '16 × 16, drawn at twice the size', 'Twice the size, noting which touch']
      const share = (cycles: number) => `${Math.round((cycles / budget) * 100)}%`
      return table(['Sprites', '16 on the line', 'and the memory busy', '32 on the line', 'and the memory busy'], kinds.map((kind, n) => [kind, share(quiet[n].at16), share(busy[n].at16), share(quiet[n].at32), share(busy[n].at32)]))
    },
    'picovdp-palette': () => {
      const { spec, words } = facts()
      const columns = Array.from({ length: 16 }, (_, n) => n)
      const name = (row: number) => words.paletteRows[row] ?? spec.palette[row].name.replace(/^./, (c: string) => c.toUpperCase())
      // Ink or white, whichever is easier to read on it.
      const light = (rgb: string) => {
        const [r, g, b] = [...rgb].map((d) => (parseInt(d, 16) / 15 <= 0.04 ? 0 : ((parseInt(d, 16) / 15 + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.179
      }
      return `<table class="palette"><thead><tr><th>Row</th><th></th>${columns.map((n) => `<th>${n}</th>`).join('')}</tr></thead><tbody>${columns
        .map((row) => `<tr><th>${row}</th><th>${esc(name(row))}</th>${spec.palette[row].colors
          .map((rgb: string, n: number) => `<td class="${light(rgb) ? 'light' : 'dark'}" style="background-color:#${rgb}" title="Entry ${row * 16 + n} (${hex(row * 16 + n)})">${rgb}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`
    },
  }
}

/** {{ kernal.publishedSlots }} in a page: one value from data/kernal.json. */
export function fact(repository: string, path: string): string | undefined {
  const [file, ...keys] = path.split('.')
  try {
    const value = keys.reduce((at, key) => at[key], JSON.parse(readFileSync(join(repository, 'data', `${file}.json`), 'utf8')))
    return ['string', 'number'].includes(typeof value) ? String(value) : undefined
  } catch {
    return undefined
  }
}
