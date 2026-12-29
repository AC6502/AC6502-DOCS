# Contributing

For anyone changing the guide, its listings or the tools behind them. The [README](../README.md) says how to run the site, and
[site/README.md](../site/README.md) how a page is written.

## What you need

- [Node.js](https://nodejs.org) 22.13 or newer. `npm --prefix site install` sets up the site. The tools in `scripts/` need
  nothing installed.
- To run the samples: the `6502` command from [AC6502-EMULATOR](https://github.com/AC6502/AC6502-EMULATOR), at the version in
  `data/emulator.json`, with [cc65](https://cc65.github.io), [cffs](https://github.com/AC6502/AC6502-CFFS) and
  [bastok](https://github.com/AC6502/AC6502-BASTOK). `npm run preflight` says what is missing.
- To check the screenshots and make pictures: ImageMagick 7 (`magick`).
- To press the buttons on the pages: Google Chrome, or another Chromium that `$CHROME` names.

Run everything from the repository's own folder.

## Before you push

A pull request needs none of this: we run the checks on it. Before a push to `main`:

```sh
npm run verify
```

It takes about a minute, and ends with *Ready to push* or with what failed. A push to `main` publishes the site
(`.github/workflows/deploy.yml` builds it and puts it on GitHub Pages), and nothing on GitHub checks it first.

Each check is a command of its own, to run again by itself:

| Command | What it checks |
|---|---|
| `npm run preflight` | The tools the others need are installed, and the emulator is the version in `data/emulator.json` |
| `npm run check:voice` | The wording of the pages |
| `npm run facts:picovdp -- --check` | The video card's facts are its specification's. Left out if AC6502-PICOVDP isn't beside this repository |
| `npm run cards:check`, `cards:verify` | The printable cards follow their rules, and are what `data/` makes |
| `npm run diagrams:verify`, `embeds:verify` | The diagrams are what `data/` draws, and the programs on pages are what the samples build |
| `npm run photos:check`, `icons:check` | Every picture cut from a render is here, and every icon, at its size |
| `npm run samples` | Every sample, on both BIOS lines. `-- loops` runs those with that word in their name, `-- --bios 1` one line, and `-- --times` says how long each took |
| `npm run screens:verify` | Every screenshot, taken again and compared |
| `npm run build` | The site builds, into `site/.output/public/` |
| `npm run links` | Every link and heading in what was just built, and in these notes. `-- --offline` leaves the network out |
| `npm run demos` | Every button that starts an emulator, pressed in Chrome: it runs the right program, on the right BIOS |

## Voice

The guide is for a person at the machine, or thinking of building one. Use short, plain sentences, in US English, and name the
machine: "the ACE" or "a KIM", never "your ACE". Keep everything about how this repository works off the pages. `npm run
check:voice` stops at the common slips:

| Not on a page | Instead |
|---|---|
| How a fact was checked | The fact. How it was settled goes in [ACCURACY.md](../ACCURACY.md) |
| `data/`, `samples/`, `scripts/` and what is in them | The reader doesn't know this repository exists |
| Line numbers in the BIOS's source | ACCURACY.md has those too |
| *Iframe*, *embed*, *postMessage* | A machine on the page is a machine. The emulator's page has one section about framing it, and may say so there |
| `PRINT "PASS"` in a listing | A program worth running |
| Whether a board has been tested, or built yet | Nothing. Its repository's README says |
| An old version of the BIOS or the emulator | The version in `data/` |

## The facts

The tables come from `data/`, which is read out of the BIOS's source and the video card's specification. Nobody types an address, a keyword or an error message
onto a page by hand.

```sh
npm run facts         # BIOS 2.x, from ../AC6502-BIOS, or from --bios <folder>
npm run facts:check   # the same, changing nothing
npm run facts:bios1   # BIOS 1.x, into data/bios-1/
npm run facts:picovdp # the video card, from ../AC6502-PICOVDP/SPEC.md, or from --spec <file>
```

| File in `data/` | What it has |
|---|---|
| `boot.json` | The version, the header and the way from reset to BASIC |
| `kernal.json` | Every call in the Kernal's jump table |
| `memory-map.json` | The RAM, the ROM, the IO, and the name of everything in them |
| `hardware.json` | The eight IO slots and their registers, and the colors |
| `picovdp.json` | The video card's modes, frame, memory, colors and registers, from its specification |
| `picovdp-words.json` | What the pages say about each register, with its bits. Written by hand. The build checks every name against `samples/lib/6502-VDP.inc` |
| `basic-keywords.json`, `errors.json` | BASIC's keywords and messages |
| `charset.json` | The 256 characters |
| `systems.json` | What is on each machine. Written by hand, from the machines' repositories |
| `basic-examples.json` | An example for every keyword. Written by hand, and run like any other sample |
| `cartridge-symbols.json` | What each symbol on a cartridge's label means. Written by hand |
| `emulator.json`, `kimulator.json` | The emulators' versions, and what their frames accept. Written by hand |

Each made file records the SHA-256 of the sources it was read from.

## Listings

Every listing in the guide is a file in `samples/`, and runs on the emulator before it is printed.

1. Add `samples/<topic>/<name>.bas` or `.asm`, with a `<name>.expect` beside it that says what the machine must answer.
2. `npm run samples -- <name>` runs it. Add `--verbose` to see what the machine printed.
3. Put it on the page with `<<< samples/<topic>/<name>.bas`, on a line of its own.

[samples/README.md](../samples/README.md) has every `.expect` directive. A check that isn't worth showing goes in
`samples/_checks/`.

**The keyword examples** are in `data/basic-examples.json`. Every Keyword prints each one's `example` and `output`, and
`npm run samples -- reference/MID$` runs one.

**A program to run on the page:** add the sample to `EMBEDS` in `scripts/build-embeds.mjs`, run `npm run embeds`, and write
`::emulator{sample="basic/times-table"}`. The program is in the address of the frame, so it is always the one printed above it.
It starts by itself, unless the page says `run: false`, and runs on the reader's BIOS, unless its `.expect` says `bios 1` or `bios 2`.
A sample that reads a disk can't be one, because the frame's disk is blank. Never give a frame `persist`: every frame and the
full emulator share one store, so it would change what the reader's own emulator starts with.

## The printable cards

`site/public/cards/` has the cards, which print on letter paper at 100%, with no margins and with background graphics on. They
share `card.css`, and none has a style of its own.

`npm run cards` makes the ones that come from `data/`, and the cartridge symbols: change `data/` or `scripts/build-cards.mjs`, never the card. The others
are written by hand, and name their source in a comment at the top. `npm run cards:check` holds every card to the same rules.
`cards/archive/` keeps the cards of BIOS 1.0 to 1.4 as they were.

Whatever is on a card is on a page too.

## Pictures

| Picture | Where | Made by |
|---|---|---|
| Screens | `site/public/images/screens/` | `npm run screens`, which types what a reader would into the emulator. `npm run screens:verify` takes them again and compares |
| Diagrams | `site/app/assets/diagrams/` | `npm run diagrams`. The ones for BIOS 1.x, in `bios-1/`, are drawn by hand |
| The keyboards and the keypad | `site/public/images/renders/` | `npm run photos`, from AC6502-WWW's full-size renders |
| The machines, their ports and the tours | `site/public/images/` | [AC6502-WWW](https://github.com/AC6502/AC6502-WWW). These are copies: change them there |
| The Software page's | `site/public/images/software/` | The emulator's own `6502 dbg screen png`, with a game running, doubled in size |
| Icons, and the picture a shared link shows | `site/public/icons/`, `site/public/images/link-card.png` | `npm run icons`, on a Mac |

## After a new BIOS

Unpack the release somewhere out of the way, and work from that:

```sh
mkdir -p /tmp/bios /tmp/bios-1
git -C ../AC6502-BIOS archive v2.3.0 | tar -x -C /tmp/bios
git -C ../AC6502-BIOS archive v1.9 | tar -x -C /tmp/bios-1
npm run facts -- --bios /tmp/bios
npm run facts:bios1 -- --bios /tmp/bios-1
git diff data/           # what changed. Read this first
npm run cards
npm run diagrams
npm run verify           # if a screenshot differs, look at the picture before taking it again with npm run screens
```

A new feature comes with a page that says what to type, and a sample that shows the machine answers. Some pages print the
BIOS's header, and `npm run check:voice` finds the ones that still show the old version.

These are kept by hand, and nothing fails if one is left behind:

- **The cards no tool makes:** `ace.html`, `monitor-reference.html` and the three `bios-1-*.html`. They show the version, and the
  1.x ones repeat facts from `data/`.
- **The includes** in `samples/lib/`, which are AC6502-ASM's.
- **The cartridge symbols** in `site/app/assets/symbols/`, which are AC6502-VCS's. Each BIOS release has one, and
  `reference/cartridge-symbols.md` lists them.
- **The Monitor's `BRK` address** on the pages that show its first screen, which moves with BASIC's code.
- **BIOS 1.x's version** in `scripts/check-voice.mjs` and `scripts/preflight.mjs`.

## After a change to the video card's specification

```sh
npm run facts:picovdp -- --check   # fails if SPEC.md has changed since data/picovdp.json was made
npm run facts:picovdp
git diff data/picovdp.json         # what changed. Each register's own text is in there, to compare
npm run diagrams
```

Bring `data/picovdp-words.json` and the pages in `site/content/picovdp/` up to date with it. If only the SHA-256 changed, the
change was in the specification's prose: read it there.

## After a new emulator

1. Put its version in `data/emulator.json`.
2. `npm run preflight` confirms that it is the one installed.
3. Run `npm run facts`, then `npm run verify`.

`data/kimulator.json` is the same for the KIMulator.

## Addresses

A page's address never changes without a page left at the old one. `site/data/old-addresses.json` lists the addresses of the
guide this site replaced in December 2026, with the BIOS 1.6 guide that was at `/v1/`, and the build makes a page at each that
sends the reader on. When a page moves, add its old address there.

The source of the old guides is in this repository's history, and in its `v1` branch.
