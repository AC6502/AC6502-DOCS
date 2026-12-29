# The Machine

:::::machine{name="ace"}
The ACE is a whole computer on one board, with its keyboard along the front. It is about as tall as a Commodore 128 and
a little narrower. There are no cards to choose and nothing to add.

Press a number to see that part of the board.

::::tour{machine="ace"}
:::stop{title="Processor and memory"}
The long chip in the middle is the **65C02**, the processor: a design from the 1970s that is still made today, running at
1 MHz. That is slow, and it's the point. Nothing happens in here that you can't follow.

Two chips near it hold 32 KB each. One is **RAM**, where your program lives while it runs. The other, in the
socket with the lever, is the **ROM**, which holds [the Kernal](/assembly/kernal), BASIC and Wozmon.

Another 512 KB of RAM is on the board too. A program reaches it 1 KB at a time: see [Banked RAM](/assembly/banking).
:::

:::stop{title="Video"}
The black module in a socket is the video card: a **PICO9918 PRO** running **AC6502-PICOVDP**, a video chip written for
this family. It drives an ordinary VGA monitor.

Text is 40 columns by 24 rows, with a color for every character. Under the text are screens of up to 320 × 240, with
256 colors at once, two layers that scroll on their own and 64 sprites. Programs written for the TMS9918A, the graphics
chip of the ColecoVision and the MSX, run on it too.

[Sound and Video](/using/sound-and-video) starts you off, and [Graphics](/basic/graphics) goes further.
:::

:::stop{title="Sound"}
The **ARMSID** takes the place of a Commodore 64's SID chip: three voices, with real filters. The two RCA jacks behind it
carry the same sound, for any powered speaker.

