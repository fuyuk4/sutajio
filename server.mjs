import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const files = {
  '/': ['index.html', 'text/html'],
  '/sutajio.svg': ['original/sutajio.svg', 'image/svg+xml'],
  '/fonts/InterVariable.woff2': ['original/fonts/InterVariable.woff2', 'font/woff2'],
  '/studio.css': ['studio.css', 'text/css'],
  '/studio.js': ['studio.js', 'text/javascript'],
  '/audio.js': ['audio.js', 'text/javascript'],
  '/project.js': ['project.js', 'text/javascript'],
  '/engine/catalog.js': ['engine/catalog.js', 'text/javascript'],
  '/engine/processor.js': ['engine/processor.js', 'text/javascript'],
  '/engine/runtime.js': ['engine/runtime.js', 'text/javascript'],
  '/engine/audio.wasm': ['engine/audio.wasm', 'application/wasm'],
  '/engine/banks.json': ['engine/banks.json', 'application/json'],
  '/engine/studio.js': ['engine/studio.js', 'text/javascript'],
}
const port = Number(process.env.MOCHA_PORT ?? 4173)
createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname
  const file = /^\/engine\/banks\/[a-zA-Z0-9_-]+\.zip$/.test(path)
    ? [path.slice(1), 'application/zip'] : files[path]
  if (!file || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end()
    return
  }
  try {
    const data = await readFile(new URL(file[0], import.meta.url))
    response.writeHead(200, {
      'Content-Type': file[1].startsWith('text/') ? `${file[1]}; charset=utf-8` : file[1],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; object-src 'none'; base-uri 'none'",
    }).end(request.method === 'HEAD' ? undefined : data)
  } catch {
    response.writeHead(500).end()
  }
}).listen(port, '127.0.0.1', () => console.log(`sutajio legacy — http://127.0.0.1:${port}`))
