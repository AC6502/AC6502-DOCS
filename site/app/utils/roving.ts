// The arrow keys in a menu or a switch, as on ac6502.org: one item is in the tab order, and the arrows move and choose.
export function onArrow(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
  if (!step) return
  const items = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role=radio]')]
  const next = items[(items.indexOf(event.target as HTMLElement) + step + items.length) % items.length]
  event.preventDefault()
  next?.focus()
  next?.click()
}
