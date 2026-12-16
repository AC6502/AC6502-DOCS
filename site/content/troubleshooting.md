# When Something's Wrong

Symptom first. Find yours below.

:::::::machine{name="kim"}
## The display is lit, and blank

1. **Turn the contrast trimmer,** the small blue one beside the display, a little at a time. A row of solid blocks means the
   same thing.
2. **Check the `KIM ENABLE` jumper.** On `BASIC`, the display and the keypad do nothing. The KIM is running, but in a
   terminal.
3. **Press the reset button.** `--ESC TO START--` should come up.

## The display isn't lit

There is no power. Check that the supply is center-positive, that it really gives 5 V, and that the power switch is on.

## The keypad does nothing

- **The display says `--ESC TO START--`:** <kbd>ESC</kbd> is the only key it takes until you press it.
- **A program is running:** press <kbd>ESC</kbd>.
- **It stopped after you changed some memory:** you may have written over the monitor's own notes, below `$0500`. Press the
  reset button.

## A program won't stop

Press <kbd>ESC</kbd>. If that doesn't do it, press the reset button. Your program is still in memory after either.

## Your program doesn't do what it should

Go back to its first address and step through it with <kbd>►</kbd>, checking each byte against your list. Nearly always, one
byte is wrong, or one is missing and everything after it has moved.

## Your circuit stops the KIM

Switch off, take the circuit's power wires off the breadboard, and switch on again. If the KIM is well without it:

- A chip on the data lines must be quiet unless your circuit is selected **and** `PHI2` is high **and** `RWB` is high.
- Nothing may hold `RESB`, `IRQB` or `NMIB` high. A circuit may only pull them low.
- Look for a wire one hole out.

## Nothing in the terminal

- **The right cable.** The KIM takes a straight-through cable, not a null-modem one.
- **The right speed.** 19200 baud, 8-N-1.
- **The `CTS EN` jumper** on ground. On the cable's side, a cable that doesn't carry that line stops the KIM from sending.
- **Press <kbd>Esc</kbd>.** With `KIM ENABLE` on `KIM`, the terminal shows the splash and waits for that.

## Asking BASIC what it found

With `KIM ENABLE` on `BASIC`, type `MEM` in the terminal:

```output
MEM
 30718 BYTES FREE  HW=$10
DISK 0

OK
```

`HW=$10` is the serial port, which is all that a KIM starts with. Each card you add puts its own value on:

<<< table slot-values
:::::::

:::::::machine{not="kim"}
## Nothing on the screen at all

Work through these in order:

::machine{name="ace"}
1. **Is the power light on?** No light means no 5 V. Check the supply is
   center-positive and actually delivering 5 V.
2. **Is the monitor on the right input?** VGA monitors are cheerfully silent
   about being on the wrong channel.
3. **Press reset and listen.** A beep means the machine got as far as booting, and
   the fault is in the picture: the cable, the monitor or the video card.
4. **Try the serial port.** With the video card out of its socket and
   [a terminal](/using/serial) on your computer, press reset. If the header
   appears there, the computer is fine.
::

::machine{name="cob"}
1. **Is there power?** Check the supply is center-positive, that it really gives 5 V, and that the power switch is on.
2. **Are the cards all the way in?** Switch off, take each one out, and press it home again.
3. **Is there a clock?** The Clock Card and the Backplane Pro each have a solder jumper, `JP1`, that has to be bridged.
   Without it nothing runs.
4. **Press reset and listen.** A beep means the machine got as far as booting, and the fault is in the picture: the cable,
   the monitor, or the video card's jumper, which goes beside `$9C00`.
5. **Start with less.** Switch off and take out everything but the Clock Card, the CPU Card, the Memory Card and a Serial
   Card, then look in [a terminal](/using/serial). If BASIC comes up there, add one card at a time.
::

::machine{name="dev"}
1. **Is the Teensy running?** Its USB cable is the DEV's power. On the first of the three serial ports your computer sees,
   press `F`: the DEV says what it is doing.
2. **Is there a BIOS on the SD card?** It has to be `BIOS.bin`, in a folder called `ROMs`, on a card formatted as FAT32.
3. **Is it stopped?** Press **Run/Stop** once. If somebody pressed it, or the clock is at 1 Hz, the DEV looks dead.
   **Clock** goes back around to 1 MHz.
4. **Is the VGA Card in, and set?** Its jumper goes beside `$9C00`. Check the ribbon cable, pin 1 to pin 1.
5. **Is the monitor on the right input?**
::

