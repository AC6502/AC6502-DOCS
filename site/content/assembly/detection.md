# What's Fitted

No two AC6502 machines need be the same. An ACE has video, sound, storage, serial, a clock,
sticks and banked RAM. A VCS has three of those. A COB has whatever its owner plugged in
this morning, and a KIM may have only the serial port.

One byte tells your program which of them it is on, and checking it
costs four instructions.

## The byte

At power-on the Kernal walks the eight hardware slots, works out what answers,
and writes the result to `HW_PRESENT` at `$030D`. One bit per slot, set means
fitted.

<<< table slot-bits

```asm
  lda HW_PRESENT
  and #HW_SID
  beq NoSound                   ; play it silent, then
```

The same byte is what `MEM` prints as `HW=$xx` from BASIC, and what
`PEEK(781)` reads.

## The program that lists them

<<< samples/assembly/inventory.asm

On a machine with everything:

```output
WHAT THIS MACHINE HAS
BANKED RAM, LOW     YES
BANKED RAM, HIGH    YES
CLOCK               YES
MEMORY CARD         YES
SERIAL PORT         YES
KEYBOARD AND STICKS YES
SOUND               YES
VIDEO               YES
```

::emulator
---
sample: "assembly/inventory"
caption: "The same eight questions, asked of a machine with every card fitted."
---
::

A mask table and a name table indexed by the same counter is all it takes, and
the padding in the names is what makes the column line up without any
formatting code.

## Degrade like the Kernal does

The ROM's own habit is worth copying, because it is what makes the same ROM
work across the whole family:

- **Sound** — no card, no noise, no error. A game that beeps on a hit keeps
  playing.
- **Video** — no card, and the console goes to the serial port instead. The
  drawing routines return without doing anything, and the video card's own
  routines return with the carry set.
- **Storage** — no card, and the load and save calls come back with the carry
  set. Nothing hangs.
- **Console** — no video *and* no serial is the one case the machine cannot
  survive, because there is nothing to talk to. It stops at power-on.

The pattern in your own code: **check once at the start for what you must have,
and check per-call for what you can do without.**

```asm
Start:
  lda HW_PRESENT
  and #HW_VID
  bne HaveScreen
  lda #<NeedsAScreen            ; say so, on whatever console exists
  ldy #>NeedsAScreen
  jsr PrintStr
  rts
HaveScreen:
```

## Which ROM am I on?

`KernalVersion` gives the major version in A and the minor in X. If your program
uses something a particular release added, ask:

```asm
  jsr KernalVersion             ; A = major, X = minor
  cmp #1
  bcc TooOld
  bne NewEnough
  cpx #6                        ; the save slots arrived in 1.6
  bcc TooOld
NewEnough:
```

That is the BIOS's version, the one it prints as it starts. It is 2 and something with BIOS 2.x, and 1 and something
with 1.x. BASIC's own version, on the line below, is a name rather than a second release number.

## Which video card? :bios-tag{v="2"}

`HW_VID` set means more than "there is a video card". The machine only counts a
card that answers as an **AC6502-PICOVDP** and carries its own character set, since
the ROM has none; anything else — an empty slot, a TMS9918A, a card whose
firmware is too old — leaves the bit clear and the console on the serial port.

`VdpInfo` says what the machine found in more detail: the firmware's version in
A, as two decimal digits, and in X a byte of features, one bit each.

<<< samples/assembly/which-card.asm

```output
AC6502-PICOVDP, FIRMWARE 0.5

TWO LAYERS         YES
256-COLOR TILES    YES
FLIPPED SPRITES    YES
HARDWARE SCROLL    YES
LINE INTERRUPT     YES
64 KB OF MEMORY    YES
CHARACTER SET      YES
```

::emulator
---
sample: "assembly/which-card"
caption: "The video card, asked what it is and what it can do."
---
::

The carry is the part to test. Clear, and there is an AC6502-PICOVDP with its
character set. Set, and there isn't — unless Y came back `$AC`, the card's
identifying byte, which means an AC6502-PICOVDP answered but its firmware is older
than the character set.

The version check comes first, and it matters. A ROM older than 2.0 has no
`VdpInfo`: its slot in the jump table is a bare return, so the carry comes back
as whatever it was, and a program that trusted it would drive a card that isn't
there. So a program that needs the video card starts like this, and says so
politely on any machine that doesn't qualify:

```asm
Start:
  jsr KernalVersion             ; A = major version
  cmp #2
  bcc NoCard                    ; older than 2.0
  jsr VdpInfo
  bcs NoCard                    ; no AC6502-PICOVDP
  ; ... the card is there
NoCard:
  lda #<NeedsCard
  ldy #>NeedsCard
  jmp PrintStr

NeedsCard: .byte "NEEDS BIOS 2 AND AN AC6502-PICOVDP", CHAR_CR, CHAR_LF, $00
```

The status registers say the same things directly, for a program that talks to
the card itself: status register 4 reads `$AC` on an AC6502-PICOVDP, 5 is the
firmware version, and 6 is the feature byte, with bit 7 the character set.
[Talking to the Card](/picovdp/ports#is-the-card-there) asks it without the Kernal.

## Which video card? :bios-tag{v="1"}

`HW_VID` set means a card that behaves as a TMS9918A. It may be a real one, or a pico9918, and everything in the chip's own
[modes](/assembly/tms9918a-modes) works the same on both. If your program wants what only the pico9918 has,
[Turning It On](/f18a/unlocking) is how to ask it.

## Testing it

:::tip{title="The DIP switches turn cards off"}
An ACE and a KIM have eight **IO ENABLE** switches, one for each slot. A switched-off part is invisible to the
power-on probe, so it reads exactly like a card that is not there. That makes
your detection code testable on real hardware without unplugging anything. On a COB, lift the card out. On a DEV, switch its
stand-in off.
:::

Next: [writing a cartridge](/assembly/cartridges).
