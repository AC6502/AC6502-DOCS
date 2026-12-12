# Storage

::machine{name="ace"}
An SD card or a CompactFlash card is your disk, whichever adapter the ACE has. Both work the same. Programs you save there
are still there next week; everything in memory disappears the moment the power does.
::

::machine{name="cob"}
The CompactFlash card in the **Storage Card** is your disk. Programs you save there are still there next week; everything
in memory disappears the moment the power does.
::

::machine{name="dev"}
The DEV's disk is a file on its SD card, called `Storage.bin`. Programs you save there are still there next week;
everything in memory disappears the moment the power does.
::

::machine{name="kim"}
A KIM has no disk. What you key in is gone when you switch off.

There are two ways to keep a program. You can [send it from your computer](/using/serial) each time, over the serial port. Or
add the COB's **Storage Card**, on [a Backplane](/the-machine#add-to-it) or in the card slot, with a CompactFlash card in
it. From then on BASIC has a disk, and the rest of this page is how to use it.
::

::machine{name="vcs"}
A VCS has no disk: its programs come on cartridges. What you type into BASIC is gone when you switch off.

To keep a program, add the COB's **Storage Card**, on a Backplane joined to
the VCS's bus, with a CompactFlash card in it. From then on BASIC has a disk, and the rest of this page is how to use it.
::

:::::machine{name="ace cob"}
## Getting a card ready

1. Put the card in with the power off, and switch on.
2. Type `FORMAT`, and answer `Y`. That erases disk 0, and nothing else on the card: see [Formatting](#formatting).

That's all. The machine uses the first 256 MB, so any bigger card has room to spare. Your computer can't read the card from
here on, and may offer to erase it. Say no, and use [`cffs`](#moving-files-to-and-from-your-computer) to move files between
the two.

::machine{name="ace"}
**The ACE SD Adapter has a disk of its own,** 16 MB that is always there. With no SD card in, your programs go on that. It
holds disks 0 to 15. Put a card in, and the ACE uses the card instead.
::
:::::

## Disks on a card

One card holds **256 disks**. Each disk is a megabyte and holds up to **16
files**. You work on one disk at a time, and `DISK n` moves you to another:

```output
DISK 1

OK
```

Think of them as 256 floppies in a box, not as folders — there's no nesting,
and a file lives on exactly one of them. Disk 0 is where you start, and one
disk is plenty until you've got more than sixteen things worth keeping.

Filenames are **eight characters, a dot, and three more**: `INVADERS.BAS`,
`SCORE.DAT`, `TITLE.SCR`. Upper case, and always in quotes when you type them.

::diagram
---
name: "cf-disks"
caption: "A card, 256 disks, sixteen files on each. Nothing nests."
---
::

## Looking at what's there

`DIR` lists the current disk:

```output
DIR
DISK 0
HELLO   .TXT 6
GREET   .BAS 13

OK
```

Name, extension, and size in bytes. The gap in the middle is just the name
being padded out to eight characters.

## Saving and loading

`SAVE "name"` writes the program you've got; `LOAD "name"` reads one back.

```output
10 PRINT "HI"
SAVE "GREET.BAS"

OK
```

```output
NEW
LOAD "GREET.BAS"

OK
LIST
10 PRINT "HI"

OK
```

The `NEW` matters: it throws the program away first, so what comes back really
did come off the card rather than being what was already in memory.

:::tip{title="Save early"}
There's no autosave and no undo. If you've been typing for twenty minutes,
`SAVE` it now. `SAVE "WORK.BAS"` over the same name each time is fine.
:::

## Getting rid of a file

`DEL "name"`:

```output
DEL "GREET.BAS"

OK
DIR
DISK 0
HELLO   .TXT 6

OK
```

## Formatting

A new card needs formatting before you can save to it, and `FORMAT` also
empties a disk you want to reuse. It clears the **current** disk only — not the
whole card — and it asks first:

```output
FORMAT
ERASE DISK 0? (Y/N) Y

OK
```

Anything other than `Y` and nothing happens.

## Saving things that aren't programs

`SAVE` and `LOAD` deal in BASIC programs. To read and write raw memory —
a screen you've drawn, a set of characters you've designed, a saved game —
there's `BSAVE` and `BLOAD`:

- `BSAVE address, length, "name"` writes `length` bytes starting at `address`.
- `BLOAD address, "name"` reads a file back into memory at `address`.

<<< samples/basic/high-score.bas

```output
RUN
HIGH SCORE IS 42

OK
```

Line 10 puts 42 in memory. Line 20 writes that one byte to the card. Line 30
wipes it. Line 40 reads it back, and line 50 shows it survived. That's the
whole shape of a save-game file.

### Over the serial port :bios-tag{v="2"}

Leave the name off and `BSAVE` and `BLOAD` don't use the card at all: they send
and receive the bytes over the [serial port](/using/serial), the way `SAVE` and
`LOAD` do without a name.

## When there's no card

Every disk command checks for the card first and says so rather than hanging:

```output
DIR

?NO DEVICE ERROR
OK
```

The machine looks for the card when it starts, so switch off, push the card home, and switch on again. If that doesn't do
it, see [When Something's Wrong](/troubleshooting).

## Moving files to and from your computer

[`cffs`](https://github.com/AC6502/AC6502-CFFS) reads and writes these disks on a Mac, a PC or Linux. Make an image of a
card, put files into it, then write it to a real card or open it in the [emulator](/using/emulator). It's the easiest way
to move a big pile of programs onto a machine at once.

::machine{name="dev"}
On the DEV, `Storage.bin` is that image. Switch the DEV off, take its SD card to your computer, and use `cffs` on the file.
::
