import { execFileSync } from 'node:child_process'
import { addTemplate, defineNuxtModule } from '@nuxt/kit'

// The day each page last changed, from git: { '/basic/loops': '2026-12-12' }. A page not yet committed has none, and a
// shallow clone knows only its newest commit, so the workflow that publishes the site needs the whole history.
export default defineNuxtModule({
  meta: { name: 'updated' },
  setup(_options, nuxt) {
    const log = execFileSync('git', ['log', '--format=@%cs', '--name-only', '--relative', '--', 'content'], { cwd: nuxt.options.rootDir, encoding: 'utf8' })
    const days: Record<string, string> = {}
    let day = ''
    for (const line of log.split('\n')) {
      if (line.startsWith('@')) day = line.slice(1)
      else if (line) days[`/${line.replace(/^content\//, '').replace(/(^|\/)index\.md$|\.md$/, '')}`] ??= day
    }
    addTemplate({ filename: 'updated.mjs', write: true, getContents: () => `export default ${JSON.stringify(days)}` })
  },
})
