import type { RouterConfig } from 'nuxt/schema'

// The same page for another machine keeps the reader's place, as ac6502.org does. A heading lands below the menu.
export default {
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 88 }
    const page = (path: string) => path.split('/').slice(2).join('/')
    if (isMachine(to.path.split('/')[1]) && isMachine(from.path.split('/')[1]) && page(to.path) === page(from.path)) return false
    return { top: 0 }
  },
} satisfies RouterConfig
