import { kebabCase } from 'scule'
import type { Component } from 'vue'

const files = import.meta.glob('../components/content/*.vue', { eager: true, import: 'default' }) as Record<string, Component>

// What each block in the Markdown is drawn with: ::tip by Tip.vue, and a plain link, listing or table by ours
// (ProseA, ProsePre, ProseTable). They load with the page, not one at a time as it needs them.
export const blocks: Record<string, Component> = Object.fromEntries(
  Object.entries(files).map(([path, component]) => {
    const name = kebabCase(path.split('/').pop()!.replace('.vue', ''))
    return [name === 'fold-out' ? 'details' : name.replace(/^prose-/, ''), component]
  }),
)