::machine{name="vcs"}
1. **Is there power?** On the VCS Board, check that the supply is center-positive, that it really gives 5 V, and that the
   power switch is on.
2. **Try it without the cartridge.** Switch off, take it out, and switch on. If BASIC comes up, the VCS is fine, and the
   cartridge is the problem: see below.
3. **Is the monitor on the right input?** VGA monitors say nothing about being on the wrong one.
4. **Press reset and listen.** A beep means the machine got as far as booting, and the fault is in the picture: the cable,
   the monitor or the video card.
::

::machine{not="vcs"}
If there is genuinely nothing — no picture, no beep, nothing in a terminal — the machine may have stopped because it
couldn't find *any* way to talk to you. It needs a video card or a serial port that it can see.
::

:::machine{name="vcs"}
## A cartridge doesn't start

- **Switch off, take it out, and push it in again,** evenly and all the way.
- **Is it facing the right way?** The label goes to the front.
- **Which BIOS does it need?** A game for BIOS 2.x needs a PICO9918 PRO running AC6502-PICOVDP. [Software](/software) says
  what each one needs.
- **A cartridge you made:** [Onto Real Hardware](/crossdev/to-hardware) has the things to check.

## A joystick doesn't work

- **Try the other port.** `PORT B` is player 1, and `PORT A` is player 2.
- **At the joystick's end,** the cable goes in the port marked `PORT A`. The other one is for experiments, and games don't
  read it.
:::

:::machine{not="vcs"}
## The screen is blank, but a terminal works :bios-tag{v="2"}