`SOUND` and `VOL` play it from [BASIC](/using/sound-and-video#making-a-noise).
:::

:::stop{title="Storage"}
The small board at the right takes an **SD card**, and the ACE uses it as its disk. The ACE CF Adapter fits in the same
place, and takes a CompactFlash card instead. Everything in this guide works the same with either.

[Storage](/using/storage) is how to save your programs on it.
:::

:::stop{title="Cartridges"}
The slot at the left stands up from the board, and a cartridge drops into it from above. Put one in with the power off,
switch on, and it starts in place of BASIC.

[Software](/software) lists some to play. [Writing a Cartridge](/assembly/cartridges) is how to make your own.

The pins beside the slot are the **6502 bus**, for circuits of your own.
:::

:::stop{title="Keyboard"}
Sixty-seven mechanical keys, soldered to the board. They work from the moment the ACE is on, with nothing to plug in.

The **reset button** is just above <kbd>Esc</kbd>. It starts BASIC again and keeps your program.

[The Keyboard](/using/keyboard) explains the keys that do something out of the ordinary.
:::
::::

## Reset, and switching off

The **reset button** and the **power switch** do different things:

- **Reset** starts BASIC again and keeps your program: `LIST` shows it still there. With BIOS 2.x your variables start
  over, and with 1.x they are kept. Use it to get out of anything.
- **Switching off and on** clears the memory, so save your program first.

## The switches and the jumpers

**Leave the eight IO ENABLE switches on.** Each one connects a part of the machine: the banked RAM (two switches), the
clock, the storage, the serial port, the joysticks and keyboard, the sound and the video. They are for finding faults.
Switch one off, and the ACE starts as if that part weren't there.

**The `PHI2 SELECT` jumper sets the speed.** Pins 1 and 2 are 1 MHz, the default. Pins 2 and 3 run the whole machine at
2 MHz.

::details{title="Running at 2 MHz"}
The processor, the IO and the sound chip all run at 2 MHz together, and programs run twice as fast. The BIOS and BASIC are
happy at either speed. Some programs are not, because they were written for 1 MHz:

- **Sound plays an octave higher.** The SID makes its notes from the same clock.
- **BASIC's `PAUSE` and `SOUND` last half as long.** They count for 1 MHz. Double the number to get the same time.
- **A program that keeps time by counting instructions runs twice as fast.** A game written that way may be too quick to
  play.

Everything in this guide is written for 1 MHz. To change the speed, switch off, move the jumper, and switch on again. The
emulator [has the same choice](/using/emulator#the-clock), if you'd like to try a program at 2 MHz first.
::

**Leave the two jumpers by the serial port on ground.** [Connectors](/reference/connectors#serial) says what they do.

## What's on the board

<<< table ace-parts

## Build one

The ACE is open hardware. [Its repository](https://github.com/AC6502/AC6502-ACE) has the boards, the parts list, the
build guide and the schematics. The bare boards are on Tindie: the
[ACE Board](https://www.tindie.com/products/acwrightdesign/ac6502-ace-all-in-one-computer-experience-board/), and its
[accessory boards](https://www.tindie.com/products/acwrightdesign/ac6502-ace-accessory-boards/).

:::card-link
**[The ACE on two printable pages](/cards/ace.html)**: the board, the memory map and the first things to type.
[Printable Cards](/reference) has the rest.
:::
:::::

:::::machine{name="cob"}
The COB has no motherboard. Each part of the computer is a card: the processor, the memory, the video, the sound, the
storage and the rest. The Backplanes they stand in only join them together. You choose the cards.

This is a COB with ten of them, on two Backplanes and a Backplane Helper. Press a number to see that part.

::::tour{machine="cob"}
:::stop{title="Processor and memory"}
The **CPU Card** has the 65C02, the processor, running at 1 MHz. The **Memory Card** has 32 KB of RAM, and the ROM that
holds [the Kernal](/assembly/kernal) and BASIC. Every COB needs both.

The **RAM Card** beside them adds 512 KB, which a program reaches 1 KB at a time: see
[Banked RAM](/assembly/banking).
:::

:::stop{title="Video"}
There are two video cards, and you fit one.

- The **Video Card** has a real TMS9918A, the graphics chip of the ColecoVision and the MSX, with 16 KB of memory of its
  own. Its yellow jack is composite video, for a TV or a monitor with that input.
- The **VGA Card** has a pico9918, which does the same job for a VGA monitor. With a PICO9918 PRO running
  AC6502-PICOVDP in its place, the COB runs BIOS 2.x.

A COB needs no video card at all, if it has a serial card. BASIC then runs in a terminal on your computer.
:::

:::stop{title="Sound"}
The **Sound Card** has an ARMSID, which takes the place of a Commodore 64's SID chip: three voices, with real filters.
Its two RCA jacks carry the same sound, for any powered speaker.

`SOUND` and `VOL` play it from [BASIC](/using/sound-and-video#making-a-noise).
:::

:::stop{title="Storage"}
The **Storage Card** takes a CompactFlash card, and BASIC saves your programs on it: see [Storage](/using/storage).

The **RTC Card** in front of it keeps the time and the date with the power off, and 256 bytes of memory for programs that
want to remember something: see [Time and Memory That Lasts](/basic/clock).
:::

:::stop{title="Keyboard"}
The **Keyboard Helper** is the keyboard, in a case of its own on a cable. Two joystick ports are on its back edge.

The cable goes to the **Keyboard Encoder Helper**, at the end of the Backplanes. That reads the keys, and hands them to
the **GPIO Card**. A PS/2 keyboard plugs into the Keyboard Encoder Helper too, beside this one or in its place.

[The Keyboard](/using/keyboard) explains the keys that do something out of the ordinary.
:::

:::stop{title="Room to grow"}
Each Backplane has five slots, and the **Backplane Helper** has two. A ribbon cable joins them, so a COB can have up to
twelve. Any card works in any slot, because the bus is the same in all of them.

Two slots are free here. The **Prototype Card** fits one, for [a card of your own](#design-your-own-card).
:::
::::

## Start with four cards

You don't have to build all of it. A **Clock Card**, a **CPU Card**, a **Memory Card** and a **Serial Card**, on one
Backplane, are a working computer, with BASIC in a terminal. Every other card adds something to that.

The **Clock Card** gives the cards their clock, their power and the reset button. A **Backplane Pro** has all three built
in, so with one of those you don't need it.

The BIOS looks for the cards each time it starts, and uses the ones it finds. So switch off, lift a card out, and switch
on again to see what it did. Never move a card with the power on.

## The cards

<<< table cob-cards

The **LCD Card** is for programs of your own: the BIOS and BASIC don't use it. The same goes for the **VERA Helper**, which
puts a VERA video module on the bus.

## The jumpers that choose a card's window

Every card answers in a 1 KB window of the memory, and the BIOS looks for each in one place. On most cards a shunt
chooses the window, so fit it beside the address the BIOS expects:

| Card | Address |
|---|---|
| RAM Card | `$8000`, and `$8400` for its second window |
| RTC Card | `$8800` |
| Storage Card | `$8C00` |
| Serial Card, Serial Card Pro | `$9000` |
| GPIO Card | `$9400` |
| Sound Card | `$9800` |
| VGA Card, Video Card | `$9C00` |

**To use cartridges,** fit the two `HRDB` shunts on the Memory Card. They let a cartridge take the ROM's place.

Three cards have a second jumper, which picks an interrupt line: the VGA Card, the Video Card and the RTC Card. Put that
shunt on `IRQB`.

[The COB's repository](https://github.com/AC6502/AC6502-COB/blob/main/Hardware/README.md#jumpers) has every jumper on
every card.

## Design your own card

The bus is simple enough to build for. [Connectors](/reference/connectors#the-bus-and-the-cartridge-edge) has its forty
pins, and [The Memory Map](/assembly/memory-map) the eight windows a card can answer in.

1. **Try the circuit** on a **Prototype Card**, which has a breadboard and every line of the bus, or on a breadboard of
   your own with a **Breadboard Helper**.
2. **Choose a window** that none of your cards uses. A card may answer only while its own window is selected.
3. **Read and write it from BASIC** with [`PEEK` and `POKE`](/basic/machine), before you write any machine code.
4. **Draw the card.** [The COB's repository](https://github.com/AC6502/AC6502-COB) has the KiCad files of every card
   here, and one of those is a good place to begin.

A card may pull the bus's interrupt and reset lines low, and must never drive them high, because all the cards share
them.

## See it running

The **Blinkenlights Card** has an LED for every address, data and control line. The **Clock Helper** stops the clock and
steps it, so you can read them.

## Build one

The COB is open hardware. [Its repository](https://github.com/AC6502/AC6502-COB) has the cards, the parts lists, the
build guide and the schematics. The bare boards are
[on Tindie](https://www.tindie.com/products/acwrightdesign/ac6502-cob-computer-on-a-backplane-boards/).

:::card-link
**[The COB on two printable pages](/cards/cob.html)**. [Printable Cards](/reference) has the rest.
:::
:::::

:::::machine{name="dev"}
The DEV has no processor chip. A **Teensy 4.1** runs a 65C02 in software, one clock cycle at a time, and drives a real
bus with real cards on it. So you can do to it what you can't do to a chip: stop it in the middle of a program, look
around, and go on one instruction at a time.

Press a number to see that part.

::::tour{machine="dev"}
:::stop{title="A processor in software"}
The green board is the **Teensy 4.1**. The 65C02 runs inside it, and so do the ROM, the RAM and most of the cards.

Its microSD card holds the BIOS, your programs and cartridge images, so there is no chip to program: copy a file onto the
card and load it. [What's on the SD card](#the-sd-card) says where each goes.
:::

:::stop{title="Run, stop and step"}
- **Run/Stop** stops the processor wherever it is, and starts it again.
- **Step** runs one instruction.
- **Clock** slows the clock by a step at each press, from 1 MHz down to 1 Hz, then goes back to 1 MHz.
- **Reset** starts the machine again.
:::

:::stop{title="On your network"}
Plug in an Ethernet cable, and open `http://6502.local/` in a browser.

The page shows the registers, the last bus cycles and the memory, and it has the same controls as the buttons. Load
programs and cartridges from it, and send files to the SD card. [The control page](#the-control-page) has more.
:::

:::stop{title="Keyboards and controllers"}
The **USB-C socket** at the front takes a USB keyboard, or an Xbox One or Xbox 360 controller as the joystick. To use both,
plug them into a USB hub.

[The Keyboard](/using/keyboard) explains the keys that do something out of the ordinary.
:::

:::stop{title="Real cards"}
The video and the sound are real cards, a **VGA Card** and a **Sound Card**, on a Backplane from the COB. The ribbon cable
carries the bus to them. The COB's **Video Card** works in the VGA Card's place.

The other slots are for more cards, and one more card fits on the DEV Board itself. Each part that runs in the Teensy can
be [switched off](#test-a-card), so that a real card does its job.
:::
::::

## The SD card

The DEV starts from its SD card. Format the card as FAT32, and make these folders on it:

| Folder | What goes in it |
|---|---|
| `ROMs` | The BIOS, `BIOS.bin` |
| `Carts` | Cartridge images, `.crt` and `.bin` |
| `Programs` | Programs, `.prg` |
| `Snapshots` | Nothing: the DEV saves copies of its memory here when you ask for one |

The first time it starts, the DEV adds one more file, `Storage.bin`, which takes about half a minute. That is the
machine's disk, where BASIC's `SAVE` and `LOAD` keep their files: see [Storage](/using/storage).

A real cartridge doesn't work in the DEV's slots. Load its image from the SD card instead.

## The control page

Everything on the page at `http://6502.local/` is also a command you can send yourself, over the network or the Teensy's
USB port:

```sh
curl -d step http://6502.local/
```

That runs one instruction, and answers with each of its bus cycles and the registers.
[The firmware's guide](https://github.com/AC6502/AC6502-DEV/blob/main/Firmware/DB%20Controller/README.md#controlling-it)
lists every command.

The USB cable to your computer shows up there as three serial ports: a menu for a person at a terminal, the machine's own
[serial port](/using/serial), and the commands.

## Test a card

The RAM, the ROM, and the stand-ins for the RAM, RTC, Storage, Serial and GPIO Cards can each be switched off on the
control page. Put the real card on the Backplane, switch off the stand-in that does its job, and your card takes its
place. Then stop the machine and step through the code that uses it.

Use the plain **Backplane**, never the Backplane Pro. A few of the COB's cards don't work on a DEV, because the DEV Board
already does their job: the Clock Card, the RTC Card, the Clock Helper, the Mega Helper and the Blinkenlights Card.

## How fast it is

A program that keeps to the Teensy's own memory and cards runs at 1 MHz. One that is busy with the video or sound card
runs a little slower, because each trip over the real bus takes longer: a game runs at about 85% of that. Every cycle
still happens in its proper order.

## What else is on the board

Five level shifters join the Teensy to the bus, a battery keeps the clock going, and there is a card
slot beside the bus connector. An 8 MB memory chip under the Teensy is optional. With it the banked RAM is the full
512 KB, and the biggest cartridge images fit. Without it there are 32 KB.

## Build one

The DEV is open hardware. [Its repository](https://github.com/AC6502/AC6502-DEV) has the board, the parts list, the build
guide, the firmware and the schematics. The Backplane and its cards are in
[the COB's](https://github.com/AC6502/AC6502-COB). The bare boards are on Tindie: the
[DEV Board](https://www.tindie.com/products/acwrightdesign/ac6502-dev-development-environment-vehicle-board/), and
[the Backplane and its cards](https://www.tindie.com/products/acwrightdesign/ac6502-cob-computer-on-a-backplane-boards/).

:::card-link
**[The DEV on two printable pages](/cards/dev.html)**. [Printable Cards](/reference) has the rest.
:::
:::::

:::::machine{name="kim"}
The KIM is made in the likeness of the **KIM-1** of 1976, the board that taught many people what a microprocessor was:
twenty-four keys, a small display, and nothing between you and the bytes.

It works the way a KIM-1 works, but it doesn't run a KIM-1's programs. The program behind the keypad, the **KC Monitor**, was
written for the AC6502 KIM, and the AC6502 KIM's keys are laid out differently.

Press a number to see that part.

::::tour{machine="kim"}
:::stop{title="Processor and memory"}
The **65C02** is the processor, running at 1 MHz. Beside it are 32 KB of **RAM**, and the **ROM**, in the socket with the
lever. The ROM holds [the Kernal](/assembly/kernal) and BASIC, the same ones the other AC6502 machines have.

The KC Monitor has a ROM of its own, next to the display.
:::

:::stop{title="Keypad"}
Sixteen keys are the hex digits, `0` to `F`. The other eight move you around the memory, change it, and run what you have
typed.

[The Keypad](/using/keyboard) says what each key does, with a program to key in.
:::

:::stop{title="Display"}
Two lines of sixteen characters. The top line is the address you're at and the byte that is stored there. The bottom line
shows `INS` while you are changing it.

The little blue trimmer beside it sets the contrast. If the display is lit and blank, turn that first.
:::

:::stop{title="Breadboards"}
Two breadboards, for circuits the processor can talk to. The strip of sockets above them has every line of the bus, and
eight select lines. [Build a circuit](#build-a-circuit) starts with a row of LEDs.
:::

:::stop{title="Serial port"}
A cable from here to your computer gives you a terminal: a second way into the KC Monitor, or BASIC. The `KIM ENABLE`
jumper says which: see [BASIC, or the keypad](#basic-or-the-keypad).

[Serial and a Terminal](/using/serial) is how to set it up.
:::

:::stop{title="Expansion"}
The slot at the left takes one card from the COB. The pins beside it take a ribbon cable to a whole Backplane of them, for
video, sound or storage. See [Add to it](#add-to-it).
:::
::::

## BASIC, or the keypad

The `KIM ENABLE` jumper chooses what the KIM does when it starts. Change it with the power off.

| Jumper | What starts |
|---|---|
| `KIM` | The KC Monitor, on the keypad and the display, and in a terminal if there is one |
| `BASIC` | BASIC, in a terminal. The keypad and the display do nothing |

With the jumper on `KIM`, the KC Monitor takes the part of the memory that holds BASIC. The Kernal is still there, so a
program you key in can call it.

## Build a circuit

Eight LEDs are the traditional first thing to build, and the breadboards have room. The LEDs can't hang off the bus by
themselves: something has to notice when the processor writes to them, and hold the byte afterwards. That takes four
chips. A `74HC138` picks out the address `$9400`, a couple of gates turn a write there into a pulse, and a `74HC373`
holds the byte on the LEDs, each behind a 330 Ω resistor.

:::card-link
**[The LED circuit's schematic (PDF)](/schematics/kim-demo.pdf)**: one page, with every part and every bus pin.
[The KiCad project](https://github.com/AC6502/AC6502-DOCS/tree/main/assets/kim-demo) is there too, if you'd like to change
it.
:::

Two programs for it, each on a card with the bytes in a grid to key in:

- **[Binary counter](/cards/archive/kim-led-binary-counter.html)** counts from 0 to 255 in binary, about twice a second.
  Eighteen bytes.
- **[KITT scanner](/cards/archive/kim-led-kitt-scanner.html)** sweeps one light left and right along the row. Thirty-eight
  bytes.

Here is a KIM with that circuit already built. Open a card in another tab and key one in. [The
Keypad](/using/keyboard#key-in-a-program) says how.

::kim
---
breadboard: "led-latch"
caption: "A KIM, with eight LEDs on its breadboards. Click the pad once, then key a program in."
keys: ESC
---
::

**For a circuit of your own,** use the select line marked `IO6`. It goes low whenever the processor reads or writes
`$9400` to `$97FF`, and nothing else on the KIM uses those addresses. Your circuit may drive the data lines only while its
select is low, `PHI2` is high and `RWB` is high.

The eight **IO ENABLE** switches connect the select lines. Leave number 5 on, because that is the serial port, and number
6 on for your circuit.

## Add to it

- **A card from the COB** goes in the slot. Choose an address for it that nothing else uses. The serial port is at
  `$9000`, and the LED circuit at `$9400`.
- **A Backplane** on a ribbon cable takes several. With `KIM ENABLE` on `BASIC`, a video card and a keyboard, the KIM is a
  computer with a screen.
- **A cartridge** goes in the slot too. Set `KIM ENABLE` to `BASIC` first, always: on `KIM`, the cartridge and the KC
  Monitor would both answer at the same addresses.

## The two builds

The **KIM Board** is the one in the pictures, with everything on it. The KIM was first made as four boards, and you can
still build it that way: a **Keypad Card**, a **Keypad LCD Helper** and a **Keypad Helper**, with the processor, the memory
and the serial port on the COB's cards or the VCS's Main Board.

They work the same, except that the four-board build has no `KIM ENABLE` jumper. Take the Keypad Card out of its slot to
have BASIC, and put it back for the keypad.

## Build one

The KIM is open hardware. [Its repository](https://github.com/AC6502/AC6502-KIM) has the boards, the parts lists, the
build guide and the schematics. The bare boards are on Tindie: the
[KIM Board](https://www.tindie.com/products/acwrightdesign/ac6502-kim-keypad-input-monitor-board/), and its
[accessory boards](https://www.tindie.com/products/acwrightdesign/ac6502-kim-accessory-boards/).

:::card-link
**[The KIM on two printable pages](/cards/kim.html)**, and **[the keypad on one](/cards/keypad-mapping.html)**.
[Printable Cards](/reference) has the rest.
:::
:::::

:::::machine{name="vcs"}
The VCS is a games console. Put a cartridge in the slot, plug in the joysticks, switch on, and it plays. With no
cartridge it is a computer, and starts BASIC.

Press a number to see that part.

::::tour{machine="vcs"}
:::stop{title="Processor and memory"}
The **65C02** is the processor, running at 1 MHz, with 32 KB of **RAM** for the game to use. The **ROM**, in the socket
with the lever, holds [the Kernal](/assembly/kernal), which games call to do the everyday jobs, and BASIC.

The white button at the left is **Reset**. It starts the cartridge again from the beginning.
:::

:::stop{title="Cartridges"}
A cartridge stands in the slot, with its label to the front. Change it only with the power off.

There are two kinds, and both go in the same slot: see [The cartridges](#the-cartridges).
:::

:::stop{title="Video"}
The black module in a socket is a **pico9918**, which does the job of a TMS9918A, the graphics chip of the ColecoVision
and the MSX. Its picture is VGA, and other adapters give HDMI or SCART.

With a PICO9918 PRO running AC6502-PICOVDP in its place, the VCS runs BIOS 2.x, and the games written for it.
:::

:::stop{title="Sound"}
The **ARMSID** takes the place of a Commodore 64's SID chip: three voices, with real filters. The two RCA jacks carry the
same sound, for any powered speaker.
:::

:::stop{title="Joysticks"}
Each player has a **GPIO Helper**: a D-pad and four buttons, in a case of its own. A ribbon cable takes it to a port on the
front edge.

The port marked `PORT B` is joystick 1, and `PORT A` is joystick 2. An Atari-style stick plugs in through the COB's
Joystick Helper instead.
:::

:::stop{title="Your own experiments"}
The other half of each GPIO Helper has eight LEDs and a port of its own, for trying out the chip that reads the joysticks.
Games don't use them.

[The Keyboard and the Sticks](/assembly/input) explains that chip.
:::
::::

## The cartridges

**The ROM Cart** holds one 16 KB program, on a chip you program yourself and push into its socket.

**The Flash Cart** holds from 128 KB to 1 MB, for bigger games. Its memory is soldered on, and a **Flash Helper** programs
it: a board on an Arduino Mega, with a slot for the cartridge. A game can write to its own Flash Cart too, so a high score
is still there after the power goes off.

Both also work in an ACE, and in a COB whose Memory Card has its two `HRDB` shunts fitted.

- [Software](/software) lists games to play.
- [Writing a Cartridge](/assembly/cartridges) and [Bigger Cartridges](/assembly/flash-carts) are how to make your own.
- [Onto Real Hardware](/crossdev/to-hardware) is how to program each kind.

## Add a keyboard

To use BASIC, the VCS needs a keyboard. On the VCS Board, add the COB's **Keyboard Encoder Helper**, which plugs into both
port headers, and takes the COB's keyboard or a PS/2 one. On the three-board build, the Input Board has it already.

A VCS has no disk and no serial port, so the programs you type are gone when you switch off. To save them, add the COB's
**Storage Card**: see [Storage](/using/storage).

## The two builds

The **VCS Board** is the one in the pictures, with the whole console on one board. The **three-board build** has the same
parts on a Main Board, an Input Board and an Output Board, joined by ribbon cable. It takes its power from USB-C, and it
has the keyboard controller. They play the same cartridges.

## Build one

The VCS is open hardware. [Its repository](https://github.com/AC6502/AC6502-VCS) has the boards, the cartridges, the parts
lists, the build guide and the schematics. The bare boards are on Tindie: the
[VCS Board](https://www.tindie.com/products/acwrightdesign/ac6502-vcs-video-computer-system-board/), and its
[accessory boards](https://www.tindie.com/products/acwrightdesign/ac6502-vcs-accessory-boards/).

:::card-link
**[The VCS on two printable pages](/cards/vcs.html)**. [Printable Cards](/reference) has the rest.
:::
:::::
