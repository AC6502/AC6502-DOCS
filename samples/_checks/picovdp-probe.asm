; The check on "Talking to the Card": is an AC6502-PICOVDP fitted? The answer has to agree with the BIOS line, because the
; harness runs 2.x with that card and 1.x with a TMS9918A.

.setcpu "65C02"

.include "6502-VDP.inc"

.segment "CODE"

BasicStartup:
  .byte $0A, $08, $0A, $00, $A5, $32, $30, $36, $30, $00, $00, $00

Start:
  jsr FindCard
  lda #0
  rol a                         ; 1 if it found the card
  sta Found
  jsr KernalVersion             ; A = major version
  dec a                         ; 1 for BIOS 2.x
  cmp Found
  bne @wrong
  lda #<Pass
  ldy #>Pass
  jmp PrintStr
@wrong:
  lda #<Fail
  ldy #>Fail
  jmp PrintStr

; #region probe
; Carry set if the card is an AC6502-PICOVDP, and clear if it isn't.
FindCard:
  lda VC_STATUS                 ; clear the flags, and start a command afresh
  lda #VC_STAT4                 ; the next status read is STAT4 ...
  sta VC_REG
  lda #VC_REG_WRITE | VC_REG_STATSEL_A
  sta VC_REG
  lda VC_STATUS
  cmp #VC_ID                    ; ... which is $AC on this card
  clc
  bne @done
  lda #VC_STAT0                 ; found: put STAT0 back
  sta VC_REG
  lda #VC_REG_WRITE | VC_REG_STATSEL_A
  sta VC_REG
  sec
@done:
  rts
; #endregion probe

Found:     .byte $00
Pass:      .byte "PASS", CHAR_CR, CHAR_LF, $00
Fail:      .byte "FAIL", CHAR_CR, CHAR_LF, $00
