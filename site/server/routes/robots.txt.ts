export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain')
  return 'User-agent: *\nAllow: /\n\nSitemap: https://docs.ac6502.org/sitemap.xml\n'
})
