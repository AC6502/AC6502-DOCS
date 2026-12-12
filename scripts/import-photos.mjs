#!/usr/bin/env node
/**
 * import-photos.mjs — bring the photographs of real machines into the site.
 *
 * Every photograph of a machine lives in its KiCad repo's `Images/Photos/`, in a
 * folder for its revision, named for the build it shows. (Each repo's
 * `Images/6502-XXX.png` is a render, for the README, and isn't used here.)
 * They are 2–14 MB PNGs of 3000-pixel-wide photographs, which is right for a
 * repo that ships board files and wrong for a page a reader loads on a phone,
 * so they are resized and re-encoded here rather than copied.
 *
 *   node scripts/import-photos.mjs           re-import every photo
 *   node scripts/import-photos.mjs --check    every declared output exists (no writes)
 *
 * The sources live in sibling repos rather than in this one, so the import runs
 * on a machine that has them checked out and the *outputs* are committed. CI
 * only ever runs `--check`, which needs nothing but this repo.
 *
 * Crops are declared, not eyeballed each time: `crop` is `WxH+X+Y` in the
 * source photograph's own pixels, so the same command produces the same picture
 * however many times it is run.
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPOS = resolve(REPO, '..')   // the folder holding the AC6502 repositories
// The PicoCalc port is firmware rather than a board, so its photograph lives
// with the code instead of in a KiCad repo's `Images/`.
const PICOCALC = join(REPOS, 'AC6502-PICOCALC')
const OUT = 'docs/public/images/photos'
// The renders' full-size originals: AC6502-WWW makes them, and keeps them out of git (its tools/README.md).
const STILLS = join(REPOS, 'AC6502-WWW/work/stills')
const RENDERS = 'site/public/images/renders'

// Wide enough for a full-bleed figure on a retina display, small enough that a
// chapter with three photographs is still a couple of hundred kilobytes.
const WIDTH = 1600
const QUALITY = 82

/**
 * Every photograph the site uses, and where it comes from.
 *
 * `subject` is what the picture shows — it goes in the page's
 * caption, and it is the thing to check when a photo is re-shot.
 */
