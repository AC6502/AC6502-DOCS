# Setting Up

::machine{name="ace"}
Five minutes and a handful of cables. There's no keyboard to find, because the {{ name }} has one built in. Switch
the power on last.
::

::machine{name="cob"}
Put the cards in their slots first, then the cables. Switch the power on last.
::

::machine{name="dev"}
The DEV Board runs the program; the cards on its Backplane give it a picture and sound. Plug the cards in first, and
the power in last.
::

::machine{name="kim"}
The keypad and the display are on the board, so the power is all it needs. A serial cable adds BASIC, from a terminal
on your computer.
::

::machine{name="vcs"}
A picture, sound, a stick and a cartridge. Put the cartridge in with the power off.
::

:::machine{name="ace"}
::ports{alt="What plugs into the ACE: a VGA monitor, a PS/2 keyboard, two joysticks, powered speakers and 5 V power, each joined to its port on the back edge of the board"}
::

## The monitor

A **VGA cable** from the ACE's video connector to any VGA monitor. Most flat panels made before about 2018 have a VGA
socket; if yours doesn't, a VGA-to-HDMI converter box works fine. Get one with its own power supply rather than a
passive adapter, which won't work at all.

## The keyboard

Nothing to do. The ACE's keyboard is soldered to the board, and it's live the moment the machine is on.

::details{title="Using a separate keyboard instead"}
Two other options exist, and they're both really for people building an ACE into a case rather than using one:

- The **PS/2 socket** takes an old-fashioned keyboard with a round purple plug. A USB keyboard with a passive PS/2
  adapter usually works too, if the keyboard supports it.
- The **8×8 matrix header** takes a keyboard you've wired yourself, so the keys can live on the outside of an enclosure
  while the board lives inside.
::

## Sound

An **RCA cable** from the audio output to a powered speaker, an amplifier, or the line-in on a set of computer
speakers. The ACE puts out line level, not speaker level.

## Joysticks

Two ports, both **Atari 2600-compatible**. One is `J6`, the other is `J8`.

::tip{title="Which is which in BASIC"}
`J6` reads as `JOY(2)` and `J8` reads as `JOY(1)`. Yes, that's backwards from what you'd guess. If your game moves the
wrong player, that's why.
::

## Power

**5 V DC** into the barrel jack, center positive, 1 A or better. Do this last, once everything else is seated.
:::

:::machine{name="cob"}
::ports{alt="What plugs into the COB: 5 V power on the Clock Card, a TV or monitor on the Video Card's composite jack, powered speakers on the Sound Card, and two joysticks on the back of the keyboard's case"}
::

## What plugs in

| Part | On the COB |
|---|---|
| **Cards** | Any slot will do: the bus is the same in all of them. |
| **Monitor** | Composite video from the Video Card, or VGA from the VGA Card. |
| **Sound** | From the Sound Card. |
| **Keyboard** | The Keyboard Helper, on a DB-25 cable. |
| **Joysticks** | Two DB-9 ports on the Keyboard Helper. |
| **Power** | 5 V, center positive, into the Clock Card, or into a Backplane Pro. |
:::

:::machine{name="dev"}
::ports{alt="What plugs into the DEV: a computer on the Teensy's USB port for power and serial, a network cable, a USB keyboard or controller, a VGA monitor on the VGA Card and powered speakers on the Sound Card"}
::

## What plugs in

| Part | On the DEV |
|---|---|
| **Cards** | A VGA Card and a Sound Card, on the Backplane. |
| **Monitor** | VGA, from the VGA Card. |
| **Keyboard** | USB. |
| **Joysticks** | A USB game controller. |
| **Sound** | From the Sound Card. |
| **Network** | An Ethernet cable, for the control page at `6502.local`. |
| **Power** | The USB port on the Teensy, which is a serial port to your computer too. |
| **SD card** | It holds the BIOS, your programs and cartridge images. |
:::

:::machine{name="kim"}
::ports{alt="What plugs into the KIM: a computer as its terminal on the serial port, and 5 V power"}
::

## What plugs in

| Part | On the KIM |
|---|---|
| **Keypad** | Built in: sixteen hex digits and eight keys that do things. |
| **Display** | Built in: two lines of sixteen characters. |
| **Serial** | A DB-9 port, to a computer. |
| **Breadboards** | Two, with the 6502 BUS on the headers above them. |
| **Power** | 5 V, center positive. |
:::

:::machine{name="vcs"}
::ports{alt="What plugs into the VCS: a cartridge in its slot, a VGA monitor, powered speakers and 5 V power"}
::

## What plugs in

| Part | On the VCS |
|---|---|
| **Cartridge** | In the slot. With none in, the VCS starts BASIC. |
| **Monitor** | A VGA cable, or HDMI or SCART with the other adapters. |
| **Sound** | An RCA jack, to powered speakers. |
| **Joysticks** | One GPIO Helper for each player. |
| **Keyboard** | Optional, on the port headers. |
| **Power** | 5 V. The VCS Board takes a barrel jack, center positive; the three-board build takes USB-C. |
:::

::machine{not="kim"}
## Which video card do you have?

The video card decides which BIOS the machine runs. Choose yours, and the rest of this guide follows it.
::

::machine{name="kim"}
## Which BIOS is in it?

The KIM has no video card, so it runs either BIOS. Choose yours, and the rest of this guide follows it.
::

:::::machine{name="ace"}
::::bios-choice
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
The card this guide builds an ACE with.
:::
:::bios-card{v="1" title="An earlier pico9918"}
It stands in for a TMS9918A.
:::
::::
:::::

:::::machine{name="cob"}
::::bios-choice
:::bios-card{v="1" title="The Video Card, with a TMS9918A"}
Composite video.
:::
:::bios-card{v="1" title="The VGA Card, with a pico9918"}
It stands in for a TMS9918A.
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On a VGA Card Rev 1.1, or a Rev 1.0 with one wire added.
:::
::::
:::::

:::::machine{name="dev"}
::::bios-choice
:::bios-card{v="1" title="The VGA Card, with a pico9918"}
It stands in for a TMS9918A. The BIOS is the `BIOS.bin` on the SD card.
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On a VGA Card Rev 1.1.
:::
::::
:::::

:::::machine{name="kim"}
::::bios-choice
:::bios-card{v="1" title="BIOS 1.x in the 32 KB EEPROM"}
What a KIM is usually built with.
:::
:::bios-card{v="2" title="BIOS 2.x in the 32 KB EEPROM"}
It works the same from the keypad. BASIC has more in it.
:::
::::
:::::

:::::machine{name="vcs"}
::::bios-choice
:::bios-card{v="1" title="A pico9918"}
It stands in for a TMS9918A.
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On an Output Board Rev 1.1, or a Rev 1.0 with one wire added.
:::
::::
:::::

::machine{not="kim"}
Not sure? [The first thing the machine shows you](/first-power-on) tells you.
::

::machine{name="kim"}
Not sure? The keypad works the same with either. [BASIC, from a terminal](/first-power-on#basic-from-a-terminal), tells
you which it is.
::
