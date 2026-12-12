# Reference Cards

Nineteen sheets, sized for letter paper, meant to be printed and kept next to
the keyboard. Each one condenses a chapter, so a card is a shortcut to something
this guide also explains at length — never the only copy.

They open as plain pages outside the guide. Use your browser's back button to
come back.

## How to print one

Open the card, print, and set:

- **Paper:** Letter
- **Scale:** 100% — not "fit to page", which will shrink the margins away
- **Margins:** None
- **Background graphics:** On — the black bars are part of the design

Every card repeats those settings in a strip along the top of the screen, and
that strip is not printed. The fonts are in the page, so a card printed from a
laptop with no internet looks the same as one printed online.

## The five machines

Two pages each: what the machine is made of, its memory map, and the first things to do with it.

| Card | The chapter it condenses |
|---|---|
| **[The ACE](/cards/ace.html)** | [The ACE](/ace/the-machine) |
| **[The COB](/cards/cob.html)** | [The COB](/cob/the-machine) |
| **[The DEV](/cards/dev.html)** | [The DEV](/dev/the-machine) |
| **[The KIM](/cards/kim.html)** | [The KIM](/kim/the-machine) |
| **[The VCS](/cards/vcs.html)** | [The VCS](/vcs/the-machine) |

## The hardware

| Card | What it covers | The chapter it condenses |
|---|---|---|
| **[Memory Map](/cards/memory-map.html)** | All 64 KB, then RAM and ROM in detail, then every I/O register on the board | [The memory map](/assembly/memory-map) |
| **[Connectors](/cards/connectors.html)** | Every socket and header on an ACE, pin by pin | [Connectors](/reference/connectors) |
| **[Keyboard Layout](/cards/keyboard-layout.html)** | The 67 keys as they sit, and the ones that do something out of the ordinary | [The keyboard](/using/keyboard) |
| **[Keyboard Matrix](/cards/keyboard-matrix.html)** | The 8 × 8 grid behind those keys, with the code each one sends | [The keyboard matrix](/reference/keyboard-matrix) |
| **[Keypad Matrix](/cards/keypad-mapping.html)** | The KIM's twenty-four keys, with the code each one sends and what the display shows | [The keypad matrix](/reference/keypad-matrix) |
| **[Cartridge Symbols](/cards/cartridge-symbols.html)** | Every symbol on a cartridge's label, at its real size, and what it stands for | [The cartridge symbols](/reference/cartridge-symbols) |

## The software

| Card | What it covers | The chapter it condenses |
|---|---|---|
| **[BASIC Reference](/cards/basic-reference.html)** | Every keyword with its syntax, the operator table, every error message, and the three traps that catch everyone | [Every keyword](/basic/reference) |
| **[Kernal Jump Table](/cards/kernal-jump-table.html)** | All {{ kernal.publishedSlots }} published entry points with their registers, grouped by job | [The Kernal](/assembly/kernal) |
| **[Character Set](/cards/character-map.html)** | All 256 glyphs drawn from the video card's own bytes, with names, and what `PRINT` can actually reach | [The character set](/reference/character-set) |

## For BIOS 1.x :bios-tag{v="1"}

| Card | What it covers | The chapter it condenses |
|---|---|---|
| **[BASIC Reference, 1.x](/cards/bios-1-basic-reference.html)** | Every keyword with its syntax, the operators and the error messages | [Every keyword](/basic/reference) |
| **[Kernal Jump Table, 1.x](/cards/bios-1-kernal-jump-table.html)** | Every entry point with its registers, grouped by job | [The Kernal](/assembly/kernal) |
| **[Memory Map, 1.x](/cards/bios-1-memory-map.html)** | All 64 KB, with the Monitor and the character set in the ROM | [The memory map](/assembly/memory-map) |
| **[Monitor Reference](/cards/monitor-reference.html)** | All seventeen commands, and the register display | [The Monitor](/using/monitor) |
| **[F18A Registers](/cards/f18a-registers.html)** | Every register of the pico9918's F18A mode | [Every register](/f18a/registers) |

The cards above this section that describe the ROM are for BIOS 2.x. The rest are the same for both.

## Programs to key in on a KIM

Two sheets with a program laid out byte by byte, for [the LED circuit](/kim/the-machine#build-a-circuit):
**[Binary counter](/cards/archive/kim-led-binary-counter.html)** and
**[KITT scanner](/cards/archive/kim-led-kitt-scanner.html)**.

## Older versions

The BASIC and Monitor cards for BIOS 1.0 to 1.4 are kept under
[`/cards/archive/`](/cards/archive/bios-v1.4-basic-reference.html), for anyone running one.

## Other reference pages

Not cards, but the same job:

- [The character set](/reference/character-set) — all 256 glyphs, and the
  boundary of what `PRINT` will pass
- [Connectors](/reference/connectors) — every pinout
- [The keyboard matrix](/reference/keyboard-matrix) — the 8 × 8 grid
- [The keypad matrix](/reference/keypad-matrix) — the KIM's keycodes
- [The cartridge symbols](/reference/cartridge-symbols) — what the row of symbols on a cartridge's label means
- [Glossary](/reference/glossary) — the words this guide uses, and what they
  mean here
- [Every keyword](/basic/reference) and
  [every error message](/basic/errors) — the BASIC reference in full
- [The memory map](/assembly/memory-map) and [The Kernal](/assembly/kernal) —
  the programmer's reference in full
- [Every register](/picovdp/registers) of the video card of BIOS 2.x, and its
  [256 colors](/picovdp/color)
