# Software

Games and other programs written for the AC6502 machines. Each
one lives in a repository of its own — follow the link for the source, for how
to build it, and for anything the author has changed since. Everything here is
listed alphabetically.

## Cartridges

A cartridge boots the instant the machine is switched on, in place of BASIC:
nothing to load, and no memory card needed. [Writing a
cartridge](/assembly/cartridges) is the chapter to read if you want to make one
yourself.

To play one, download its `.crt` and load it as a cartridge in
[the emulator](/using/emulator), or put it on a [ROM Cart](/crossdev/to-hardware#burning-a-cartridge) for an ACE, a COB or
a VCS. A DEV plays it straight from [its SD card](/dev/the-machine#the-sd-card). A game that says it is a [Flash
Cart](/assembly/flash-carts) is bigger than a 28C256 holds, so it goes onto a
Flash Cart instead. The games all need a video card, and all of them are better
with a joystick.

A game that needs BIOS 2.x says so. The others play with either BIOS.

**[HexFleet](https://github.com/jayrdeaton/6502-HexFleet)** by Jay Deaton. A
fleet battle on a hex map for up to four ships, people and the computer in any
mix: all against all, two teams, or two machines joined by a null-modem cable
between their serial ports. Everyone plans a move and a shot in secret, then
every ship moves and fires at once. Each of the four factions has a special of
its own — a flak shell, mines, a cloak or a jump. Either joystick works, or
WASD and the arrow keys. Beat the computer and your score goes on a table of
the best five, saved on the cartridge itself, so it's still there after the
power goes off. HexFleet is a 128 KB Flash Cart and needs BIOS 2.x.

**[Invaders](https://github.com/willisblackburn/invaders)** by Willis
Blackburn. The arcade alien invasion: a block of invaders marches side to side
and steps down every time it reaches an edge, and your tank, sheltering behind
shields that wear away with every hit, has to shoot them all before they land.
Joystick, or the arrow keys or A and D to move and Space to fire. The best ten
scores, with your initials, are kept on the CompactFlash card when there is
one. It is a 16 KB cartridge for BIOS 2.x, and one set of sources builds it for
Willis's VC83 computer as well. The repository holds the sources but no built
`.crt`, so build it yourself with `make ac6502`, which needs cc65 and Python 3.

**[Pong](https://github.com/jayrdeaton/6502-Pong)** by Jay Deaton. One player
against the machine, or two people at one keyboard. First to eleven wins.
Player 1 is joystick 1 or WASD, player 2 is joystick 2 or the arrow keys, and
touching a joystick takes the paddle back from the keys.

**[Snake](https://github.com/jayrdeaton/6502-Snake)** by Jay Deaton. The grid
game: eat the food, grow longer, don't hit the walls or your own tail. Joystick
in either port, with WASD and the arrow keys to fall back on when there's no
stick. The title screen remembers the high score, and on a machine with the
clock card fitted it remembers it after the power goes off too.

**[TrailDuel](https://github.com/jayrdeaton/6502-TrailDuel)** by Jay Deaton. Two
riders who never stop, each leaving a trail behind them, and the last one riding
wins. All you do is steer, so the wall you have to worry about most is your own.
Play the computer, a friend on the same machine, or a friend on another one with
a null-modem cable between the two serial ports. The title screen sets the speed
and each player's trail color. Player 1 is joystick 1 or WASD, and player 2 is
joystick 2 or the arrow keys. It was called LightCycles until November 2026.
TrailDuel is a 128 KB Flash Cart and needs BIOS 2.x.

**[VC83 BASIC](https://github.com/willisblackburn/vc83basic)** by Willis
Blackburn. A floating-point BASIC for the 6502, written from scratch and built
for several different machines out of one set of sources. The build for this
family is a cartridge, so the BASIC in the BIOS steps aside while it runs —
and the Kernal underneath is still the same Kernal. Nothing prebuilt is waiting
in the repository for this one: you build it yourself with cc65, and the steps
are there.

**[Wizards Lab](https://github.com/acwright/WIZARDSLAB)** by A.C. Wright.
Potions fall down a well three to a stack. Line up three or more of a color —
across, down or diagonally — and they react and vanish, dropping whatever sat
above them into new arrangements. Arcane reagents fall in among them: a
fireball takes every tile of its color off the board, a bolt clears a whole row
and column, a bomb the three by three around it, a star multiplies the cascade,
a prism matches any color. Reagents match on color like any other tile, so you
aim one exactly the way you'd aim a potion — and a reagent caught in another
one's blast goes off too. Joystick, or WASD and the cursor keys. One set of
sources builds the same game for the VIC-20 and the Commodore 64 as well.

## Programs

A program loads into memory and runs there, leaving BASIC where it is.

**[Bit Rally](https://github.com/AC6502/AC6502-ASM/tree/main/BitRally)** by
A.C. Wright. A two-ended *Kill the Bit* for the keypad. One bit runs back and
forth across eight LEDs, and each end of the row belongs to a player: press `◄`
the instant the bit reaches the far left, `►` the instant it reaches the far
right, and nothing else counts. First side to fifteen takes it, and `ESC`
quits. It needs the pad and the eight-LED circuit from
[the KIM's chapter](/kim/the-machine#build-a-circuit), schematic and all. The program loads at `$0800`.

## Adding to this list

Written something for an AC6502? It belongs
here. **[Open an issue](https://github.com/AC6502/AC6502-DOCS/issues/new/choose)**
on this site's repository and say:

- **Where it lives** — a link to the repository, or wherever you keep it
- **What it is** — a sentence or two, the way you'd describe it to somebody
  deciding whether to try it
- **How to run it** — a cartridge, a program file, a BASIC listing to type in
- **What it needs** — which BIOS it was written for, then the video card,
  joystick, clock card, the keypad, anything that isn't on a bare board

It doesn't have to be finished, and it doesn't have to be a game. A tool, a
demo, a language, half a game with the controls working — all of it is worth
somebody else seeing.

### Smaller than a repository

Not everything wants one. A demo, a test, one screen of something that works —
three repositories collect those a directory at a time, and each says in its
README what a new directory needs:
[`AC6502-ASM`](https://github.com/AC6502/AC6502-ASM) for assembly,
[`AC6502-BAS`](https://github.com/AC6502/AC6502-BAS) for BASIC listings, and
[`AC6502-C`](https://github.com/AC6502/AC6502-C) for C. Send a pull request there
rather than an issue here.
