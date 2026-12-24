// Project metadata stays small enough to list without loading a song's audio.
import { readSession } from '/project.js'

const database = new Promise((resolve, reject) => {
  const open = indexedDB.open('studio-offline-library', 1)
  open.onupgradeneeded = () => {
    const db = open.result
    for (const store of ['state','projects','payloads','audio','presets']) db.createObjectStore(store)
    db.createObjectStore('history').createIndex('project', 'projectId')
  }
  open.onsuccess = () => resolve(open.result)
  open.onerror = () => reject(open.error)
})

const request = req => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
})

async function transaction(names, mode, action) {
  const tx = (await database).transaction(names, mode)
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error || Error('Storage operation interrupted.'))
  })
  const stores = Object.fromEntries(names.map(n => [n, tx.objectStore(n)]))
  try {
    const result = await action(stores)
    await done
    return result
  } catch (error) {
    try { tx.abort() } catch {}
    await done.catch(() => {})
    throw error
  }
}

const all = ['state','projects','history','payloads','audio']
const write = action => transaction(all, 'readwrite', action)
const get = (store, key) => transaction([store], 'readonly', s => request(s[store].get(key)))
export const listProjects = () => transaction(['projects'], 'readonly', async s =>
  (await request(s.projects.getAll())).sort((a,b) => b.updated - a.updated))
export const listHistory = id => transaction(['history'], 'readonly', async s =>
  (await request(s.history.index('project').getAll(id))).sort((a,b) => b.number - a.number))

// Audio is immutable. Reuse it across edits, named versions and restores.
const hashes = new WeakMap()
async function audioKey(blob) {
  if (!hashes.has(blob)) {
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
    hashes.set(blob, Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join(''))
  }
  return hashes.get(blob)
}

export async function readVersion(id) {
  return transaction(['payloads','history','audio'], 'readonly', async s => {
    const item = await request(s.history.get(id))
    if (!item) throw Error('This revision no longer exists.')
    const project = await request(s.payloads.get(id))
    const media = new Map()
    await Promise.all(item.audio.map(async ([sample, key]) => {
      const blob = await request(s.audio.get([item.projectId, key]))
      if (!blob) throw Error('Missing audio for ' + sample)
      hashes.set(blob, key)
      media.set(sample, blob)
    }))
    return {project, media}
  })
}

function record(stores, item, project) {
  const r = project.revision
  const meta = {...item, name:r.song.name, bpm:r.metronome.bpm, tracks:r.tracks.length, updated:Date.now()}
  stores.payloads.put(project, item.id)
  stores.history.put(meta, item.id)
  const {audio, ...summary} = meta
  stores.projects.put(summary, item.projectId)
  return summary
}

let active
export const currentProject = () => active

export async function saveVersion({project, media}, label = '', {create=false, activate=true, migrate=false} = {}) {
  const previous = create ? null : active
  const projectId = previous?.projectId || crypto.randomUUID()
  const audio = []
  for (const [id, blob] of media) audio.push([id, await audioKey(blob)])
  const result = await write(async s => {
    if (migrate && await request(s.state.get('initialized'))) return null
    const head = await request(s.projects.get(projectId))
    if (previous && head?.token !== previous.token) throw Error('This project changed in another tab. Save a ZIP before reloading.')
    const now = Date.now()
    const coalesce = head && !label && !head.label && now - head.created < 300000
    const item = {
      projectId, token:crypto.randomUUID(), label, audio,
      id:coalesce ? head.id : crypto.randomUUID(),
      number:coalesce ? head.number : (head?.number || 0) + 1,
      created:coalesce ? head.created : now,
    }
    for (const [sample, key] of audio) {
      if (await request(s.audio.getKey([projectId,key])) === undefined)
        s.audio.put(media.get(sample), [projectId,key])
    }
    const old = coalesce && await request(s.history.get(head.id))
    const summary = record(s, item, project)
    if (old && old.audio.some(([,key]) => !audio.some(a => a[1] === key))) {
      const rows = await request(s.history.index('project').getAll(projectId))
      const used = new Set(rows.flatMap(row => row.audio.map(a => a[1])))
      for (const [,key] of old.audio) if (!used.has(key)) s.audio.delete([projectId,key])
    }
    s.state.put(true,'initialized')
    return summary
  })
  if (activate && result) active = result
  return result
}

export async function initializeLibrary(validate) {
  if (!await get('state','initialized')) {
    const legacy = await readSession()
    if (legacy?.project) {
      validate(legacy)
      await saveVersion(legacy,'Imported browser session',{create:true,migrate:true,activate:false})
    } else await write(s => s.state.put(true,'initialized'))
  }
}

// An open project belongs to this editor instance, never to the whole browser.
export async function openProject(id, validate) {
  const head = await get('projects',id)
  if (!head) throw Error('Project not found.')
  const session = await readVersion(head.id)
  validate(session)
  active = head
  return session
}

export async function restoreVersion(id, revisionId) {
  await write(async s => {
    const head = await request(s.projects.get(id))
    if (!head) throw Error('Project not found.')
    const old = await request(s.history.get(revisionId))
    if (!old || old.projectId !== id) throw Error('Revision not found.')
    const project = await request(s.payloads.get(old.id))
    record(s, {
      projectId:id, id:crypto.randomUUID(), token:crypto.randomUUID(), number:head.number+1,
      created:Date.now(), label:'Restored from v' + old.number, audio:old.audio,
    }, project)
  })
}

export async function deleteProject(id) {
  await write(async s => {
    if (active?.projectId===id)
      throw Error('Open another project before deleting this one.')
    const rows = await request(s.history.index('project').getAll(id))
    for (const item of rows) {
      s.history.delete(item.id)
      s.payloads.delete(item.id)
      for (const [,key] of item.audio) s.audio.delete([id,key])
    }
    s.projects.delete(id)
  })
}

export const listPresets = () => transaction(['presets'],'readonly', async s =>
  (await request(s.presets.getAll())).sort((a,b) => b.updated - a.updated))
export function savePresets(items) {
  return transaction(['presets'],'readwrite', s => {
    for (const preset of items) s.presets.put(preset,preset.id)
  })
}
export function deletePresets(ids) {
  return transaction(['presets'],'readwrite', s => {
    for (const id of ids) s.presets.delete(id)
  })
}

export async function listKits() {
  return await get('state','kits') || []
}
export async function updateKits(kit, media) {
  return write(async s => {
    const rows = (await request(s.state.get('kits')) || []).filter(row=>row.kit.id!==kit.id)
    if(media) rows.unshift({kit,media})
    s.state.put(rows,'kits')
    return rows
  })
}
