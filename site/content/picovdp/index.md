---
bios: 2
other: /f18a
---

# What the Card Can Do

The video card of BIOS 2.x is a small computer with one job. It has 64 KB of memory of its own, and it draws the screen
from what is in there, sixty times a second, while the 65C02 gets on with something else.

The card is a PICO9918 PRO running **AC6502-PICOVDP**, which was written for these machines. These pages are all of it:
every table, every register and every bit. To learn it by making something, start with
[Graphics](/basic/graphics) in BASIC, or [The Graphics Modes](/assembly/graphics) and
[Layers and Sprites](/assembly/layers) in assembly. Come here when you want the rest.

## What you have to work with

| | |
|---|---|
| **Layouts** | Four, from 32 × 24 cells to the whole screen at 40 × 30 |
| **Colors** | 256 at once, each any of 4,096 |
| **Layers** | Two grids of tiles, one in front of the other, each scrolling by the pixel |
| **Tiles** | 2, 4, 16 or 256 colors in a cell, and up to 512 tiles in a layer |
| **Sprites** | 64, of 8 × 8 or 16 × 16, with up to 255 colors, flipped and doubled in size |
| **Sprites on one line** | 16, or up to 32 if you ask |
| **Interrupts** | The end of a picture, any line of it, and sprites that touch or don't fit |
| **Memory** | 64 KB, read and written whenever you like |
| **Characters** | All 256, held in the card |

There is nothing to switch on first. Every register works from the moment the machine starts.

## The four layouts

The screen is 320 × 240 pixels, and each one is drawn as a block of 2 × 2 on a 640 × 480 VGA monitor. A layout is a grid of cells
somewhere inside that. Whatever is outside the grid is border, in the backdrop color.

::diagram{name="picovdp-modes" caption="The four layouts, all to one scale. Text has narrower cells than the rest, and Full is the only one with no border."}
::

<<< table picovdp-modes

*Starts at* is where the picture's top left corner is, counted from the corner of the screen. Sprites and lines are counted
from the picture's corner instead, so nothing in a program changes when the border does.

The layout decides the grid and nothing else. How many colors a tile has, where they come from, the second layer and the sprites
are separate choices, and they work the same way in all four. Even Text can have sprites.

`VMODE` is the register that chooses, and `VdpSetMode` writes it. BASIC's `SCREEN 1`, `2` and `3` are Compact, Graphics
and Full.

::tip{title="Which one?"}
Graphics for most things. Full when you want the picture to reach the edges, or 40 columns of square letters. Compact when you
want more time between pictures, because [the gap is three times as long](/picovdp/timing#the-gap-between-pictures).
::

## Where everything is

| Page | What it covers |
|---|---|
| [Talking to the Card](/picovdp/ports) | The four addresses, and how to tell that the card is there |
| [The Card's Memory](/picovdp/memory) | Where the tables go, how big they are, and what is there after a reset |
| [Tiles and Layers](/picovdp/layers) | Tiles at every depth, where their colors come from, scrolling, and what is in front of what |
| [Sprites](/picovdp/sprites) | The sprite table, shapes, the limit on a line, and finding out what touched |
| [Colors](/picovdp/color) | The palette, all 256 of it, and how to change it |
| [Frames and Interrupts](/picovdp/timing) | When the card draws each line, and how to change the picture part way down |
| [Programs for the TMS9918A](/picovdp/tms9918a) | What the card does with a program written for the older chip |
| [Every Register](/picovdp/registers) | All of them, bit by bit, and the sixteen you can read |
