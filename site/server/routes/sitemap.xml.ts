import { addressFor } from '../../app/utils/address'
import contents from '../../data/contents.json'
import machines from '../../data/machines.json'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml')
  const addresses = contents
    .flatMap((section) => section.pages as { path: string; machines?: boolean }[])
    .flatMap((page) => (page.machines ? machines.order : ['']).map((id) => addressFor(page, id)))
  const urls = ['/', ...addresses].map((path) => `  <url><loc>https://docs.ac6502.org${path}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
