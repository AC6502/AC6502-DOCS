#!/usr/bin/env node
/**
 * import-photos.mjs — cut the keyboards and the keypad out of the machines' renders.
 *
 * AC6502-WWW makes the renders, and keeps the full-size ones out of git (its
 * tools/README.md). They are cut and re-encoded here for The Keyboard, The
 * Keypad and The Keypad Matrix.
 *
 *   node scripts/import-photos.mjs           cut them all again
 *   node scripts/import-photos.mjs --check    each one is here (no writes)
 *
 * The cutting runs on a machine that has the renders, and the results are
 * committed. `npm run verify` only runs `--check`, which needs nothing but this repo.
 *
 * Crops are declared, not eyeballed each time: `crop` is `WxH+X+Y` in the
 * source's own pixels, so the same command produces the same picture
 * however many times it is run.
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPOS = resolve(REPO, '..')   // the folder holding the AC6502 repositories
const OUT = 'site/public/images/renders'
// The renders' full-size originals: AC6502-WWW makes them, and keeps them out of git (its tools/README.md).
const STILLS = join(REPOS, 'AC6502-WWW/work/stills')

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
    from: join(STILLS, 'ACE/ACE-top.png'),
    crop: '1649x516+377+995',
    subject: 'The 67 keys of the ACE Board Rev 1.1, from above.'
  },
  {
    to: 'cob-keyboard.webp',
    from: join(STILLS, 'COB/COB-top.png'),
    crop: '1426x448+488+1132',
    subject: 'The 67 keys of the Keyboard Helper Rev 1.1, from above, cut to match the ACE.'
  },
  {
    to: 'kim-keypad.webp',
    from: join(STILLS, 'KIM/KIM-top.png'),
    crop: '466x716+1494+807',
    subject: "The KIM Board Rev 1.1's keypad from above: 0-F, and the eight command keys."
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
  const folder = OUT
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
    '-background', '#0a0a0a', '-flatten',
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
