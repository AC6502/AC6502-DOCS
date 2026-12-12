---
bios: 2
other: /f18a/color
---

# Colors

The card draws with 256 colors, and each can be any of 4,096. The list of them is the **palette**, and a pixel is a number
in that list. Change an entry and everything drawn with it changes color, with no drawing at all.

## The 256 to start with

<<< table picovdp-palette

There are sixteen rows of sixteen, and an entry's number is its row × 16 + its column. Each square has its color in it, as three hex digits:
red, green and blue, from 0 to F.

**Row 0** is the sixteen colors of the text screen, the same ones a TMS9918A has. Entries 0 and 1 are both black.

**Row 1** goes from black to white in even steps.

**Rows 2 to 13** are twelve colors around the wheel. Each is dark at 0, purest at 7 and nearly white at 15, so a tile at 4 bits a
pixel gets light and shade from any row, and changing the row repaints it.

**Rows 14 and 15** are for wood, skin, stone and steel.

## Changing one

From BASIC, `PALETTE entry, red, green, blue`. From assembly, `VdpSetPalette`:

```asm
  ldx #15                       ; entry 15, white on the text screen
  lda #$0F                      ; red
  ldy #$C0                      ; green, then blue
  jsr VdpSetPalette
```

The change shows from the next line the card draws, so wait for the gap between pictures unless you want to see the join.

Each entry is two bytes in [the card's memory](/picovdp/memory), red in the first and green and blue in the second:

```text
%0000RRRR  %GGGGBBBB
```

The palette starts at `$FC00`, so entry *n* is at `$FC00` + *n* × 2. To change a lot of them, point a port there and send them
one after another. That address is above `$3FFF`, so [`VBANK`](/picovdp/registers#vbank) has to be 3 while you point it.

`PALBASE` moves the palette somewhere else, and the card reads all 256 in again at once.

`InitVideo`, or `SCREEN 0`, puts row 0 back. The other rows stay as you left them until the machine is reset.

## Transparent

Color 0 of a tile or a sprite isn't a color. It is a hole, and whatever is behind shows through. A layer can be told to draw it, with
[`VC_LCTRL_OPAQUE`](/picovdp/layers#color-0), and a sprite can't.

So the first entry of each palette row is only used by a layer that draws its 0s, or by anything at a different number of bits per
pixel, where the same entry isn't a 0.

## The backdrop

Behind everything is the backdrop. It fills the border, and shows wherever every layer is transparent. Its entry is
`L0PAL` × 16 + the low digit of `COLOR`, so it can be any of the 256.

The card looks it up for every line. Change it part way down the picture and the border changes with it.

Next: [frames and interrupts](/picovdp/timing).
