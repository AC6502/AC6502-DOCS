# Typing It In

There are two ways to give the machine an instruction, and the difference between
them is one small thing: a number at the front.

## Do it now

Type this and press <kbd>Enter</kbd>:

```basic
PRINT "GOOD MORNING"
```

```output
GOOD MORNING

OK
```

It happened right away. This is **immediate mode** — no number in front, so
BASIC does it and forgets it.

## The cursor :bios-tag{v="2"}

A block blinks on the screen where the next character will go. That's the
**cursor**, and it means BASIC is waiting for you. It goes away while a program
runs, and comes back when [`INPUT`](/basic/input) asks for something. The arrow
keys don't move it.

## Do it later

Now type the same thing with a number in front:

```basic
10 PRINT "GOOD MORNING"
```

Nothing happens. That's right. A line with a number in front gets *stored*
instead of run. You've written a program one line long. Type:

```basic
RUN
```

```output
GOOD MORNING

OK
```

That's the whole distinction, and it never gets more complicated than that.

## The numbers are the running order

Line numbers say what order things happen in, not what order you typed them.
Type these three lines in this order:

```basic
30 PRINT "THIRD"
10 PRINT "FIRST"
20 PRINT "SECOND"
```

```output
RUN
FIRST
SECOND
THIRD

OK
```

BASIC sorted them out. Count in tens, the way everyone does, and you leave
yourself room to slip a line in later at 15.

## Seeing what you've got

`LIST` shows the program:

```output
LIST
10 PRINT "FIRST"
20 PRINT "SECOND"
30 PRINT "THIRD"

OK
```

`LIST` takes no arguments — it always shows the lot. (`LIST 20` is a syntax
error, which surprises people arriving from other BASICs.)

## Changing a line

To change a line, type it again with the same number. The new one replaces the
old:

```basic
20 PRINT "SECOND, BUT LOUDER"
```

To delete a line, type its number on its own and press <kbd>Enter</kbd>:

```output
20
```

There is no line editor, and no way to move up into a listing. Retyping a
line is the way you edit, and it's why short lines are worth writing.

:::tip{title="Get a line back the easy way"}
`LIST`, then read the line you want to fix off the screen and type it again with
one word changed. On a terminal over [the serial port](/using/serial) you can
copy and paste it, which is a good reason to hook a laptop up when you're
writing something long.
:::

## Throwing it away

Three commands clear things out, and they're not the same:

| Command | What goes | What stays |
|---|---|---|
| `NEW` | The program **and** the variables | Nothing |
| `CLR` | The variables | The program |
| `RUN` | The variables | The program |

That last row catches people. `RUN` always starts with a clean slate of
variables, so a value you set in immediate mode is gone the moment you `RUN`.

```basic
A = 99
RUN
```

…and `A` is back to `0`.

## Starting somewhere else

`RUN` on its own starts at the top. Give it a line number and it starts there:

```basic
RUN 20
```

Useful when the first half of a program has already done its job and you only
want to see the rest.

`GOTO` typed at the prompt starts a program from a line too, with one
difference: it keeps the variables.

```basic
10 PRINT "A IS"; A
A = 99
GOTO 10
```

```output
A IS 99

OK
```

`RUN 10` would have printed `A IS 0`. That makes `GOTO` the way to set a value
by hand and then run the part of a program that uses it. `GOSUB` works at the
prompt too, and comes back to the rest of the line you typed:
`GOSUB 500 : PRINT "DONE"` runs the subroutine at line 500 and then prints
`DONE`. `IF A > 5 THEN 10` and `ON N GOTO 10, 20` typed at the prompt jump the
same way.

This needs BIOS 2.2 or 1.8, or newer. An older one prints `OK` for a `GOTO` or
`GOSUB` typed at the prompt and runs nothing. Use `RUN 10` there.

## More than one thing on a line

A colon joins statements together on a single line:

```basic
10 PRINT "TIME FOR" : PRINT "TWO THINGS"
```

Both run, left to right. It saves memory and typing, and it costs you
readability, so use it where the two halves belong together.

## Listings from the other BIOS

BASIC is nearly the same on BIOS 2.x and 1.x, and a listing written for one
usually runs on the other. Two things to look out for:

::bios{v="2"}
- **`BRK` is a 1.x keyword.** A line with `BRK` on it stops with `?SYNTAX ERROR` here.
  To stop a program where it stands, use `STOP`.
- **Names that start with a 2.x keyword.** BIOS 2.x has keywords that 1.x hasn't:
  `SCREEN`, `SCROLL`, `LAYER`, `SPRITE`, `PALETTE`, `VPOKE` and the rest
  of [the graphics](/basic/graphics), and `NVSAVE`, `NVLOAD`, `NVERASE`,
  `NVSTAT` and `NVFIND` for [save slots](/basic/clock#save-slots). In a listing from 1.x, a variable
  whose name begins with one of those, like `LAYERS` or `NVSAVED`, reads as
  the keyword and gives `?SYNTAX ERROR`. Shorten the name: only the first two
  letters count anyway.

A program that was saved on a 1.x machine, rather than typed in, is kept with
its names already sorted out, so only the first of those applies.
::

::bios{v="1"}
- **The 2.x keywords aren't here.** A line with `SCREEN`, `VPOKE`, `SPRITE`, `PALETTE` or the rest of
  [the graphics](/basic/graphics), or with `NVSAVE`, `NVLOAD`, `NVERASE`, `NVSTAT` or `NVFIND`, stops with
  `?SYNTAX ERROR`. [Every Keyword](/basic/reference) marks them.
- **`SYS` takes only the address,** and `COLOR` only two numbers.
::

## Try this

Type this in, `RUN` it, then change line 20 to your own name and `RUN` it again:

```basic
10 PRINT "THIS PROGRAM BELONGS TO"
20 PRINT "ADA"
30 PRINT "AND IT WORKS"
```

Next: [what a variable is, and what the machine can count
to](/basic/numbers-and-variables).
