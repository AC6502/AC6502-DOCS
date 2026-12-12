---
bios: 1
other: /assembly/graphics
---

# The TMS9918A's Modes

Text mode is one of four things the video card can do. The other three draw
pixels, and getting into them means setting the card's eight mode registers
yourself — the Kernal has no calls for it, because there is no one right way to
lay out a screen.

All three are 256 × 192 pixels. What differs is how much color you can afford
and how much memory it costs.

| Mode | Cells | What you get |
|---|---|---|
| **Graphics I** | 32 × 24 of 8 × 8 | 256 patterns, and one color pair per *group of eight* patterns |
| **Graphics II** | 32 × 24 of 8 × 8 | Every cell its own pattern, and a color pair for every pixel row |
| **Multicolor** | 64 × 48 blocks of 4 × 4 | Straight color, no patterns to think about, chunky pixels |

Sprites work in all three: 32 of them, 8 × 8 or 16 × 16, one color each, moved
by writing a coordinate.

## Getting into one

The recipe is the same every time:

1. **Blank the display** by clearing bit 6 of register 1. Nothing on screen
   while you load, so nothing flickers.
2. **Write the eight mode registers** — screen mode, and where in the card's
   16 KB each table lives.
3. **Fill the tables**: patterns, colors, names, and a sprite list that is at
   least terminated.
4. **Un-blank.**

And to get out again, `InitVideo` followed by `VideoClear` puts text mode and
the character set back exactly as they were.

::warning{title="Interrupts and the card do not mix"}
Every register write is a *pair* of bytes to the same address. An interrupt in
between, whose handler also talks to the card, leaves both of you out of step.
Use `sei` before touching the registers and `cli` afterwards, and
`cli` before waiting for a key, because keys arrive by interrupt.
::