const PHOTOS = [
  {
    // The keyboards and the keypad, cut from the same top-down renders as ac6502.org's tours. Run this again
    // after a new render of one of these machines.
    to: 'ace-keyboard.webp',
    out: RENDERS,
    from: join(STILLS, 'ACE/ACE-top.png'),
    crop: '1730x560+345+978',
    subject: 'The ACE Board Rev 1.1 from above: its 67 keys, with the reset button above Esc.'
  },
  {
    to: 'cob-keyboard.webp',
    out: RENDERS,
    from: join(STILLS, 'COB/COB-top.png'),
    crop: '1560x595+275+1045',
    subject: 'The Keyboard Helper Rev 1.1 in its enclosure, from above, with its connectors along the back edge.'
  },
  {
    to: 'kim-keypad.webp',
    out: RENDERS,
    from: join(STILLS, 'KIM/KIM-top.png'),
    crop: '525x738+1487+802',
    subject: "The KIM Board Rev 1.1's keypad from above: 0-F, and the eight command keys."
  },
  {
    to: 'ace.jpg',
    from: join(REPOS, 'AC6502-ACE/Images/Photos/Rev 1.0/ACE.png'),
    subject: 'An ACE Board Rev 1.0, built, from above: the board, its 67 keys, and every connector along the back edge.'
  },
  {
    // The tour chapter walks the board part by part, so it wants the board
    // filling the frame rather than a machine sitting in it.
    to: 'ace-board.jpg',
    from: join(REPOS, 'AC6502-ACE/Images/Photos/Rev 1.0/ACE.png'),
    crop: '3160x1430+95+85',
    subject: 'The top half of the same photograph — the board itself, connectors along the back edge, CPU and ROM in the middle, CF adapter at the right.'
  },
  {
    to: 'ace-keyboard.jpg',
    from: join(REPOS, 'AC6502-ACE/Images/Photos/Rev 1.0/ACE.png'),
    crop: '3030x950+150+1500',
    subject: 'The bottom half — the 67 keys, soldered to the board, with the reset button above Esc.'
  },
  {
    to: 'kim.jpg',
    from: join(REPOS, 'AC6502-KIM/Images/Photos/Rev 1.0/KIM from above.jpg'),
    subject: 'A KIM Rev 1.0 built from separate boards, from above: Main Board, Keypad Card, Keypad Helper and Keypad LCD Helper, with the LED latch on its breadboard.'
  },
  {
    // The keypad on its own, for the page that maps every key to what it does.
    // From the earlier KIM build (the GPIO Card in place of the Keypad Card):
    // its Keypad Helper is the same Rev 1.0, and only the keypad is in the crop.
    to: 'kim-keypad.jpg',
    from: join(REPOS, 'AC6502-KIM/Images/Photos/Rev 1.0/KIM with GPIO Card.png'),
    crop: '1620x1700+1900+900',
    subject: 'The 24-key pad close up: 0–F, and the eight command keys down the sides.'
  },
  {
    // The one portrait photograph on the site, and the only machine here that
    // is a handheld — cropping it to landscape would lose the keyboard, which
    // is half of what the chapter is about.
    to: 'picocalc.jpg',
    from: join(PICOCALC, 'images/PicoCalc.png'),
    subject: 'A PicoCalc handheld showing the boot splash on its square screen, above the QWERTY keyboard and arrow pad.'
  },
  {
    to: 'cob.jpg',
    from: join(REPOS, 'AC6502-COB/Images/Photos/Rev 1.0/COB with Backplane Pro.png'),
    subject: 'The COB Rev 1.0 as built, side on: its cards on a Backplane Pro and a Backplane, the GPIO Card on a Backplane Helper and the Keyboard Encoder Helper.'
  },
  {
    to: 'dev.jpg',
    from: join(REPOS, 'AC6502-DEV/Images/Photos/Rev 1.0/DEV with DEV Output Board.png'),
    subject: 'The first DEV: a DEV Board Rev 1.0 with its four buttons, beside the DEV Output Board Rev 1.0 (retired) with its LCD.'
  },
  {
    to: 'vcs.jpg',
    from: join(REPOS, 'AC6502-VCS/Images/Photos/Rev 1.0/VCS with ROM Cart.png'),
    subject: 'The VCS Rev 1.0 as three boards (Output, Main and Input), with a ROM Cart standing in the slot.'
  },
  {
    // The only photograph showing a machine driving a monitor. Its banner is
    // two major versions stale, which is why the caption dates it (ACCURACY.md
    // A9). It came from ASSETS as docs/public/images/6502.png; the VCS repo
    // keeps it now, with the other photographs of the VCS.
    to: 'family-desk.jpg',
    from: join(REPOS, 'AC6502-VCS/Images/Photos/Rev 1.0/VCS with Keyboard Helper.png'),
    subject: 'A VCS Rev 1.0 with a Keyboard Helper, driving a monitor, on an older BIOS 1.x when BASIC still announced itself as v1.0.'
  },
  {
    // Not a board render — an original photograph, so its source lives in
    // assets/photos/ rather than a sibling repo's Images/.
    to: 'everything-connected.jpg',
    from: join(REPO, 'assets/photos/cables.png'),
    subject: 'The cable kit laid out: VGA, audio, power, PS/2, serial null-modem adapter, a joystick, and a CompactFlash card.'
  },
  {
    to: 'cartridge-burn.jpg',
    from: join(REPO, 'assets/photos/cartridge-burn.png'),
    subject: 'An AT28C256 in the ZIF socket of a TL866 programmer, lid open, with a bare ROM Cart board and a finished cartridge in an earlier Cart Shell beside it.'
  },
  {
    // A CoolTerm window rather than a laptop-and-ACE photo — the placeholder
    // wanted a camera; this is the substitute the site actually ships.
    to: 'serial-terminal.jpg',
    from: join(REPO, 'assets/photos/serial-terminal.png'),
    subject: "A CoolTerm window connected over serial: the BIOS banner, BASIC's own banner, and PRINT 2*2 answered with 4."
  }
]

// ---------------------------------------------------------------------------

const check = process.argv.includes('--check')
let problems = 0

function magick(args) {
  const result = spawnSync('magick', args, { encoding: 'utf-8' })
  if (result.error) {
    throw new Error('ImageMagick is not installed — `brew install imagemagick`')
  }
  if (result.status !== 0) {
    throw new Error(`magick ${args.join(' ')} failed:\n${(result.stderr || '').trim()}`)
  }
}

for (const photo of PHOTOS) {
  const folder = photo.out ?? OUT
  const out = join(REPO, folder, photo.to)

  if (check) {
    if (existsSync(out)) {
      const kb = Math.round(statSync(out).size / 1024)
      console.log(`ok   ${folder}/${photo.to}  (${kb} KB)`)
    } else {
      problems++
      console.log(`MISS ${folder}/${photo.to}  — run \`npm run photos\` on a machine with ${relative(REPOS, photo.from)}`)
    }
    continue
  }

  if (!existsSync(photo.from)) {
    problems++
    console.log(`MISS ${photo.to} — source not found: ${photo.from}`)
    continue
  }

  mkdirSync(dirname(out), { recursive: true })
  magick([
    photo.from,
    // a render is on a clear background, and is shown on this one
    ...(photo.out ? ['-background', '#0a0a0a', '-flatten'] : []),
    ...(photo.crop ? ['-crop', photo.crop, '+repage'] : []),
    // `>` only shrinks: a source smaller than WIDTH is left at its own size
    // rather than upscaled into mush.
    '-resize', `${WIDTH}>`,
    '-strip',
    '-quality', String(QUALITY),
    '-interlace', 'Plane',
    out
  ])

  console.log(`ok   ${folder}/${photo.to}  (${Math.round(statSync(out).size / 1024)} KB)`)
}

if (problems) {
  console.log(`\n${problems} photo(s) missing — import them with \`npm run photos\``)
  process.exit(1)
}

console.log(`\n${PHOTOS.length} photos ${check ? 'present' : 'imported'}`)
