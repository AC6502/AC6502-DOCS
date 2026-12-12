import type { RouterConfig } from 'nuxt/schema'

// The same page for another machine keeps the reader's place, as ac6502.org does. A heading lands below the menu.
export default {
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 88 }
    // "/" is a machine's Welcome page too.
    const page = (path: string) => (path === '/' || isMachine(path.split('/')[1]) ? path.split('/').slice(2).join('/') : null)
    if (page(to.path) !== null && page(to.path) === page(from.path)) return false
    return { top: 0 }
  },
} satisfies RouterConfig
