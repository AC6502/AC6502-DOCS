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

// A reason in a machine's chart links within that repository: to its front README, its parts list, or the same page.
const repositoryLinks = (id: string, text: string) => {
  const home = `https://github.com/AC6502/AC6502-${id.toUpperCase()}`
  return esc(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_all, words, to) => {
    const at = to.startsWith('http') ? to
      : to === '#which-revision-to-make' ? home + to
        : to.startsWith('#') ? `${home}/blob/main/Hardware/README.md${to}`
          : `${home}/blob/main/${to.replace(/^(\.\.\/)+/, '')}`
    return `<a href="${at}">${words}</a>`
  })
}

// How far a board is proven is in its repository's README, and not in the guide. What a machine's chart says of it is left
// out, and the build stops if some of it is still there.
function withoutProof(board: string, reason: string) {
  const text = reason
    .replace(/(^|\. )(?:Not yet|Never) built: its label is in \[[^\]]+\]\([^)]+\)/g, '$1')
    .replace(/ No \w+ Board has been built yet\./g, '')
    .replace(/ Tested with BIOS [\d.]+\./g, '')
    .replace(/ The ACE SD Adapter 1\.1, the same circuit.*?1 and 2 MHz\./g, '')
    .replace(/ On an ACE with BIOS [\d.]+, at 1 and 2 MHz, the BIOS finds it at boot, and/g, ' The BIOS finds it at boot, and')
    .replace(", as on today's KIM", '')
    .replace(/^Designed for it: (.)/, (_all, first) => first.toUpperCase())
    .replace(/\. \.(?= |$)/g, '.')
    .trim()
  if (/\buntested|\btested\b|\bnot yet\b|\bbuilt yet|\bnever built|today's/i.test(text)) throw new Error(`modules/lib/tables.ts: ${board}'s chart says how far it is proven, which the guide leaves to the README: ${text}`)
  return text
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function tables(repository: string) {
  const read = (file: string): any => JSON.parse(readFileSync(join(repository, 'data', `${file}.json`), 'utf8'))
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

    // Which of a machine's boards the stock BIOS uses: <<< table boards-cob
    ...Object.fromEntries(['ace', 'cob', 'dev', 'kim', 'vcs'].map((id) => [`boards-${id}`, () => {
      const said: Record<string, string> = { compatible: 'Yes', 'after a step': 'After a step', 'not used': 'No' }
      const boards = read('boards')[id] as { board: string; revision: string; category: string; reason: string }[]
      const unknown = boards.filter((b) => !said[b.category] && b.category !== 'nothing to support')
      if (unknown.length) throw new Error(`modules/lib/tables.ts, boards-${id}: ${unknown.map((b) => b.category).join(', ')}`)
      const passive = boards.filter((b) => b.category === 'nothing to support').map((b) => esc(b.board)).sort()
      const names = passive.length > 1 ? `${passive.slice(0, -1).join(', ')} and ${passive.at(-1)}` : passive[0]
      return table(['Board', 'Does the BIOS use it?', 'How'], boards.filter((b) => said[b.category])
        .map((b) => [`${esc(b.board)} ${esc(b.revision)}`, said[b.category]!, repositoryLinks(id, withoutProof(b.board, b.reason))]))
        + (names ? `\n\nThere is nothing for the BIOS to find on the ${names}${passive.length > 1 ? ', so they work with any' : ', so it works with any'}.` : '')
    }])),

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
  } as Record<string, () => string>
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
