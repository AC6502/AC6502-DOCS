# AC6502-DOCS

The user's and programmer's guide for the **ACE** — the flagship of the AC6502
family of homebrew 65C02 computers. A friendly, tutorial-first manual in the
spirit of the Commodore 64 and VIC-20 books that came in the box, and a
companion to the more technical READMEs in the sibling repos below.

Published at **<https://docs.ac6502.org/>**.

Built with [VitePress](https://vitepress.dev/), deployed to GitHub Pages.

Its replacement, one guide for all five machines, is being built in [`site/`](site/README.md).

**The site describes the BIOS the AC6502-PICOVDP boots (2.2), and every sample, screenshot
and embedded program in it was produced with that card by the emulator pinned in `data/emulator.json`.**
Those are the two versions that move, and both are now gates rather than notes: `npm run check:voice` fails on a
page stating a BIOS version the firmware disagrees with, and `npm run preflight`
fails on an emulator that is not the one in `data/emulator.json`. See
[Maintenance](#maintenance) for what to do when either moves.

> **Read [Voice & style](#voice--style) before writing a page.** It is binding,
> it is enforced by `npm run check:voice`, and it exists because the first pass
> at these docs read like a compliance report. Short version: the guide is about
> the ACE, it talks to a person, and the verification machinery that keeps it
> honest never appears on a page.

## Running locally

Requires Node 22+.

```sh
npm install
npm run docs:dev      # dev server with hot reload
npm run docs:build    # production build to docs/.vitepress/dist
npm run docs:preview  # serve the production build locally
```

To run or regenerate anything that touches the machine, you also need the
emulator CLI and cc65:

```sh
npm run preflight     # what's installed, what's missing, and what to do about it
npm run check:voice   # fail if the docs start talking about the docs
```

## Writing a page

The site is a manual for the **ACE**, addressed to someone sitting at one who
did not build it. It writes "the ACE", not "your ACE" — the reader may be at the
emulator, and nothing on the site should read as though they bought a machine or
as though one is being sold to them. It does not hedge across five machines
either: COB, DEV and VCS live in `docs/family/` for builders, and the KIM is
documented as an ACE add-on in `docs/addons/kim.md`.

| Path | Section |
|---|---|
| `docs/index.md`, `docs/the-ace.md` | Introduction |
| `docs/getting-started/` | Setting up through to troubleshooting |
| `docs/using/` | Everything you do at the prompt |
| `docs/addons/` | Hardware that changes what the machine is |
| `docs/basic/` | The BASIC guide — tutorial, then reference |
| `docs/crossdev/` | Building on your own computer: cc65, the templates, debugging, testing |
| `docs/assembly/` | The assembly guide — the 65C02, the memory map, the Kernal, then a chapter per peripheral |
| `docs/software/` | Programs other people have written, linked rather than hosted |
| `docs/family/` | The other four machines, for builders |

Depth that would break the flow goes in a `::: details` or `::: tip` block
rather than out of the chapter.

### Voice & style

Binding, and enforced by `npm run check:voice`. The whole of it is that a page
is written from the seat, not from the harness — the reader came for the
machine, and everything this repository does to stay honest is none of their
business.

| Rule | Instead |
|---|---|
| No verification vocabulary — *GREP*, *SCHEM*, *RUN-verified*, *verified against* | Say the thing. How it was checked belongs in `ACCURACY.md` |
| No fact-base plumbing — `data/*.json`, *the fact base*, `npm run facts` | A generated table should just look like a table |
| No source citations — `Kernal.asm:1234` | Line numbers belong in `ACCURACY.md` |
| No project management — phase numbers, script names, `samples/` | The reader does not know this repository exists |
| No embed mechanism — *iframe*, *base64*, *embed*, *postMessage* | A machine on the page is a machine. The one exception is the section of the emulator chapter that teaches framing one, where the mechanism is what the reader came for |
| No `PRINT "PASS"` in a listing | A shown program should do something worth doing |
| American English, American idiom | color, behavior, center, gray, initialize |
| "the ACE" or "an ACE", never "your ACE" | The reader may not own one, and none of this is selling them one |

Two version numbers are checked rather than trusted: any version a page states
next to the word *BIOS* has to be the one the firmware reports, and any
three-part version has to be the pinned emulator release. Both are quoted from
machines inside code fences, where nothing can interpolate.

`ACCURACY.md` is this project's own working notes. **None of its vocabulary
belongs on the site.**

## The fact base

`data/*.json` is the machine's truth, extracted mechanically from the BIOS
source so the docs write against it instead of re-deriving it. Every table on
the site is generated from these files at build time — no address, opcode,
keyword or error string on this site is typed in by hand.

```sh
npm run facts         # regenerate data/, and check samples/lib/6502-VDP.inc against it
npm run facts:check   # fail if either is stale (run before committing)
npm run facts:bios1   # the same for BIOS 1.x, into data/bios-1/ (-- --check to compare)
```

| File | Extracted from |
|---|---|
| `boot.json` | Version, the header, and the path from reset to BASIC — `BIOS.inc`, `BASIC.asm`, `Kernal.asm` |
| `kernal.json` | All 72 published jump-table slots plus the reserved range — `Kernal.asm` |
| `memory-map.json` | RAM regions, ROM segments, I/O window, every named symbol — `BIOS.inc`, `BIOS.cfg` |
| `hardware.json` | `HW_PRESENT` bits, the eight I/O slots and their registers — `BIOS.inc` |
| `basic-keywords.json` | Every keyword, token and dispatch target — `BASIC.asm` |
| `errors.json` | BASIC's message strings, verbatim — `BASIC.asm` |
| `charset.json` | The 256 glyphs of PICOVDP font `$00` — `tests/fixtures/cp437-font.hex`, checked against the SHA-256 in AC6502-PICOVDP's SPEC; names from `scripts/lib/cp437-names.mjs` (v1.6's `Chars.asm`) |
| `systems.json` | The five machines. **Hand-maintained** from the KiCad READMEs, confirmed against the schematics. The ACE record describes the machine as shipped — banked RAM and storage included — with build-time caveats in `builderNotes`. |
| `basic-examples.json` | Syntax, summary and a worked example for all 100 BASIC keywords. **Hand-authored, machine-checked** — see below. |

The extractor needs an `AC6502-BIOS` source tree (`--bios <path>`, `$BIOS_SRC`, or
`../AC6502-BIOS` beside this repo). The generated files are committed, so
building the site and running CI need only this repo.

The committed files were extracted from **tag `v2.2.0`** (`1603ed1`), which
reports `v2.2` — what the footer and `check:voice` hold every page to. Each file's `$meta.sources`
records the SHA-256 of every BIOS file it was read from, so a fact base built
from a different tree is visible in the diff rather than only in the numbers.

Each record carries its provenance: `source` names the file and line it came
from, and `check` records which verification method backs it. Anything read
from a README is rank 4 and stays `verified: false` until a running sample
proves it.

## Adding and verifying a sample

Every code listing in the docs is a real file under `samples/`, included into
the Markdown by path, and executed against the emulator so the prose can never
drift from tested output.

1. Add `samples/<topic>/<name>.bas` (or `.asm`, `.prg`) plus a sibling
   `.expect` file saying what must be true. The harness refuses to run a
   listing that has no `.expect`.
2. `npm run verify` boots the emulator, runs every case, and prints `ok`/`FAIL`
   per case, on BIOS 2.x and on 1.x. `npm run verify -- <name>` runs one, and `-- --bios 1` runs one line; add `-- --verbose` to see
   what the machine actually printed.
3. Reference it from a chapter with VitePress's snippet import so the page
   embeds the tested file:
   `<<< @/../samples/basic/times-table.bas`

A sample that a chapter *shows* has to be a program worth running, and asserts
on its own real output — never `PRINT "PASS"`. Pure regression cases go in
`samples/_checks/`, are never displayed, and may assert however they like.

[`samples/README.md`](samples/README.md) documents the `.expect` directives and
the boot-once/restore-per-case method. `samples/_harness/` holds a case that
asserts something untrue on purpose, so the suite is proved able to fail.

### The keyword examples

The BASIC reference needs a working example for each of 100 keywords, which is
too many to want as 200 files. They live instead in `data/basic-examples.json`,
one entry per keyword, and the same harness runs every one of them:

```sh
npm run verify -- reference/        # just the keyword examples
npm run verify -- reference/MID$    # just one
```

An entry's `example` lines are typed into the machine and its `output` lines are
asserted verbatim — and those are the same two arrays the reference page
renders, so what the page prints under a listing is what the machine printed
under it. A block beginning with a line number is typed in and `RUN`; anything
else runs as it is entered. `run: false` covers the entries that type a program
in only to `LIST` it or load it back off a card. A keyword whose effect is a
picture — a border, a sprite, a scrolled layer — has `result` prose instead of
`output`, and a `picture` digest that holds the prose to the machine, as the
`.expect` directive of the same name does.

That file is the one thing in `data/` that is **not** generated. What a keyword
is for, and the shortest example worth printing, are writing decisions — and
its `syntax` field is also where the BIOS README's seven wrong keyword syntax
lines get corrected (ACCURACY.md A25).

CI runs the same harness on every push via `.github/workflows/verify.yml`,
which builds the emulator CLI and cc65 from source on the runner.

## The reference cards

`docs/public/cards/*.html` are printable quick-reference sheets, served raw at
`/cards/` outside the VitePress chrome. Print them at **letter, 100% scale,
margins off, background graphics on** — the black header and footer bars are
part of the artwork.

They all share one print stylesheet,
[`docs/public/cards/card.css`](docs/public/cards/card.css), which self-hosts
Bebas Neue and Source Code Pro so a card printed offline looks identical to one
printed online. A card picks a size regime with a body class — `card` for a
dense reference sheet, `card placard` for one read at arm's length — and sets
its column widths with custom properties. It never carries CSS of its own.

**Five are generated** from the fact base — the BASIC, Kernal, memory-map,
character-set and keyboard-layout sheets. Edit `data/`, or
the layout in `scripts/build-cards.mjs`, never the HTML. The rest come
from schematics and firmware rather than from the ROM, so they are hand-written
with their source cited in a comment at the top of the file.

```sh
npm run cards         # regenerate the five that come from data/
npm run cards:verify  # fail if a checked-in copy has drifted (in verify + CI)
npm run cards:check   # no external requests, no inline CSS, real letter pages
```

Every card is indexed at [`/reference/`](docs/reference/index.md) and linked
from the chapter it condenses. **Nothing lives only on a card** — if you add a
fact to one, add it to a chapter too.

`cards/archive/` holds superseded sheets: the BIOS v1.0–v1.4 references and the
two KIM LED walk-throughs. They are kept as the record of what each firmware
release documented, not as current documentation.

Everything under `assets/` moved out of `AC6502-ASSETS`, and the migration is
re-walked rather than remembered:

```sh
npm run migrate         # re-run the migration from an AC6502-ASSETS checkout
npm run migrate:check   # fail if that repo holds anything this one doesn't
```

## Pictures

Three kinds, three pipelines, and one rule: **a picture ships when it shows
something the prose cannot say as quickly.** Each pipeline is its own ledger:
`npm run screens:verify` re-takes the screenshots, `npm run diagrams:verify`
redraws the diagrams, and `npm run photos:check` fails on a photograph a page
references but the repo does not hold.

```sh
npm run screens       # re-take every emulator screenshot
npm run diagrams      # redraw every diagram
npm run diagrams:verify   # fail if a checked-in drawing has drifted (in verify + CI)
npm run photos        # re-import the photographs from the KiCad repos
npm run photos:check  # fail if one a page references is missing (in verify + CI)
```

**Screenshots** (`docs/public/images/screens/`) come off a real machine:
`scripts/capture-screens.mjs` boots the emulator with a video console, types
what a reader would type, and reads the screen with `dbg screen png`. Where a
shot shows a program it names the file under `samples/` that the chapter
displays, so the picture cannot drift from the listing beside it.
`npm run screens:verify` re-takes every one into a scratch directory and
compares it with the committed file pixel for pixel, and CI runs it after the
samples. Pixels rather than bytes, because the ImageMagick on a Linux runner
encodes the same picture into different bytes than a Mac's.

**Diagrams** (`docs/.vitepress/diagrams/`) are drawn by
`scripts/build-diagrams.mjs`, nine of the fifteen straight out of `data/`. They
carry no color: every shape is `currentColor` at a fixed opacity, which is what
lets one file serve the light and the dark theme. That is also why they are
inlined into the page by `<Diagram>` rather than linked as an `<img>` — an
`<img>` is a separate document and cannot see the site's variables. Style them
in `docs/.vitepress/theme/style.css`, under the `.dg-*` classes.

**Photographs** (`docs/public/images/photos/`) are imported from the `Images/`
directory of each KiCad repo — plus `AC6502-PICOCALC/images/`, since that machine
is firmware rather than a board — by `scripts/import-photos.mjs`, which records
the crop and the resize so the same command produces the same picture. The
sources live in sibling repos, so the import runs on a machine that has them and
the outputs are committed; CI only checks that every declared file is present.

Pages use three components, all registered in
[`docs/.vitepress/theme/index.ts`](docs/.vitepress/theme/index.ts):

```
<Figure src="/images/photos/ace.jpg" alt="…" caption="…" />      a photograph
<Figure src="/images/screens/wozmon.png" alt="…" caption="…" screen />
<Diagram name="memory-map" caption="…" />                        a drawing
<PlaceholderImage label="…" caption="…" />                       not shot yet
```

A placeholder's caption **describes the picture and nothing else** — no phase
numbers, no script names, no accuracy notes.

## Icons and link previews

Not pictures on a page — the pictures of the *site*. `scripts/build-icons.mjs`
sizes them all out of `assets/branding/`, and the head tags that point at them
are in [`docs/.vitepress/config.mts`](docs/.vitepress/config.mts).

```sh
npm run icons        # redraw every icon and the link-preview card
npm run icons:check  # fail if one is missing or the wrong size (in CI)
```

Two things this fixes, both of which look like a favicon problem and are not:

- **"Add to Dock" showed the wrong icon.** The site used to live under
  `acwright.github.io`, beside the other projects' sites, and Safari files a
  site's icon by host rather than by path — so this site, which declared no
  `site.webmanifest`, inherited the icon of a sibling project that does.
  `docs/public/site.webmanifest` gives it its own `id`, which is what tells the
  two apart. Since 2026-12-10 the site has a host of its own,
  `docs.ac6502.org`, and the manifest stays.
- **A shared link had no picture.** `og:image` was a root-relative path, which
  Open Graph does not allow and scrapers drop, and it pointed at a square, which
  renders as a thumbnail beside the text. It is now an absolute URL to
  `images/og-card.png` at the 1.91:1 a large card wants.

The small sizes come off the hand-pixeled `favicon.ico` rather than the big
mark: sixteen pixels of deliberate drawing beats any downscale of a wordmark,
which turns to mush below about 48px. Everything from 180px up comes off the
mark itself. Same arrangement as the photographs — drawing needs ImageMagick and
a Mac system font, so the outputs are committed and CI only checks they are
there at the size the manifest promises.

`docs/public/favicon.ico` is not written by this script. It is copied
byte-for-byte out of `AC6502-ASSETS` by the migration, which fails if the two ever
differ, so it stays the 16×16 original and the PNGs carry the sizes it lacks.

## Running machines on a page

Thirty-two machines sit on twenty-two pages, each beside the listing it belongs
to, in a frame around an emulator's second web entry point. Thirty-one are
ACEs; the thirty-second is the KIM, below. Both pages are served from the same
origin as this site, so a frame costs no third-party request and no CSP
allowance.

```
<Emulator caption="…" />                             an empty machine
<Emulator sample="basic/times-table" caption="…" />  loaded and RUN
<Emulator sample="basic/goto-loop" :run="false" />   loaded, not run
<Emulator sample="basic/tune" sound caption="…" />   starts unmuted
```

To add one:

1. Add the sample's path to `EMBEDS` in `scripts/build-embeds.mjs`.
2. `npm run embeds`, which writes the program's bytes into `data/embeds.json`
   using the same tools the harness uses — `bastok` for a BASIC listing, `cl65`
   for an assembly one.
3. Put `<Emulator sample="…">` on the page, next to the listing it belongs to.

The program travels in the URL rather than being fetched, so a chapter is
self-contained on the dev server as well as the deployed site — and, more to the
point, **the program that runs cannot be a different program from the one
printed above it**. `npm run verify` rebuilds every payload and fails if a
listing has moved without its bytes moving with it.

Four rules the component enforces rather than documents:

- **The frame enters the DOM on the click and not before**, so it is absent from
  the built HTML and from print, and a page with four machines on it emulates
  nothing until asked.
- **An embed never replaces a picture.** Every page that gained one kept the
  screenshot it had; print and no-JS readers lose nothing.
- **There is no `persist` prop.** Persistence is one IndexedDB record per
  origin, shared with the full web emulator on this same origin — an embed that
  saved its own small card would become what a reader's app restores. The
  parameter is not accepted rather than defaulted off.
- **Captions describe the machine, not the mechanism.** `npm run check:voice`
  fails on *iframe*, *base64*, *embed* and *postMessage* anywhere under `docs/`
  except one section of the emulator chapter, which is the one place the
  mechanism is what the reader came for.

Samples that read a memory card are not embeddable — the frame's card is blank,
and the smallest image `cffs` makes is a megabyte, which is not going in a URL.

### The KIM

The KIM chapter carries a machine too, and it is a different machine: different
firmware, a keypad and a two-line display in place of the video and the
keyboard, and its own emulator at `AC6502-KIMULATOR`, pinned in
`data/kimulator.json`.

```
<KIM breadboard="led-latch" caption="…" />
```

`<KIM>` is a separate component rather than a mode of `<Emulator>`, for the same
reason the two emulators are separate applications: the contracts overlap
without agreeing, and one component taking a `machine` prop would let a KIM page
reach for `prg64`, get silence, and read as a broken listing rather than a
parameter that was never going to work. `scripts/check-links.mjs` holds each
component to its own contract.

It ships no program in the URL, which is the one rule `<Emulator>` has that this
does not need. The ACE component carries the printed listing as `prg64` so a
**Run this** button cannot run something else; here the reader keys the bytes in
from the card themselves, which is the exercise, so there is nothing to keep in
step. The machine arrives with the LED latch on the bus at `$9400` and an `ESC`
already pressed — the firmware boots to a splash and holds there for `ESC` and
nothing else, so a frame that sent nothing would show a waiting machine rather
than a working one.

Both frames take the width of the page's column rather than the size their
contract names. Neither emulator scales in whole steps, so the contract figures
are read as proportions and the machine is as big as the column allows.

## Accuracy

[`ACCURACY.md`](ACCURACY.md) is the ledger of every place a document in this
ecosystem disagrees with the machine, what the machine actually does, and how
that was established. A later phase fixes each open item in the repo that got
it wrong, not just in these docs.

This file and `ACCURACY.md` are the project's own working notes. **None of their
vocabulary belongs on the site** — see [Voice & style](#voice--style).

## Maintenance

This site is generated from a machine that is still being worked on. Almost
everything on it — the tables, the cards, the diagrams, the listings, the
screenshots — is derived from the BIOS source or produced by running the ROM,
so the day the firmware moves, a lot of pages are quietly wrong until someone
re-derives them. These are the steps that do it, and the order matters.

### The rule

**A new BIOS feature ships with a docs page and a passing sample.** Not a
release note, not a line in a table: a chapter that tells a reader what to type
and a file under `samples/` that proves the machine answers. A feature nobody
can find and nobody has run is not finished. The same goes the other way — a
statement the ROM stops accepting is a broken sample, and the harness will say
so before a reader does.

### After a BIOS release

Run these in order against the release's tag, not a branch that moves on. Unpack
it somewhere out of the way, which leaves the BIOS repository alone. Each one
either prints `ok` or tells you what moved.

```sh
mkdir -p /tmp/bios-v2.2.0 && git -C ../AC6502-BIOS archive v2.2.0 | tar -x -C /tmp/bios-v2.2.0
npm run facts -- --bios /tmp/bios-v2.2.0 # re-extract data/ from the BIOS source
git diff data/        # read this — it is the release notes, mechanically derived
npm run cards         # the five generated cards follow the fact base
npm run diagrams      # so do nine of the fifteen diagrams
npm run verify        # every listing, every keyword example, against the new ROM
npm run screens:verify # did anything the reader looks at change?
npm run links         # nothing above should have broken a link, but check
```

`git diff data/` is the important one and the easy one to skip. It is the only
place the firmware's changes show up as a list, and every later step is
downstream of it. A new Kernal slot, a renamed error string, a moved buffer —
all of it appears there first.

If `npm run screens:verify` reports drift, **look at the picture before
accepting it**: run `npm run screens` and open what changed. A screenshot that
changed because the header gained a line is a fix; one that changed because a
demo now crashes is a bug the harness may not have caught.

### Bumping the documented version

`data/boot.json` carries the version string, extracted from `BIOS.inc`, and the
site footer reads it at build time — so for the footer, `npm run facts` is the
whole bump.

Pages are not all so lucky. A handful state the version in prose, and a few
show the boot header as a transcript inside a code fence, where nothing can
interpolate. Those are typed by hand and have to be edited by hand — which is
exactly how the sheets this site replaced ended up describing a v1.0 ROM. So
`npm run check:voice` fails on any version stated next to the word *BIOS* that
disagrees with the fact base:

```
docs/reference/glossary.md:24  stale BIOS version — "BIOS v1.6"
       the firmware reports v2.2; re-run `npm run facts` and fix the page
```

Links into `cards/archive/` are exempt, since naming an old version is what
that directory is for, and so is a line that links the BIOS 1.6 edition at
`/v1/`, which is how a page points an owner of an older machine at
the reference for it. Only the line carrying the link is exempt.

The emulator version is pinned in `data/emulator.json`, hand-authored like
`basic-examples.json`, and it is a gate: `npm run preflight`
compares `6502 --version` against it and fails on anything else. That matters
more than it used to, because three different things now come off one release —
the samples' output, the screenshots' pixels, and the bytes of every program a
chapter offers to run. A run on a different release is not the check it looks
like.

`npm run check:voice` covers the other half, the numbers a page states in prose:
every three-part version in `docs/` has to be the pinned one, which catches the
two chapters that quote `6502 --version` and `6502 dbg info` inside a code
fence, where nothing can interpolate.

`data/kimulator.json` pins the KIM's emulator the same way, and is not part of
that gate: no sample, screenshot or payload comes off that release, so there is
nothing for `npm run preflight` to compare. What it pins is the embed contract
the link checker holds the `<KIM>` component to.

To bump it:

```sh
# 1. Edit data/emulator.json, then:
npm run preflight     # confirms the installed CLI is the release you named
npm run facts         # a new bundle may carry a rebuilt ROM — read git diff data/
npm run verify        # samples and embedded payloads, against the new release
npm run screens:verify
npm run links         # frame parameters are checked against the contract here
```

Bump `EMULATOR_REF` in `.github/workflows/verify.yml` to the matching tag in the
same commit, or CI will build a different emulator from the one preflight
demands.

bastok is pinned the same way, by `BASTOK_REF` (`v1.1.0`, the first release
with BIOS 2.x's token table). `scripts/build-embeds.mjs` runs it with
`--bios 2` and `-q`, so a missing flag would tokenize a new keyword as letters
without a word of warning; `npm run preflight` refuses a bastok older than the
pin. A later bastok that changes the 2.x table shows up as `npm run
embeds:verify` naming the listings whose bytes moved.

### Superseded documentation

Old BIOS reference cards move to `docs/public/cards/archive/` rather than being
deleted — they are the record of what each firmware release documented. They
are outside `npm run cards:verify`, so they are never regenerated against a ROM
they never described, but `npm run cards:check` still holds them to the print
rules like any other card.

### Editing the BIOS 1.6 edition

Branch `v1` is the frozen legacy edition published under `/v1/` (see
[Deploying](#deploying) for how it gets there). Its own README sets the rule:
fix mistakes there, put new material on `main`. Frozen means the firmware it
describes stops moving, not that the pages can never be touched — and a gap
counts as a mistake, so something that was always true of the 1.6 machine and
simply never got written down belongs there too.

Most changes do not. A page only earns a `v1` edit if it is true of a machine
with a TMS9918A, BIOS 1.6 and **a Monitor** — and then it has to be *written*
for that machine, not pasted across. The two editions describe different
hardware, and the copy that reads correctly on `main` usually names something
1.6 does not have.

Work in a worktree rather than switching branches, so `main` stays where it is:

```sh
git worktree add ../6502-DOCS-v1 v1
cd ../6502-DOCS-v1
npm ci                  # its own node_modules — the branch has its own lockfile
```

Then, before committing:

```sh
npm run check:voice
npm run docs:build
npm run links:offline
```

Those three are the gates that matter here, and the build one is not optional:
`main`'s deploy builds this branch into the same artifact, so **a `v1` that
fails to build takes the whole site down with it**, both editions at once.

`npm run verify` and `npm run preflight` are a different story. This branch pins
emulator 2.7.0 and `main` pins 3.7.2, and preflight fails on anything else. But
on this branch `npm run verify` never calls preflight, and nothing else checks
the version: it runs whatever `6502` is installed, so with `main`'s emulator
installed it fails, and the failures are false. To run it here, point it at a
checkout of AC6502-EMULATOR at `v2.7.0`, built:

```sh
SIXFIVEOHTWO="node <EMULATOR>/out/cli/index.js" npm run verify
```

or leave it to CI, which runs both editions, each against the release its
branch names. That pin is the reason these are two branches and not two
directories.

Push `v1` first and `main` second when a change touches both. A push to `v1`
dispatches `main`'s deploy, and a push to `main` builds `v1` from its current
head, so that order gets both editions into one final run. Then put the
worktree away:

```sh
git worktree remove ../6502-DOCS-v1
```

### Checking links

```sh
npm run links           # the built site plus this repo's notes, network included
npm run links:offline   # structure and anchors only, no network
```

Needs `npm run docs:build` first: it reads the build, not the Markdown, which
is how it sees component `src`s, the raw HTML cards and every anchor. An HTTP
error fails it; a host that refuses the connection outright, or answers 429, is
reported as unchecked — a reset is not an answer, and neither is "you are asking
too often" from a shared CI address. It runs in CI after the build.

`github.com` links are checked through the API, which answers honestly where an
anonymous page request answers 429. Set `GITHUB_TOKEN` and the quota goes from
sixty an hour *per address* to five thousand per token; CI passes
`github.token` for exactly that reason, since a runner's address is shared with
every other Actions job on it. Without one the check still works — sixty an hour
is plenty for one person — and an exhausted quota reports as unchecked rather
than as a broken link.

It also checks each emulator frame's query strings against the parameter table
in `data/emulator.json` or `data/kimulator.json`. A frame ignores a parameter it
has never heard of, by design, so that a page pinned to an old release keeps
working — which means a misspelled or renamed parameter here would fail silently
and forever. Four places are covered: the examples the emulator chapter prints,
the starter page a reader is invited to upload, and the `<Emulator>` and `<KIM>`
components, whose URLs are assembled in the browser and appear as text nowhere.

The two contracts are checked separately rather than as a union, matched by the
host the URL names. They overlap — both take `bin`, `autotype` and `controls` —
and the overlap is the trap: `prg64=` on a KIM is a parameter for a BASIC the
machine does not have, and the union would wave it through.

## Deploying

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the
site and publishes it to GitHub Pages automatically. No manual steps.

The same run builds the frozen legacy edition from branch `v1` (cut from `main`
at `929524c`, BIOS v1.6 and emulator 2.7.0) and publishes it under
`/v1/`. Pages takes one artifact for the whole site, so both editions
always deploy together, and a `v1` that fails to build fails the deploy. A push
to `v1` runs its `redeploy.yml`, which starts this workflow on `main`; the
**Run workflow** button on `deploy.yml` does the same by hand.

## Repository layout

| Path | Purpose |
|---|---|
| `docs/` | VitePress site source (pages, theme, public assets) |
| `docs/public/cards/` | Printable HTML quick-reference cards, served raw at `/cards/` |
| `data/` | Machine-readable fact base, generated — consumed by the docs at build time |
| `samples/` | Verified BASIC/assembly listings backing every listing in the docs, plus the starter page under `samples/embed/` |
| `scripts/` | Fact extractor, sample harness, voice check, link check, toolchain preflight, asset migration, card/diagram/embed builders, screenshot capture, photo import |
| `docs/.vitepress/diagrams/` | Generated SVG diagrams, inlined into pages by `<Diagram>` |
| `docs/public/images/` | Screenshots, photographs and branding, served as-is |
| `docs/public/schematics/` | Schematic PDFs a chapter links for download, served as-is |
| `assets/` | Design sources — logos, label artwork, the KIM LED demo's KiCad project, and the `.afdesign`/`.numbers` originals pending HTML recreation. Never served; see [`assets/README.md`](assets/README.md). |
| `ACCURACY.md` | Ledger of factual discrepancies found and fixed |

## Sibling repositories

| Repo | Purpose |
|---|---|
| [AC6502-BIOS](https://github.com/AC6502/AC6502-BIOS) | Shared BIOS — Kernal, BASIC, Monitor. Source of truth for software behavior. |
| [AC6502-EMULATOR](https://github.com/AC6502/AC6502-EMULATOR) | Desktop/browser emulator and CLI used to verify every sample in these docs. |
| [AC6502-PICOCALC](https://github.com/AC6502/AC6502-PICOCALC) | The same machine as firmware for a ClockworkPi PicoCalc — documented in `docs/using/picocalc.md`. |
| [AC6502-ACE](https://github.com/AC6502/AC6502-ACE) | **The machine this site documents.** All-in-one single-board computer. |
| [AC6502-COB](https://github.com/AC6502/AC6502-COB) | Backplane and card-based system. Builder-facing. |
| [AC6502-DEV](https://github.com/AC6502/AC6502-DEV) | Teensy-emulated CPU development vehicle. Builder-facing. |
| [AC6502-KIM](https://github.com/AC6502/AC6502-KIM) | Keypad/LCD boards — an ACE add-on, and a standalone build. |
| [AC6502-VCS](https://github.com/AC6502/AC6502-VCS) | Cartridge-based console. Builder-facing. Also holds the Flash Cart, the Flash Helper that programs it, and `6502-flash`. |
| [AC6502-PRG](https://github.com/AC6502/AC6502-PRG) | Cross-dev template for RAM programs. |
| [AC6502-CRT](https://github.com/AC6502/AC6502-CRT) | Cross-dev template for cartridges and banked Flash Carts. |
| [AC6502-BIN](https://github.com/AC6502/AC6502-BIN) | Cross-dev template for raw binaries with no BASIC stub. |
| [AC6502-ASM](https://github.com/AC6502/AC6502-ASM) | Small assembly programs — demos, samples, scratchpads and tests, one directory each. Also the copy of `6502.inc` and `6502-VDP.inc` that this site's samples are kept in step with (see [`samples/README.md`](samples/README.md)). Games and applications live in repositories of their own. |
| [AC6502-BAS](https://github.com/AC6502/AC6502-BAS) | The same, in BASIC: short listings, one directory each. |
| [AC6502-C](https://github.com/AC6502/AC6502-C) | The same, in C: short programs built with cc65, plus `6502.h` and the `6502.lib` they link against. |
| [bastok](https://github.com/AC6502/AC6502-BASTOK) | BASIC tokenizer (`.bas` text → `.prg`). |
| [cffs](https://github.com/AC6502/AC6502-CFFS) | CompactFlash disk image tool. |
| [bin2woz](https://github.com/acwright/bin2woz) | Binary → Wozmon paste-able upload helper. |
| [TMS9918-EDITOR](https://github.com/acwright/TMS9918-EDITOR) | Character/screen/sprite editor. |

## License

[MIT](LICENSE).
