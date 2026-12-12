---
bios: 2
other: /f18a/scrolling
---

# Tiles and Layers

A layer is a grid of cells, and the card has two of them. Both work the same way, in every layout: a name table says which tile
is in each cell, a pattern table says what each tile looks like, and something says what color it is.

Layer 0's registers are `$10` to `$16`, and layer 1's are the same again at `$18` to `$1E`. On this page, `L0CTRL` means either.

## Bits per pixel

The low two bits of `L0CTRL` say how many bits each pixel of a tile has. The two layers can differ.

<<< table picovdp-depths

A tile is stored a row at a time from the top, and the leftmost pixel is in the highest bits. So at 1 bit a row is one byte, with
bit 7 at the left. At 4 bits it is four bytes, and the first hex digit is the first pixel.

In Text a cell is six pixels wide at any depth, and the card draws the left six of each row.

::tip{title="Fewer bits load faster"}
The card draws all four at full speed. What costs is sending them: a set of 256 tiles is 2 KB at 1 bit, and 16 KB at 8. At
1 MHz that is the difference between a blink and a pause.
::

## Where a cell's color comes from

Bits 3 and 2 of `L0CTRL` choose where the card looks for a cell's attribute byte:

| `L0CTRL` | One byte for | Where it is | Good for |
|---|---|---|---|
| `VC_LCTRL_ATTR_CELL` | Each cell | `L0ATTR` + the cell | Most things. Two cells with the same tile can have different colors |
| `VC_LCTRL_ATTR_GROUP` | Each eight tiles | `L0ATTR` + tile ÷ 8 | 32 bytes to color a whole screen, as a TMS9918A does |
| `VC_LCTRL_ATTR_ROW` | Each row of each tile | `L0ATTR` + tile × 8 + row | Eight pairs of colors down the height of one tile |
| `VC_LCTRL_ATTR_NONE` | Nothing | | One set of colors for the whole layer |

The middle two are meant for 1 bit a pixel. They work at the others, and the byte they find is the kind described below.

**At 1 bit,** an attribute byte is two colors: the high digit for the 1s and the low digit for the 0s.

**At 2, 4 and 8 bits,** it is this:

| Bits | Name | What it does |
|---|---|---|
| `3–0` | `VC_ATTR_SUBPAL` | Which set of colors. At 4 bits, the palette row. Not used at 8 bits |
| `4` | `VC_ATTR_FLIPH` | Flip the tile left to right |
| `5` | `VC_ATTR_FLIPV` | Flip it upside down |
| `6` | `VC_ATTR_PRIORITY` | [In front of sprites](#what-is-in-front-of-what) |
| `7` | `VC_ATTR_BIT8` | Add 256 to the tile's number, which is how a layer reaches 512 tiles. Not used at 8 bits |

**With no attribute bytes,** nothing flips, nothing is lifted forward, and there are 256 tiles. At 1 bit the colors are the two in
`COLOR`.

## Which color is that?

Every pixel ends up as one of the palette's 256 entries:

| Bits | The entry |
|---|---|
| 1 | `L0PAL` × 16 + the digit for that pixel |
| 2 | (`L0PAL` AND 3) × 64 + bits 3–0 of the attribute × 4 + the pixel |
| 4 | Bits 3–0 of the attribute × 16 + the pixel. With no attributes, `L0PAL` × 16 + the pixel |
| 8 | The pixel |

So at 4 bits each cell picks one of the sixteen palette rows, and at 2 bits one of sixteen sets of four.

## Color 0

A pixel of 0 is transparent, and whatever is behind the layer shows there. At 1 bit that goes for the digits of the attribute
byte: color 0 is transparent as a foreground or a background.

Set `VC_LCTRL_OPAQUE` in `L0CTRL` and 0 is a color like any other. That layer then hides everything behind it, which suits the
layer at the back and not the one at the front.

## What is in front of what

::diagram{name="picovdp-priority" caption="The seven levels. What is higher in the picture is in front."}
::

With no priority bits set, there are four: the backdrop, layer 0, the sprites and layer 1.

The bit lifts one cell, or one sprite:

- **A cell of layer 0** comes in front of the ordinary sprites, so a character can walk behind a tree. It also comes in front of
  layer 1's ordinary cells.
- **A sprite** comes in front of layer 1, so a cursor or a score stays on top.
- **A cell of layer 1** comes in front of everything.

A cell needs an attribute byte to have the bit, so a layer at 1 bit a pixel, or with no attributes, is always at its ordinary
level.

Where sprites overlap, they settle it among themselves first: the lowest number wins that pixel, and then *its* priority bit
decides whether a layer covers it.

## Scrolling

`L0SCRX` moves a layer left by that many pixels, and `L0SCRY` moves it up. What goes off one side comes back on the other:

<<< table picovdp-scroll

Full is wider than a byte can count, so the ninth bit of the scroll across is in `L0CTRL`. `VdpSetScroll` takes care of it.

The two layers scroll separately, by the pixel, in every layout. The card reads the registers again for every line it draws, so
[a program can change them part way down](/picovdp/timing#changing-the-picture-part-way-down).

A layer is only as big as the screen. For a world bigger than that, write each new row or column of cells just before it comes
into view, in the cells that have just gone out of it.

Next: [sprites](/picovdp/sprites).
