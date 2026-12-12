# Every Error Message

An error stops your program, prints a line, and gives you the prompt back.
Nothing is lost — `LIST` still shows the program, and the variables still hold
what they held.

## Reading one

```output
?SYNTAX ERROR IN 60
```

- **`?`** — every error starts with one.
- **`SYNTAX ERROR`** — what went wrong.
- **`IN 60`** — which line. No line number means it happened at the prompt.

## The list

<<< table errors

## Messages that are not errors

These print and carry on. Nothing is wrong.

| | |
|---|---|
| `?REDO FROM START` | `INPUT` wanted a number and got something else. It asks again. |
| `?EXTRA IGNORED` | `INPUT` got more answers than it asked for. It keeps the first. |
| `BREAK IN 20` | You pressed <kbd>Esc</kbd>, or the program hit `STOP`. `CONT` carries on. |

## Messages from the memory card

| | |
|---|---|
| `?LOAD ERROR` | The file isn't there, or isn't readable. Check `DIR` and check which `DISK` you're on. With BIOS 2.x, `VLOAD` says it for the same reasons, and `NVLOAD` says it when the save slot is free or damaged. |
| `?SAVE ERROR` | It couldn't be written. Usually a full disk. |
| `?DEL ERROR` | The file couldn't be removed. Usually it wasn't there. |

## When there's no message at all

The machine is doing exactly what you told it, and what you told it was wrong.
[When it goes wrong](/basic/debugging) is the chapter for that.