The machine is running, and it couldn't find a video card it can use. So it uses the serial port instead, and BASIC comes
up in [a terminal](/using/serial) on your computer. The last line of the header there names [the IO it
found](/first-power-on#the-io-it-found), and `VDP`, the video card, is missing from it.

Check these in order:

1. **Is the video card in properly?** Switch off, press it home, and check that its jumper or switch is on.
2. **Is it the right card for BIOS 2.x?** It has to be a PICO9918 PRO running AC6502-PICOVDP. A TMS9918A, or a pico9918 with
   its original firmware, needs BIOS 1.x: see [Which video card do you
   have?](/setting-up#which-video-card-do-you-have)
3. **Is its firmware up to date?** The letters on the screen come from the card, and early AC6502-PICOVDP firmware has none.
   [The newest release](https://github.com/AC6502/AC6502-PICOVDP/releases/latest) has them.
:::

:::machine{not="kim"}
## A game stalls now and then :bios-tag{v="1"}

A piece held down pauses as it falls, or a held direction stops for a moment, and the same game runs smoothly in the
emulator. On a pico9918, that is its firmware: it has to be v1.0.3 or newer. Earlier firmware sometimes misses telling a
program that a frame has ended, and a game that waits for each frame loses one.

1. **Check the version.** The pico9918 shows it on the screen for a moment at power-on.
2. **Update it if it's older.** Hold the pico9918's BOOT button while you connect it to a computer by USB, and copy the
   newest firmware from [its releases](https://github.com/visrealm/pico9918/releases/latest) onto the drive that appears.
   [Its README](https://github.com/visrealm/pico9918#firmware) says more.
:::

## No sound

- Is the RCA lead going to something **powered**? The machine puts out line level,
  not enough to drive a bare speaker.
- Have you set the volume? `VOL 15` at the prompt, then `SOUND 1, 440, 50`.
  You should get a beep.
- If the startup beep is missing too, the sound chip isn't being seen — check
  it's seated properly in its socket, and the right way around.

::machine{name="cob dev"}
- The Sound Card's jumper goes beside `$9800`.
::

## No beep at startup, but everything else works

Same cause as above, and it's harmless: the machine skips the beep when it
can't find a sound chip rather than complaining about it. Everything else works
normally.

:::machine{not="vcs"}
## `?NO DEVICE ERROR` from `DIR`

The machine couldn't find its disk when it started.

::machine{name="ace"}
- Switch off, push the card home, and switch on again.
- Check that the adapter board is fully seated on the Storage header.
- With a CompactFlash card, try another one. Very large and very new ones sometimes don't have the 8-bit mode the ACE uses.
  Anything from about 128 MB to 8 GB is a safe bet.
::

::machine{name="cob"}
- Switch off, push the card home, and switch on again.
- Check the Storage Card's jumper, which goes beside `$8C00`.
- Try another CompactFlash card. Very large and very new ones sometimes don't have the 8-bit mode the COB uses. Anything from
  about 128 MB to 8 GB is a safe bet.
::

::machine{name="dev"}
- Is the SD card full? The disk is a 256 MB file, and the DEV makes it the first time it starts.
- Is the Storage Card's stand-in switched off, on the [control page](/the-machine#the-control-page)?
::

If `DIR` lists nothing but doesn't error, the disk is fine and just empty —
`FORMAT` it and you're away. See [Storage](/using/storage).
:::

## Keys repeating, or keys getting missed

:::machine{not="dev"}
Press reset first: the keyboard controller sets itself up at power-on and very
occasionally gets it wrong, and a reset makes it start over. Your program
survives, so this costs you nothing.

If one particular key is unreliable, it's the switch rather than the computer —
mechanical switches can be cleaned or replaced.

With a PS/2 keyboard, try a different one. A USB keyboard on a USB-to-PS/2 adapter works only if the keyboard itself can
speak PS/2, because the adapter just joins the wires. Many can't, and some do it badly.

::details{title="A USB keyboard that works"}
The [Adesso AKB-110B](https://www.amazon.com/dp/B002DV8ZTM) is a small USB keyboard that speaks PS/2 properly. Plug it in
with a USB-to-PS/2 adapter.
::
:::

::machine{name="dev"}
Try another USB keyboard, and plug it straight into the DEV Board and not through a hub.
::

## A program won't stop

Press <kbd>Esc</kbd>. If that doesn't do it — because the program is stuck in
machine code rather than BASIC — press reset. Your BASIC program is still in
memory afterwards.

## `?SYNTAX ERROR`

BASIC didn't understand the line. Nine times out of ten it's a typo:

```output
PRIMT "HI"

?SYNTAX ERROR
OK
```

The other time, it's a keyword that doesn't exist in this BASIC. `LIST` and
look at the line carefully. [Every Keyword](/basic/reference) has them all, and says which need BIOS 2.x.

## Asking the machine what it found

One command tells you what the machine found when it looked itself over at startup.
Type `MEM`:

::machine{name="ace"}
```output
MEM
 30718 BYTES FREE  HW=$FF
DISK 0

OK
```

`HW=$FF` is a full house. Anything less means a part of the ACE wasn't found, and the number tells you which:
::

::machine{name="cob"}
```output
MEM
 30718 BYTES FREE  HW=$FF
DISK 0

OK
```

`HW=$FF` is a COB with every card the BIOS uses. Yours is lower if you have left some out. The number says which it found:
::

::machine{name="dev"}
```output
MEM
 30718 BYTES FREE  HW=$FF
DISK 0

OK
```

`HW=$FF` is everything: the stand-ins in the Teensy, and the VGA Card and the Sound Card on the Backplane. The number says
which the BIOS found:
::

::machine{name="vcs"}
```output
MEM
 30718 BYTES FREE  HW=$E0
DISK 0

OK
```

`HW=$E0` is all a VCS has: the joysticks' chip, the sound and the video. The number says which the BIOS found:
::

:::details{title="Reading the HW number"}
It's a hexadecimal number, and each bit stands for one part of the machine. Add
up the values for everything that's there:

<<< table slot-values

So `HW=$7F` is everything except video, and `HW=$E0` is only the last three.
:::
:::::::

## Still stuck

::machine{name="ace"}
[The ACE's repository](https://github.com/AC6502/AC6502-ACE) has the schematics, the parts, and the known issues of
every board. The build guide there has a page of checks for a new board.
::

::machine{name="cob"}
[The COB's repository](https://github.com/AC6502/AC6502-COB) has the schematics, the parts, and the known issues of
every board. The build guide there has a page of checks for a new board.
::

::machine{name="dev"}
[The DEV's repository](https://github.com/AC6502/AC6502-DEV) has the schematics, the parts, and the known issues of
every board. The build guide there has a page of checks for a new board.
::

::machine{name="kim"}
[The KIM's repository](https://github.com/AC6502/AC6502-KIM) has the schematics, the parts, and the known issues of
every board. The build guide there has a page of checks for a new board.
::

::machine{name="vcs"}
[The VCS's repository](https://github.com/AC6502/AC6502-VCS) has the schematics, the parts, and the known issues of
every board. The build guide there has a page of checks for a new board.
::
