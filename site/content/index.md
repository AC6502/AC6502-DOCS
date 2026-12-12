# Welcome

::machine{name="ace"}
This is your guide to the **ACE**, the All-in-one Computer Experience: a whole 65C02 computer on one board, with its own
keyboard built in, plus sound, joysticks and a disk. It starts straight in BASIC, and it will still be doing exactly
what you tell it in thirty years.
::

::machine{name="cob"}
This is your guide to the **COB**, the Computer On a Backplane: a 65C02 computer built from cards, one for each job.
Lift a card out and find out what it did, swap in another, or design your own.
::

::machine{name="dev"}
This is your guide to the **DEV**, the Development Environment Vehicle: a 65C02 computer you can stop, step and slow
down, to see exactly what a program or a card is doing.
::

::machine{name="kim"}
This is your guide to the **KIM**, the Keypad Input Monitor: a 65C02 computer in the spirit of the KIM-1 of 1976. Key in
machine code on its keypad, run it, and wire your own circuits on the breadboards beside it.
::

::machine{name="vcs"}
This is your guide to the **VCS**, the Video Computer System: a 65C02 games console you build yourself. Plug in a
cartridge, pick up a joystick and play. Then write a game of your own.
::

:::machine{name="ace"}
::photo
---
src: /images/renders/ace-render-1280.webp
alt: "The ACE, one board with its keyboard along the front, every chip behind it and an SD card adapter at the right."
caption: "The ACE: every chip, the keyboard, and every socket you will ever plug anything into, on one board."
---
::
:::

:::machine{name="cob"}
::photo
---
src: /images/renders/cob-render-1280.webp
alt: "The COB, two backplanes full of upright cards, and a keyboard in its own case on a cable."
caption: "The COB: a card for each job, on two Backplanes, with its keyboard on a cable."
---
::
:::

:::machine{name="dev"}
::photo
---
src: /images/renders/dev-render-1280.webp
alt: "The DEV Board, with a Teensy module and four buttons, joined by a ribbon cable to a Backplane with a Sound Card and a VGA Card standing in its slots."
caption: "The DEV: the DEV Board, with a Sound Card and a VGA Card on the Backplane beside it."
---
::
:::

:::machine{name="kim"}
::photo
---
src: /images/renders/kim-render-1280.webp
alt: "The KIM, one board with two breadboards at the left, and a two-line display above a 24-key keypad at the right."
caption: "The KIM: a keypad, a two-line display, and breadboards for circuits of your own."
---
::
:::

:::machine{name="vcs"}
::photo
---
src: /images/renders/vcs-render-1280.webp
alt: "The VCS, one board with a cartridge standing in its slot, and two joysticks on ribbon cables."
caption: "The VCS: a cartridge in the slot, and a joystick for each player."
---
::
:::

::machine{name="ace cob dev"}
There is no operating system to log into and nothing to install. Switch it on, and BASIC is ready for you:
::

:::machine{name="vcs"}
Push a cartridge into the slot, switch on, and it plays. There is no disk, and nothing to load or install.

Here is one to try. Wizards Lab is a falling-block game on a cartridge. Press <kbd>Space</kbd> to start, then
<kbd>A</kbd> and <kbd>D</kbd> to move, <kbd>S</kbd> to drop and <kbd>W</kbd> to change the order of the colors.

::emulator
---
cart: https://raw.githubusercontent.com/acwright/WIZARDSLAB/main/AC6502/WizardsLab.crt
label: Play Wizards Lab
caption: Wizards Lab, starting from its cartridge. Click it once to give it the keyboard.
---
::

With no cartridge in the slot and a keyboard plugged in, the VCS is a computer too. Switch it on, and BASIC is ready for
you:
:::

::machine{not="kim"}
```output
OK
```

`OK` means the machine is waiting for you. Type this and press <kbd>Enter</kbd>:

```basic
PRINT "HELLO"
```

```output
HELLO

OK
```

That's the whole idea. Everything else in BASIC is a bigger version of that.
::

:::machine{name="ace"}
If you don't have an ACE in front of you, here is one. Start it, wait for the `OK`, and type that line yourself.

::emulator{label="Start the ACE" caption="An ACE, starting in BASIC. Click it once to give it the keyboard, then type."}
::
:::

:::machine{name="cob"}
If you don't have a COB in front of you, here is one in software, with every card fitted. Start it, wait for the `OK`,
and type that line yourself.

::emulator{label="Start the COB" caption="A COB with every card fitted, starting in BASIC. Click it once to give it the keyboard, then type."}
::
:::

:::machine{name="dev"}
If you don't have a DEV in front of you, the emulator runs the same BIOS and BASIC. Start it, wait for the `OK`, and
type that line yourself.

::emulator{label="Start the emulator" caption="The DEV's BASIC, in the emulator. Click it once to give it the keyboard, then type."}
::
:::

:::machine{name="kim"}
There is no operating system to log into and nothing to install. Switch it on, and the two-line display waits for a key:

::lcd{top="KIM MONITOR v1.1" bottom="--ESC TO START--"}
::

Press <kbd>ESC</kbd>. Now it shows an address in memory, and the byte that is stored there:

::lcd{top="---$0800: $00---" bottom="----------------"}
::

Yours may hold a different byte. To change it, press <kbd>INS</kbd>, then <kbd>4</kbd> and <kbd>2</kbd>:

::lcd{top="---$0800: $42---" bottom="------INS-------"}
::

