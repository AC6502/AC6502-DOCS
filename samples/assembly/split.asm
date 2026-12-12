; A title that stays still while the screen under it slides: one layer, scrolled
; twice in every picture.
;
; The card interrupts at a line a program chooses. The handler scrolls the layer
; there, and puts the scroll back to 0 when the picture has ended, so the rows
; above the line never move. Press a key to start, and another to stop.

.setcpu "65C02"

.include "6502-VDP.inc"

.segment "CODE"

BasicStartup:
  .byte $0A, $08, $0A, $00, $A5, $32, $30, $36, $30, $00, $00, $00

TITLE_ROWS    = 3               ; the rows that stay still
SPLIT         = TITLE_ROWS * 8  ; the first line of the part that moves
WIDTH         = 240             ; text mode's 40 cells of 6 pixels

Start:
  jsr KernalVersion             ; A = major version
  cmp #2
  bcc NoCard
  jsr VdpInfo                   ; carry set: no AC6502-PICOVDP
  bcc Draw
NoCard:
  lda #<NeedsCard
  ldy #>NeedsCard
  jmp PrintStr

; The words: a title, a line under it, and 18 rows of waves.
Draw:
  jsr VideoClear
  lda #<Title
  ldy #>Title
  jsr PrintStr
  lda #18
  sta Rows
@row:
  lda #<Waves
  ldy #>Waves
  jsr PrintStr
  dec Rows
  bne @row

  jsr WaitKey                   ; hold still until a key

; -----------------------------------------------------------------------------
; The handler goes in, and then the interrupts go on.
; -----------------------------------------------------------------------------
  stz Offset
  sei                           ; two bytes of IRQ_PTR change together
  lda IRQ_PTR
  sta OldIrq
  lda IRQ_PTR+1
  sta OldIrq+1
  lda #<SplitIrq
  sta IRQ_PTR
  lda #>SplitIrq
  sta IRQ_PTR+1

  lda #VC_STAT1                 ; port B's status address reads STAT1
  sta VC_REG2
  lda #VC_REG_WRITE | VC_REG_STATSEL_B
  sta VC_REG2

  lda #SPLIT - 3                ; early enough to show by the line SPLIT
  ldx #VC_REG_IRQLINE
  jsr VdpWriteReg
  lda #VC_IRQ_SCANLINE | VC_IRQ_VBLANK
  ldx #VC_REG_IRQEN
  jsr VdpWriteReg
  cli

  jsr WaitKey                   ; the handler does all the work

  lda #0                        ; the card stops interrupting ...
  ldx #VC_REG_IRQEN
  jsr VdpWriteReg
  sei                           ; ... and the Kernal gets its vector back
  lda OldIrq
  sta IRQ_PTR
  lda OldIrq+1
  sta IRQ_PTR+1
  cli
  jsr InitVideo                 ; the scroll back to 0, whichever part it was in
  jmp VideoClear

WaitKey:
  jsr BufferSize
  beq WaitKey
  jmp ReadBuffer

; -----------------------------------------------------------------------------
; Every interrupt comes here first. STAT1 says which of the card's it was.
; -----------------------------------------------------------------------------
SplitIrq:
  pha
  lda VC_STATUS2                ; reading STAT1 acknowledges them
  and #VC_IRQ_SCANLINE | VC_IRQ_VBLANK
  beq @chain                    ; neither: not the card's
  lsr a                         ; the picture's end into carry
  lda Offset                    ; LDA leaves the carry alone
  bcc @scroll                   ; the line: the part below it moves
  inc a                         ; the end: a pixel further next time ...
  cmp #WIDTH
  bcc @keep
  lda #0
@keep:
  sta Offset
  lda #0                        ; ... and the title back where it belongs
@scroll:
  sta VC_REG2                   ; through port B, so it can't land in the
  lda #VC_REG_WRITE | VC_REG_L0SCRX ; middle of a command of the Kernal's
  sta VC_REG2
@chain:
  pla
  jmp (OldIrq)

Title:
  .byte "THIS STAYS STILL. PRESS A KEY.", CHAR_CR, CHAR_LF
  .byte "----------------------------------------", CHAR_LF
  .byte $00
Waves:     .byte "~-.__.-~~-.__.-~~-.__.-~~-.__.-~~-.__.-~", $00 ; 40, so it wraps by itself
NeedsCard: .byte "NEEDS BIOS 2 AND AN AC6502-PICOVDP", CHAR_CR, CHAR_LF, $00

OldIrq:    .word $0000
Offset:    .byte $00
Rows:      .byte $00
