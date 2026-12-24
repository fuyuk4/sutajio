import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitePolicy } from './site-policy.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, '_site')

// Mirror the public paths in original-server.mjs. The legacy editor and the
// repository root aren't part of the hosted site.
async function siteFiles() {
  const files = new Map()
  async function collect(dir, prefix) {
    for (const entry of await readdir(dir, {withFileTypes:true})) {
      if (entry.name.startsWith('.')) continue
      const source = join(dir,entry.name)
      const path = prefix + entry.name
      if (entry.isDirectory()) await collect(source, path+'/')
      else if (entry.isFile()) files.set(path,source)
    }
  }
  await collect(join(root,'original'), '')
  await collect(join(root,'engine/banks'), 'engine/banks/')
  files.set('engine/runtime.js',join(root,'engine/runtime.js'))
  files.set('project.js',join(root,'project.js'))
  return files
}

// Only change absolute URLs for published assets. Keep module-relative paths,
// API routes handled inside the browser and the audio engine's virtual paths.
export function assetMapper(paths, base) {
  const directories = new Set(), files = new Set()
  for (const path of paths) {
    if (path.includes('/')) directories.add(path.split('/')[0])
    else files.add(path)
  }
  if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base)) throw Error('Expected a site path with a trailing slash')
  return text => text.replace(/(["'`(\s])\/([\w.-]+)(?=\/|["'`?#)])/g, (match, before, name, offset) => {
    const entries = text[offset + match.length] === '/' ? directories : files
    return entries.has(name) ? before + base + name : match
  })
}

export async function buildPages() {
  const base = new URL(process.env.PAGES_URL || 'https://fuyuk4.github.io/sutajio/').pathname.replace(/\/?$/, '/')
  const sources = await siteFiles()
  const rebase = assetMapper(sources.keys(),base)
  const textTypes = new Set(['.js','.html','.css','.json','.svg'])
  const directories = new Set()
  await rm(output, { recursive: true, force: true })
  for (const [path,source] of sources) {
    const target = join(output,path)
    const folder = dirname(target)
    if (!directories.has(folder)) {
      await mkdir(folder,{recursive:true})
      directories.add(folder)
    }
    if (textTypes.has(extname(path))) {
      let content = rebase(await readFile(source,'utf8'))
      if (path === 'index.html') {
        content = content.replace('<meta charset="utf-8">', match =>
          match + '\n<meta http-equiv="Content-Security-Policy" content="' + sitePolicy + '">')
      }
      await writeFile(target,content)
    } else {
      await copyFile(source,target)
    }
  }
  console.log('Built ' + sources.size + ' files for ' + base)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildPages()
