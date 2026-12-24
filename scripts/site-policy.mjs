// Shared by the local HTTP server and the static HTML served by GitHub Pages.
export const sitePolicy = [
  "default-src 'self'", "connect-src 'self' blob: data:", "img-src 'self' blob: data:",
  "worker-src 'self' blob:", "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'", "media-src 'self' blob: data:", "object-src 'none'",
  "base-uri 'none'", "form-action 'none'", "frame-src 'none'",
].join('; ')