You have just written to the computer's memory by hand. You key in a program the same way, a byte at a time, and
<kbd>▲</kbd> runs it.

If you don't have a KIM in front of you, here is one. Start it, and press those keys yourself.

::kim{panels="lcd,keys" caption="A KIM's display and keypad, waiting for the first key."}
::
:::

## What you can do with it

::machine{name="ace"}
- **Write programs in BASIC:** games, tunes, drawings, calculators. Type them in, run them, and save them to an SD or
  CompactFlash card.
- **Make noise.** Three voices of SID sound, as on the Commodore 64.
- **Draw on the screen.** Color text, tiles and sprites, on any VGA monitor. A PICO9918 PRO gives you 256 colors at once,
  two scrolling layers and 64 sprites.
- **Plug in joysticks and cartridges.** There are two Atari-style ports, and a slot for a game on a cartridge.
- **Go all the way down.** Underneath BASIC there's the bare 65C02. BASIC can load machine code and call it, and Wozmon,
  the Apple I's own monitor, is one `SYS` away.
::

::machine{name="cob"}
- **Build it a card at a time.** A Clock Card, a CPU Card, a Memory Card and a Serial Card on a Backplane are a working
  computer, with BASIC on a terminal. Video, sound, storage, a clock that keeps the time, a keyboard and joysticks are
  each another card.
- **See what each part does.** Switch off, lift a card out and switch on again. The BIOS looks for its cards each time it
  starts, and uses the ones it finds.
- **Design your own card.** The bus is the same in every slot, and the Prototype Card is there to try a circuit on.
- **Write programs in BASIC,** and save them to a CompactFlash card.
- **Play.** The COB takes two joysticks, and the same cartridges as the ACE and the VCS.
::

::machine{name="dev"}
- **Stop the processor and step it.** Four buttons on the board stop a program, step it one instruction at a time, slow
  the clock from 1 MHz down to 1 Hz, and reset.
- **Run it from a web page.** Plug the DEV into your network and open `6502.local` in a browser. The registers, the
  memory and the files on the SD card are all there.
- **Load programs and cartridges from an SD card,** with no chip to program first.
- **Test a card.** The 65C02 runs in software on a Teensy 4.1, but the bus on the Backplane is real. Your card runs on a
  machine you can stop and step.
- **Write programs in BASIC,** on a USB keyboard.
::

::machine{name="kim"}
- **Learn the 65C02 from the ground up.** Key in machine code two hex digits at a time, as people did on the KIM-1, and
  run it with a key.
- **Build circuits it can talk to.** Two breadboards sit beside the keypad, with the computer's bus on the headers above
  them. A row of LEDs is a good first one.
- **Write programs in BASIC.** Set the KIM ENABLE jumper to `BASIC`, and use a terminal on your computer through the
  serial port.
- **Add to it.** The card slot takes a card from the COB, and a ribbon cable reaches a whole Backplane of them.
::

::machine{name="vcs"}
- **Play with a friend.** There are two joysticks, each with a D-pad and four buttons.
- **Use a TV or a monitor.** The picture is VGA, or HDMI or SCART with the other adapters, and there are three voices of
  SID sound, as on the Commodore 64.
- **Write your own game,** in assembly or C. Put it on a ROM Cart, or on a Flash Cart that holds up to 1 MB.
- **Write programs in BASIC,** with a keyboard plugged in and no cartridge.
::

## Where to go next

| If you… | Start here |
|---|---|
| have a {{ name }} with nothing plugged in | [Setting Up](/setting-up) |
| have it plugged in and want to see it start | [First Power-On](/first-power-on) |
| have it running, and want to do something with it | [Your First Ten Minutes](/first-ten-minutes) |
| want to know what each part is for | [The Machine](/the-machine) |
| want to learn to program it | [BASIC](/basic), or [assembly](/assembly) |
| want to write programs on your own computer | [Cross-Development](/crossdev) |
| want something to play | [Software](/software) |

::machine{name="ace"}
Still to build it? [The ACE's repository](https://github.com/AC6502/AC6502-ACE#build-it) has the boards, the parts list
and a printable build guide. [The Machine](/the-machine) has a tour of the board, one part at a time.
::

::machine{name="cob"}
Still to build it? [The COB's repository](https://github.com/AC6502/AC6502-COB#build-it) has the boards, the parts list
and a printable build guide. [The Machine](/the-machine) has a tour of the cards, one at a time.
::

::machine{name="dev"}
Still to build it? [The DEV's repository](https://github.com/AC6502/AC6502-DEV#build-it) has the board, the parts list
and a printable build guide. [The Machine](/the-machine) has a tour of it, one part at a time.
::

::machine{name="kim"}
Still to build it? [The KIM's repository](https://github.com/AC6502/AC6502-KIM#build-it) has the boards, the parts list
and a printable build guide. [The Machine](/the-machine) has a tour of it, one part at a time.
::

::machine{name="vcs"}
Still to build it? [The VCS's repository](https://github.com/AC6502/AC6502-VCS#build-it) has the boards, the cartridges,
the parts list and a printable build guide. [The Machine](/the-machine) has a tour of it, one part at a time.
::

## One of five

The {{ name }} is one of five AC6502 computers: the ACE, the COB, the DEV, the KIM and the VCS. They share a memory map, a
BIOS and BASIC, so a program written for one runs on any other that has the parts it uses. The menu at the top of every
page changes this guide to another.
