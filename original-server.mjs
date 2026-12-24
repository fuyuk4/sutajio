import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const mime = {
  '.js':'text/javascript', '.html':'text/html', '.css':'text/css',
  '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2',
  '.wav':'audio/wav', '.m4a':'audio/mp4', '.json':'application/json',
  '.zip':'application/zip', '.wasm':'application/wasm',
}
const policy = [
  "default-src 'self'", "connect-src 'self' blob: data:", "img-src 'self' blob: data:",
  "worker-src 'self' blob:", "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'", "media-src 'self' blob: data:", "object-src 'none'",
  "base-uri 'none'", "form-action 'none'", "frame-src 'none'", "frame-ancestors 'none'",
].join('; ')
const port = Number(process.env.MOCHA_PORT || 4174)
createServer(async (req,res) => {
  try {
    const path = new URL(req.url,'http://localhost').pathname
    const local = path === '/' ? '/index.html' : path
    const type = mime[extname(local)]
    if (!type || !/^\/[A-Za-z0-9_@./-]+$/.test(local) || local.includes('..') ||
        !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
    const shared = local === '/project.js' || local === '/engine/runtime.js' || local.startsWith('/engine/banks/')
    const file = new URL((shared ? '.' : './original') + local, import.meta.url)
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type':type, 'Cache-Control':'no-cache',
      'Content-Security-Policy':policy, 'X-Content-Type-Options':'nosniff',
    }).end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port,'127.0.0.1',()=>console.log('sutajio at http://127.0.0.1:'+port))
