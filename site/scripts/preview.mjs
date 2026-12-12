// npm run preview: the built site at http://localhost:3000, answered the way GitHub Pages answers it. /basic is basic.html
// before it is the folder basic/, so a page comes before the one at its address with a slash, which only sends the reader on.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const port = Number(process.env.PORT ?? 3000)
const out = fileURLToPath(new URL('../.output/public', import.meta.url))
const types = {
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.js': 'text/javascript', '.json': 'application/json',
  '.pdf': 'application/pdf', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml',
}
const isFile = (path) => existsSync(path) && statSync(path).isFile()

if (!existsSync(join(out, 'index.html'))) throw new Error('There is no built site yet: run npm run build first')

createServer((request, response) => {
  let path
  try {
    path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname))
  } catch {
    response.writeHead(400).end()
    return
  }
  const asked = join(out, path)
  const found = (path.endsWith('/') ? [join(asked, 'index.html')] : [asked, `${asked}.html`, join(asked, 'index.html')]).find(isFile)
  const file = found ?? join(out, '404.html')
  response.writeHead(found ? 200 : 404, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
  createReadStream(file).pipe(response)
}).listen(port, 'localhost', () => console.log(`The site is at http://localhost:${port}`))
