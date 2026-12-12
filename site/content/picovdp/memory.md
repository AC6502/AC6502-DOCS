---
bios: 2
---

# The Card's Memory

The card has 64 KB of its own, from `$0000` to `$FFFF`, and everything it draws is in there. The 65C02 can't see it with `lda`
and `sta`, or BASIC with `PEEK` and `POKE`. It is all [through the ports](/picovdp/ports), or `VPEEK` and `VPOKE`.

Nothing has a fixed place. Each table has a register that says where it starts, so a program can lay the memory out as it
likes, keep two of something, and change between them with one write.

## Three ways to lay it out

::diagram{name="picovdp-memory" caption="On the left, all of the memory. On the right, the bottom 8 KB or so made bigger, as the text screen has it, as BASIC's SCREEN sets it up, and as tight as it goes."}
::

<<< table picovdp-layouts

Each address has the value that goes in the register after it.

**Text mode** is what a program finds when it starts. The character set is the pattern table, and everything above `$1000` is
free, except the palette.

**`SCREEN 1`, `2` and `3`** leave room for Full's tables, which are 1,200 bytes each. It is a good layout to copy, because
`VdpSprite` expects the sprite table at `$2000`.

**Packed closer** puts the small tables 1 KB apart and leaves 12 KB free below the tiles. It works in every layout but Full.
`VdpSprite` doesn't know about it, so write the sprites yourself.

## How big a table is

| Table | Starts on a multiple of | Size |
|---|---|---|
| Name table | 1 KB | A byte for each cell: 768 in Compact, 960 in Text and Graphics, 1,200 in Full |
| Attribute table | 1 KB | The same, with a byte for each cell. 32 bytes with one for each eight tiles, and 2 KB with one for each row of each tile |
| Pattern table | 2 KB | 2 KB, 8 KB or 16 KB for a whole set, [by its depth](/picovdp/layers#bits-per-pixel) |
| Sprite table | 128 bytes, in the first 32 KB | 4 bytes a sprite, 256 for all 64 |
| Sprite shapes | 2 KB | 2 KB for 256 at 1 bit, 4 KB at 2 bits, 8 KB at 4 bits, 16 KB at 8 bits |
| Palette | 1 KB | 512 bytes |

Text and Graphics have the same number of cells, so a program can change between them and move nothing.

A table only takes what it uses. Forty tiles at 4 bits are 1,280 bytes, whatever a whole set would be. A table that runs past
`$FFFF` carries on at `$0000`.

## Two of everything

Because a table is only an address, the quickest way to change a whole screen is to have the next one ready. Build it in a
part of the memory that isn't showing, then write `L0NAME` once. The old screen goes and the new one is there, all in one
picture.

The palette works the same way. Keep a dark one and a bright one, and `PALBASE` is a light switch.

## What a reset leaves

When the machine starts, or the reset button is pressed, the card puts two things in its memory:

- **The character set,** at `$0800` to `$0FFF`
- **The [default palette](/picovdp/color),** at `$FC00` to `$FDFF`

The rest could be anything, so fill a table before you show it. Every register goes back to
[the value in its table](/picovdp/registers#all-of-them), with the display off.

The BIOS then sets up text mode, the first time something is printed, and that is how a program usually finds the card.

## The character set

The card holds 256 characters, eight bytes each, in its firmware. What text mode draws from is a copy, and a program can change
the copy or ask for a new one. [The Character Set](/reference/character-set) shows every one, drawn from those bytes.

They are tiles at 1 bit a pixel, six pixels wide. In an 8 × 8 cell a letter sits at the left.

Writing the `FONT` register copies them into a layer's pattern table, wherever that is. It happens at the end of the picture, so
wait for it before you use them or write there:

```asm
  lda #VC_FONT_LAYER1 | VC_FONT_CP437
  ldx #VC_REG_FONT
  jsr VdpWriteReg               ; into layer 1's pattern table ...
  jsr WaitVBlank                ; ... and now it's there
```

The card takes the address from `L0PAT` or `L1PAT` as you write `FONT`, so set that first. `VdpLoadFont` does both steps for
layer 0.

Next: [tiles and layers](/picovdp/layers).
