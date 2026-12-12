---
bios: 2
other: /f18a/registers
---

# Every Register

The card has 128 registers to write, with 37 numbers in use, and sixteen more to read. This page has them all, with every bit.

Bits are numbered from 7, the highest, to 0. Names that start with `VC_` are in `6502-VDP.inc`, and so is each register's number:
`VC_REG_VMODE` is `$0D`.

## Writing one

Let the Kernal do it, with the value in A and the register in X:

```asm
  lda #8
  ldx #VC_REG_SPRCOUNT
  jsr VdpWriteReg
```

Or make two writes to a port's command address, the value and then the register's number with bit 7 set. Below, that second byte
is called the command:

```asm
  lda #8
  sta VC_REG
  lda #VC_REG_WRITE | VC_REG_SPRCOUNT
  sta VC_REG
```

From BASIC, `VREG 34, 8` does the same.

These registers can't be read back, so a program that changes one bit has to know the rest. The Kernal remembers what it
wrote to `L0CTRL` and `L1CTRL`, in `VDP_L0CTRL_SHADOW` and `VDP_L1CTRL_SHADOW`.

## All of them

<<< table picovdp-registers

*In text mode* is what a program started from BASIC finds.

## The display

<<< table picovdp-display

## Reaching the memory

<<< table picovdp-memory

## Interrupts, and choosing what to read

<<< table picovdp-interrupts

## The palette

<<< table picovdp-palette-register

## The layers

Each of these is a pair, layer 0's and layer 1's. [Tiles and Layers](/picovdp/layers) has how they work together.

<<< table picovdp-layers

## Sprites

`MODE1` has their size. [Sprites](/picovdp/sprites) has how they work together.

<<< table picovdp-sprites

## The character set

<<< table picovdp-font

## The status registers

These sixteen can only be read. `VdpStatus` reads the one whose number is in X, and BASIC's `VSTAT` does the same. On your own, put
the number in `STATSEL_A` and read `VC_STATUS`, or in `STATSEL_B` and read `VC_STATUS2`.

<<< table picovdp-status-index

<<< table picovdp-status
