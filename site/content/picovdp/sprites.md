---
bios: 2
other: /f18a/sprites
---

# Sprites

There are 64 sprites. Each is a small picture that goes anywhere on the screen, and moving one is a matter of writing its new
place. [Layers and Sprites](/assembly/layers) has a program with four of them.

## The sprite table

Each sprite is four bytes, and sprite 0 is first. `SPRATTR` says where the table is.

| Byte | What it holds |
|---|---|
| 0 | **Y**, the top edge, counted in lines from the top of the picture. 241 to 255 are −15 to −1, so a sprite can slide in from above |
| 1 | **X**, the left edge, bits 7 to 0 |
| 2 | **The shape**, 0 to 255 |
| 3 | **Attributes**, below |

| Bits | Name | What it does |
|---|---|---|
| `3–0` | `VC_ATTR_SUBPAL` | Which set of colors. At 4 bits, the palette row. Not used at 8 bits |
| `4` | `VC_ATTR_FLIPH` | Flip left to right |
| `5` | `VC_ATTR_FLIPV` | Flip upside down |
| `6` | `VC_ATTR_PRIORITY` | In front of layer 1. At 0, behind it |
| `7` | `VC_ATTR_BIT8` | Bit 8 of X |

**X has nine bits.** 0 to 383 are places from the left edge of the picture, and 384 to 511 are −128 to −1. So 511 is one pixel
off the left edge, whatever the layout.

**Out of sight.** A sprite is never drawn in the border. To put one away, give it a Y of 240: that is below the picture in every
layout.

## Shapes

A shape is stored as a tile is, a row at a time with the leftmost pixel in the highest bits. `SPRCTRL` sets the bits per pixel for
all of them, and it needn't be the same as the layers'. A pixel of 0 is always transparent.

| Bits per pixel | Colors | Bytes for 8 × 8 | Bytes for 16 × 16 |
|---|---|---|---|
| 1 | 1 | 8 | 32 |
| 2 | 3 | 16 | 64 |
| 4 | 15 | 32 | 128 |
| 8 | 255 | 64 | 256 |

Shape *n* starts at `SPRPAT`'s address plus *n* times the bytes for 8 × 8.

**16 × 16.** With `VC_MODE1_SPRSIZE` set in `MODE1`, every sprite is four shapes, one after another from the number it gives, in
this order:

| | |
|---|---|
| *n* | *n* + 2 |
| *n* + 1 | *n* + 3 |

The number still counts 8 × 8 shapes, so the next 16 × 16 one is *n* + 4. A flip turns the whole sprite over, with its four
parts.

**Twice the size.** `VC_MODE1_SPRMAG` draws every pixel of every sprite as a block of 2 × 2.

## Which color is that?

| Bits | The palette entry |
|---|---|
| 1 | (`SPRPAL` AND 7) × 32 + bits 3–0 of the attributes × 2 + 1 |
| 2 | (`SPRPAL` AND 3) × 64 + bits 3–0 of the attributes × 4 + the pixel |
| 4 | Bits 3–0 of the attributes × 16 + the pixel |
| 8 | The pixel |

## How many at once

`SPRCOUNT` is how many of the 64 the card looks at, starting from sprite 0. It is 32 after a reset.

A sprite whose Y is `$D0` can also end the list, as it does on a TMS9918A, while `VC_SPRCTRL_TERM` is set in `SPRCTRL`. It is
set after a reset. In Graphics and Full, line `$D0` is 208 lines down and on the screen, so clear the bit there.

`SPRLIMIT` is how many can be on one line of the picture: 16 after a reset, and 32 at most. When a line has more, the ones with the
lowest numbers are drawn and the rest are left out of that line. One that is off the side of the picture still counts.

When that happens, `VC_STAT0_OVF` is set in `STAT0`, and `STAT7` has the number of the first one left out.

## When sprites touch

When two sprites both have a pixel that isn't 0 in the same place, the card sets `VC_STAT0_COL` in `STAT0`. It stays set until
`STAT0` is read, however many pictures later that is. Sprites touch even where a layer hides them. One left out of a line
doesn't touch anything there.

That says two sprites touched, and not which. To find out, set `VC_SPRCTRL_DETAIL` in `SPRCTRL` as well as
`VC_SPRCTRL_COLLIDE`. The card then keeps a bit for every sprite in `STAT8` to `STAT15`, and marks both of any two that touch:

```asm
  ldx #VC_STAT_COLLIDE          ; STAT8: sprites 0 to 7
  jsr VdpStatus
  sta Touched
  ldx #VC_STAT0                 ; reading STAT0 clears them all, so it's last
  jsr VdpStatus
  lda Touched
  and #%00000001                ; sprite 0, the player
  bne Hit
```

Nothing notices a sprite touching a tile. For that, work out which cell the sprite is over and look in your own copy of the map.

## Sprites and text

Sprites work in Text too. The BIOS leaves them off there, so set `SPRCTRL`, and put the shapes and the sprite table clear of what
text mode uses: anywhere from `$1000` up to the palette.

Next: [colors](/picovdp/color).
