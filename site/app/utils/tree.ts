// A parsed page is a tree of [tag, props, ...children], with strings for text.
export type Node = string | [string, Record<string, string>, ...Node[]]

/** The text of a heading, without its BIOS tag. */
export function textOf(node: Node): string {
  if (typeof node === 'string') return node
  const [tag, , ...children] = node
  return tag === 'bios-tag' ? '' : children.map(textOf).join('')
}

/** The rule today's guide uses, so a link to a heading still arrives. */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

/** A page as one machine's reader sees it: that machine's text, with its name filled in. */
export function forMachine(nodes: Node[], id: string, name: string): Node[] {
  return nodes.flatMap((node): Node[] => {
    if (typeof node === 'string') return [node]
    const [tag, props, ...children] = node
    if (tag === 'binding' && props.value === 'name') return [name]
    if (tag === 'machine') {
      const shown = props.name ? props.name.split(' ').includes(id) : !props.not!.split(' ').includes(id)
      return shown ? forMachine(children, id, name) : []
    }
    return [[tag, props, ...forMachine(children, id, name)]]
  })
}

const SMALL = new Set('a an and as at but by for from in into nor of on or the to with'.split(' '))

/** "Where to go next" as the menus show it: "Where to Go Next". */
export function titleCase(text: string): string {
  const words = text.split(' ')
  return words
    .map((word, n) => (n && n < words.length - 1 && SMALL.has(word) ? word : word.replace(/(^|-)([a-z])/g, (_all, dash, letter) => dash + letter.toUpperCase())))
    .join(' ')
}

export function headings(nodes: Node[]) {
  return nodes.flatMap((node) =>
    typeof node !== 'string' && node[0] === 'h2' ? [{ id: node[1].id!, text: titleCase(textOf(node).trim()) }] : [],
  )
}
