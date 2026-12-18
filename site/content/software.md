# Software

Games and other programs for the AC6502 machines, in alphabetical order. Each title links to the program's own page, with the
source, the instructions and anything new.

## Cartridges

A cartridge starts as soon as you switch on, in place of BASIC.

- **On an ACE, a COB or a VCS:** put it on a [ROM Cart or a Flash Cart](/crossdev/to-hardware#burning-a-cartridge). Each game
  here says if it needs a Flash Cart.
- **On a DEV:** copy its `.crt` to [the SD card](/dev/the-machine#the-sd-card).
- **In [the emulator](/using/emulator):** download its `.crt` and load it as a cartridge. Choose
  [the video card](/using/emulator#the-video-card) its symbols ask for.

The symbols under each name are [the ones on a cartridge's label](/reference/cartridge-symbols). Solid is what the program needs,
outline is what it uses if it's fitted, and any one of a joined set will do. `TMS` goes with BIOS 1.x, and `VDP` with BIOS 2.x.
All of the games are better with a joystick.

::program{src="/images/software/hexfleet.png" alt="Four ships on a hex map, firing beams at each other, with a panel of their names and strength at the right."}
### [HexFleet](https://github.com/jayrdeaton/6502-HexFleet)

By Jay Deaton. Flash Cart, 128 KB. :bios-tag{v="2"}

:symbols{of="VDP, JOY or KEY, SID outline, SER outline"}

A fleet battle on a hex map for up to four ships, people and the computer in any mix: all against all, two teams, or two
machines joined by a null-modem cable, or over the internet with a Hayes-compatible modem, such as a WiFi modem, on the
serial port. Everyone plans a move and a shot in secret, then every ship moves and fires at once. Each of the four factions
has a special of its own: a flak shell, mines, a cloak or a jump.

Play with either joystick, or WASD and the arrow keys. The best five scores against the computer are saved on the cartridge
itself.
::

::program{src="/images/software/invaders.png" alt="Five rows of colored invaders above four green shields, a red saucer at the top, and a blue tank at the bottom."}
### [Invaders](https://github.com/willisblackburn/invaders)

By Willis Blackburn. :bios-tag{v="2"}

:symbols{of="VDP, JOY or KEY, SID outline, CF outline"}

The arcade alien invasion. A block of invaders marches side to side and steps down each time it reaches an edge. Your tank
has to shoot them all before they land, from behind shields that wear away with every hit.

Use a joystick, or the arrow keys or A and D to move and Space to fire. The best ten scores are kept on the disk, if there is
one. There is no `.crt` to download, so build it yourself: `make ac6502`, with cc65 and Python 3.
::

::program{src="/images/software/pong.png" alt="Two white paddles and a ball, with the two players' scores at the top."}
### [Pong](https://github.com/jayrdeaton/6502-Pong)

By Jay Deaton. :bios-tag{v="1"}

:symbols{of="TMS, JOY or KEY, SID outline"}

One player against the machine, or two people at one keyboard. The first to eleven wins. Player 1 is joystick 1 or WASD, and
player 2 is joystick 2 or the arrow keys.
::

::program{src="/images/software/snake.png" alt="A green snake on a black field with a gray wall around it, and a red piece of food."}
### [Snake](https://github.com/jayrdeaton/6502-Snake)

By Jay Deaton. :bios-tag{v="1"}

:symbols{of="TMS, JOY or KEY, SID outline, RTC outline"}

Eat the food, grow longer, and don't hit the walls or your own tail. Play with a joystick in either port, or WASD and the
arrow keys. With a clock in the machine, it remembers the high score after the power goes off.
::

::program{src="/images/software/trailduel.png" alt="A blue trail and a yellow trail turning around each other in an empty arena."}
### [TrailDuel](https://github.com/jayrdeaton/6502-TrailDuel)

By Jay Deaton. Flash Cart, 128 KB. :bios-tag{v="2"}

:symbols{of="VDP, JOY or KEY, SID outline, SER outline"}

Two riders who never stop, each leaving a trail behind them, and the last one riding wins. All you do is steer, so the wall
to worry about most is your own.

Play the computer, a friend at the same machine, or a friend at another one through a null-modem cable. Player 1 is joystick 1
or WASD, and player 2 is joystick 2 or the arrow keys. It was called LightCycles until November 2026.
::

::program{src="/images/software/vc83-basic.png" alt="VC83 BASIC listing a three-line program that divides 1 by the numbers 1 to 8, and its answers."}
### [VC83 BASIC](https://github.com/willisblackburn/vc83basic)

By Willis Blackburn.

:symbols{of="TMS or VDP or SER, KEY outline, JOY outline, SID outline, CF outline, RTC outline, RAM 256 outline"}

Another BASIC to try, with floating-point numbers, written from scratch for several different 6502 machines. The AC6502 version is a cartridge, and takes the place of the built-in BASIC while it is in the slot. There is no
`.crt` to download: build it yourself with cc65.
::

::program{src="/images/software/wizards-lab.png" alt="A well of colored potions between brick walls, with the score, the high score, the next stack and the level beside it."}
### [Wizards Lab](https://github.com/acwright/WIZARDSLAB)

By A.C. Wright.

:symbols{of="TMS or VDP, JOY or KEY, SID outline"}

Potions fall down a well three to a stack. Line up three or more of a color, across, down or diagonally, and they react and
vanish, and whatever was above them drops. Reagents fall in among them: a fireball, a bolt, a bomb, a star and a prism, each with a
trick of its own.

Play with a joystick, or WASD and the arrow keys. The same game runs on the VIC-20 and the Commodore 64.
::

## Programs

A program loads into memory and runs there.

::program{src="/images/software/bit-rally.png" alt="Eight LEDs in a row, with one of them lit."}
### [Bit Rally](https://github.com/AC6502/AC6502-ASM/tree/main/BitRally)

By A.C. Wright. For the KIM.

A game for two on the KIM's keypad. One light runs back and forth along eight LEDs, and each end of the row belongs to a
player. Press `◄` at the instant the light reaches the far left, or `►` at the far right. The first to fifteen wins, and
<kbd>ESC</kbd> quits.

It needs [the circuit with eight LEDs](/kim/the-machine#build-a-circuit), and loads at `$0800`. The
[KIMulator](/using/kimulator) has the LEDs too.
::

## Add yours

Have you written something for an AC6502? [Tell us about it](https://github.com/AC6502/AC6502-DOCS/issues/new/choose), and it
goes on this page. Say:

- **Where it is:** a link to its page or its files.
- **What it is:** a sentence or two for somebody deciding whether to try it.
- **How to run it:** a cartridge, a program file, or a BASIC listing to type in.
- **What it needs:** which BIOS, and anything beyond the basic machine, such as a joystick, a clock or the keypad. For a
  cartridge, [the symbols](/reference/cartridge-symbols) say it all.
- **A picture,** if you have one.

It doesn't have to be finished, and it doesn't have to be a game. Tools, demos and half-made ideas are welcome.

### Share a small program

A short program doesn't need a page of its own. These three collections take small ones, each in its own folder:

| Written in | Add it to |
|---|---|
| BASIC | [AC6502-BAS](https://github.com/AC6502/AC6502-BAS): [how to add one](https://github.com/AC6502/AC6502-BAS/blob/main/docs/CONTRIBUTING.md) |
| Assembly | [AC6502-ASM](https://github.com/AC6502/AC6502-ASM): [how to add one](https://github.com/AC6502/AC6502-ASM/blob/main/docs/CONTRIBUTING.md) |
| C | [AC6502-C](https://github.com/AC6502/AC6502-C): [how to add one](https://github.com/AC6502/AC6502-C/blob/main/docs/CONTRIBUTING.md) |
