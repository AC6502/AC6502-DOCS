# Setting up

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
::photo
---
src: /images/photos/everything-connected.jpg
alt: A VGA cable, an audio cable, a power supply, a serial null-modem adapter, a joystick, and a CompactFlash card, laid out on a wooden table.
caption: "What you'll be connecting: VGA, audio, power, a null-modem adapter for serial, a joystick, and a CompactFlash card."
---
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
::photo{src="/images/photos/cob.jpg" alt="The COB, cards standing in a backplane"}
::

## What plugs in

| Part | On the COB |
|---|---|
| **Cards** | Any slot will do: the bus is the same in all of them. |
| **Monitor** | Composite video from the Video Card, or VGA from the VGA Card. |
| **Sound** | From the Sound Card. |
| **Keyboard** | The Keyboard Helper, on a DB-25 cable. |
| **Joysticks** | Two DB-9 ports on the Keyboard Helper. |
:::

:::machine{name="dev"}
::photo{src="/images/photos/dev.jpg" alt="The DEV, a Teensy board driving a backplane"}
::

## What plugs in

| Part | On the DEV |
|---|---|
| **Cards** | A VGA Card and a Sound Card, on the Backplane. |
| **Monitor** | VGA, from the VGA Card. |
| **Keyboard** | USB. |
| **Joysticks** | A USB game controller. |
| **SD card** | It holds the BIOS, your programs and cartridge images. |
:::

:::machine{name="kim"}
::photo{src="/images/photos/kim.jpg" alt="The KIM, with its keypad, two-line display and breadboards"}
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
::photo{src="/images/photos/vcs.jpg" alt="The VCS, with a cartridge slot"}
::

## What plugs in

| Part | On the VCS |
|---|---|
| **Cartridge** | In the slot. With none in, the VCS starts BASIC. |
| **Monitor** | A VGA cable, or HDMI or SCART with the other adapters. |
| **Sound** | An RCA jack, to powered speakers. |
| **Joysticks** | One GPIO Helper for each player. |
| **Keyboard** | Optional, on the port headers. |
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

Not sure? [The first thing the machine shows you](/first-power-on) tells you.
