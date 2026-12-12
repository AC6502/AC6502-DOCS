---
bios: 2
---

# Talking to the Card

The 65C02 reaches the whole card through four addresses. Two of them carry data, and two carry commands one way and answers the
other.

| | Data | Command, when you write | Status, when you read |
|---|---|---|---|
| **Port A** | `VC_DATA` `$9C00` | `VC_REG` `$9C01` | `VC_STATUS` `$9C01` |
| **Port B** | `VC_DATA2` `$9C02` | `VC_REG2` `$9C03` | `VC_STATUS2` `$9C03` |

The Kernal has a call for most of what follows, and [The Graphics Modes](/assembly/graphics#the-kernal-s-calls-for-the-card)
lists them. This page is for when you want to do it yourself, which is faster in a loop and the only safe way in an interrupt
handler.

## Commands

A command is two writes to the command address, a byte and then what to do with it:

| Second byte | What it does with the first |
|---|---|
| `%1rrrrrrr` | Puts it in register `r`, 0 to 127 |
| `%01aaaaaa` | Takes it as the low byte of an address, with `aaaaaa` above it, and points the port there to write |
| `%00aaaaaa` | The same, to read |

```asm
  lda #VC_VMODE_GRAPHICS        ; the value ...
  sta VC_REG
  lda #VC_REG_WRITE | VC_REG_VMODE
  sta VC_REG                    ; ... and the register it goes in
```

The names are in `6502-VDP.inc`: `VC_REG_` and the register's name is its number.

If a program loses count of which of the two writes comes next, any read of that port's status address, or any use of its data
address, starts it again from the first.

## The address, and how it moves

Each port remembers an address in the card's memory. Every byte you read or write at the data address moves it on, so a whole
table goes over with one command and then nothing but data:

```asm
  lda #<NAMES                   ; point port A at the name table
  sta VC_REG
  lda #>NAMES | VC_ADDR_WRITE   ; below $4000
  sta VC_REG
  ldx #0
@copy:
  lda Screen,x
  sta VC_DATA                   ; the address moves on by itself
  inx
  bne @copy
```

**Above `$3FFF`.** A command has room for 14 bits of address. The top two come from the `VBANK` register, so set that first. It
is read when the address is set, and the count carries straight on over the edge: a port pointed at `$3FFF` is at `$4000` after
one byte, with `VBANK` still 0.

**In other steps.** `VINC` is how far the address moves, from −128 to 127. At 32, in a layout 32 cells wide, each byte lands
one row below the last, which draws a column. At 0 the address stays put.

::warning{title="Put them back"}
`VBANK` and `VINC` belong to both ports, and the Kernal expects 0 and 1. Change either and put it back before you print or call
the Kernal, and before an interrupt handler returns.
::

## Two ports

Port A and port B are the same thing twice. Each has its own address, its own place in a command and its own choice of status
register, and both reach all of the memory and every register. The Kernal and BASIC only ever use port A.

**For interrupt handlers.** A handler on port B can't land in the middle of a command on port A, so the rest of the program
never has to turn interrupts off. [Frames and Interrupts](/picovdp/timing#changing-the-picture-part-way-down) has one.

**For copying inside the card.** Point port B at what you want to read and port A at where it goes. Both move on together:

```asm
@copy:
  lda VC_DATA2
  sta VC_DATA
  dex
  bne @copy
```

**For keeping two places.** Leave one port on the sprite table and the other on the name table, and neither has to be pointed
again for each byte.

## No waiting

A TMS9918A needs a pause between one byte and the next, and drops data if it doesn't get one. This card doesn't. At 1 MHz or
2 MHz, the fastest code a 65C02 can run is slow enough for it, at any time, while it is drawing or not.

So the 65C02 sets the pace. At 1 MHz, with a loop of `lda`, `sta`, `inx` and `bne` at 13 cycles a byte:

| What | Bytes | Time at 1 MHz |
|---|---|---|
| A name table | 960 | 12 ms |
| 256 tiles at 1 bit | 2,048 | 27 ms |
| 256 tiles at 4 bits | 8,192 | 106 ms |
| All of the memory | 65,536 | 852 ms |

::::details{title="Exactly what a read does"}
The card keeps the next byte ready, so a read always returns one that was fetched earlier. Pointing a port somewhere to read
fetches the first byte and moves on. Reading the data address hands over that byte, fetches the next and moves on.

Two things follow. A byte fetched before another port changed it is the old one. And a port pointed somewhere *to write* has
nothing fetched: a read there first returns whatever the port held before, which after a write is the byte just written. Use
the reading command to read and the writing command to write, and you never meet either.
::::

## Is the card there?

With BIOS 2.x, ask the Kernal. `VdpInfo` returns with the carry clear if the card is fitted, and
[What's Fitted](/assembly/detection#which-video-card) has a program that does it.

A cartridge that starts without the Kernal can ask the card itself. Status register 4 always reads `$AC`:

<<< samples/_checks/picovdp-probe.asm#probe

The first read is there because a TMS9918A's status could be `$AC` by chance. Reading it once clears it.

::warning{title="On a TMS9918A, this changes the border"}
The older chip has only eight registers, and takes a write to register 15 as a write to register 7, its colors. Run the check
before you set them.
::

`STAT6` says what the card can do, a bit for each thing, and `STAT5` is its version. [Every Register](/picovdp/registers#stat6)
has both.

Next: [the card's memory](/picovdp/memory).
