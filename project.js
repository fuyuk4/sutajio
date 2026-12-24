export const uid = () => crypto.randomUUID()
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const MAX_ARCHIVE = 512 * 1024 * 1024
const MAX_BEATS = 8192
export const MAX_TRACKS = 32

export function trackFor(kind, name) {
  return {
    id: uid(), kind, name, instrument: kind === 'midi' ? 'bank:grand-piano-v4-v4' : 'keys', gain: 0.82, pan: 0,
    mute: false, solo: false, clips: [], effects: [], automation: [],
  }
}

export function newProject() {
  return { version: 1, name: 'Untitled song', bpm: 120, tracks: [] }
}

function db() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('mocha-studio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('sessions')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function readSession() {
  const database = await db()
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction('sessions').objectStore('sessions').get('current')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } finally {
    database.close()
  }
}

export async function saveSession(project, media) {
  const database = await db()
  try {
    await new Promise((resolve, reject) => {
      const tx = database.transaction('sessions', 'readwrite')
      tx.objectStore('sessions').put({ project, media }, 'current')
      tx.oncomplete = resolve
      tx.onabort = () => reject(tx.error ?? new Error('Save interrupted'))
    })
  } finally {
    database.close()
  }
}

export function mediaIds(project) {
  return new Set(project.tracks.flatMap(track => track.clips.flatMap(clip => clip.media ? [clip.media] : [])))
}

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  for (let i = 0; i < 8; i++) byte = (byte >>> 1) ^ ((byte & 1) ? 0xedb88320 : 0)
  return byte
})

function crc32(bytes) {
  let crc = 0xffffffff
  for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255]
  return (crc ^ 0xffffffff) >>> 0
}

function header(length) {
  const bytes = new Uint8Array(length)
  const view = new DataView(bytes.buffer)
  return { bytes, u16: (at, value) => view.setUint16(at, value, true), u32: (at, value) => view.setUint32(at, value, true) }
}

export async function packProject(project, media, ids = mediaIds(project)) {
  const entries = [['project.json', encoder.encode(JSON.stringify(project))]]
  let size = entries[0][1].length
  for (const id of ids) {
    const blob = media.get(id)
    if (!blob) throw new Error('A project audio file is missing')
    size += blob.size
    if (size > MAX_ARCHIVE) throw new Error('This project exceeds the 512 MB ZIP limit')
    entries.push([`audio/${id}`, new Uint8Array(await blob.arrayBuffer())])
  }
  if (entries.length > 4096) throw new Error('Too many files in this project')
  const local = [], central = []
  let offset = 0, directorySize = 0
  for (const [path, bytes] of entries) {
    const name = encoder.encode(path)
    const crc = crc32(bytes)
    const l = header(30), c = header(46)
    l.u32(0, 0x04034b50)
    l.u16(4, 20)
    l.u32(14, crc)
    l.u32(18, bytes.length)
    l.u32(22, bytes.length)
    l.u16(26, name.length)
    c.u32(0, 0x02014b50)
    c.u16(4, 20)
    c.u16(6, 20)
    c.u32(16, crc)
    c.u32(20, bytes.length)
    c.u32(24, bytes.length)
    c.u16(28, name.length)
    c.u32(42, offset)
    local.push(l.bytes, name, bytes)
    central.push(c.bytes, name)
    offset += 30 + name.length + bytes.length
    directorySize += 46 + name.length
  }
  const e = header(22)
  e.u32(0, 0x06054b50)
  e.u16(8, entries.length)
  e.u16(10, entries.length)
  e.u32(12, directorySize)
  e.u32(16, offset)
  return new Blob([...local, ...central, e.bytes], { type: 'application/zip' })
}

async function inflate(bytes, size) {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  const output = new Uint8Array(size)
  let offset = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      if (offset + value.length > size) throw new Error('Invalid ZIP entry size')
      output.set(value, offset)
      offset += value.length
    }
    if (offset !== size) throw new Error('Truncated ZIP entry')
    return output
  } finally {
    await reader.cancel()
  }
}

export async function readZip(file) {
  if (file.size > MAX_ARCHIVE + 1024 * 1024) throw new Error('This ZIP exceeds the 512 MB limit')
  const bytes = new Uint8Array(await file.arrayBuffer())
  const view = new DataView(bytes.buffer)
  const u16 = at => view.getUint16(at, true)
  const u32 = at => view.getUint32(at, true)
  let end = bytes.length - 22
  while (end >= Math.max(0, bytes.length - 65557)) {
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break
    end--
  }
  if (end < Math.max(0, bytes.length - 65557) || u16(end + 4) || u16(end + 6)) throw new Error('Invalid or unsupported ZIP')
  const count = u16(end + 10)
  let at = u32(end + 16), total = 0
  if (count > 4096 || at + u32(end + 12) !== end) throw new Error('Invalid ZIP directory')
  const files = new Map()
  for (let i = 0; i < count; i++) {
    if (at + 46 > end || u32(at) !== 0x02014b50) throw new Error('Invalid ZIP directory entry')
    const method = u16(at + 10), crc = u32(at + 16), packed = u32(at + 20), size = u32(at + 24)
    const nameSize = u16(at + 28), extra = u16(at + 30), comment = u16(at + 32), location = u32(at + 42)
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameSize))
    if ((u16(at + 8) & 1) || ![0, 8].includes(method)) throw new Error('Unsupported ZIP compression or encryption')
    if (location + 30 > at || u32(location) !== 0x04034b50) throw new Error('Invalid ZIP entry')
    const start = location + 30 + u16(location + 26) + u16(location + 28)
    total += size
    if (start + packed > at || total > MAX_ARCHIVE || files.has(name)) throw new Error('Invalid or oversized ZIP')
    const body = bytes.subarray(start, start + packed)
    const data = method === 8 ? await inflate(body, size) : body
    if (data.length !== size || crc32(data) !== crc) throw new Error('Damaged ZIP entry')
    files.set(name, data)
    at += 46 + nameSize + extra + comment
  }
  if (at !== end) throw new Error('Invalid ZIP directory size')
  return files
}

function validNumber(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

export function validateProject(project) {
  const id = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(value)
  const name = value => typeof value === 'string' && value.length <= 512
  if (project?.version !== 1 || !name(project.name) || !validNumber(project.bpm, 40, 260)
      || !Array.isArray(project.tracks) || project.tracks.length > MAX_TRACKS) throw new Error('Unsupported project format')
  const ids = new Set()
  for (const track of project.tracks) {
    if (!track || !id(track.id) || ids.has(track.id) || !name(track.name) || !['audio', 'midi'].includes(track.kind)
        || !name(track.instrument) || !validNumber(track.gain, 0, 2) || !validNumber(track.pan, -1, 1)
        || !Array.isArray(track.clips) || track.clips.length > 2048
        || !Array.isArray(track.effects) || track.effects.length > 64
        || !Array.isArray(track.automation) || track.automation.length > 4096) throw new Error('Invalid project track')
    ids.add(track.id)
    for (const clip of track.clips) {
      if (!clip || !id(clip.id) || ids.has(clip.id) || !name(clip.name) || !validNumber(clip.beat, 0, MAX_BEATS)
          || !validNumber(clip.length, 0.001, MAX_BEATS)) throw new Error('Invalid project clip')
      ids.add(clip.id)
      if (track.kind === 'audio') {
        if (!id(clip.media) || !validNumber(clip.offset ?? 0, 0, 36000)) throw new Error('Invalid project audio reference')
      } else {
        if (!Array.isArray(clip.notes) || clip.notes.length > 25000) throw new Error('Invalid MIDI clip')
        for (const note of clip.notes) {
          if (!note || !Number.isInteger(note.pitch) || !validNumber(note.pitch, 0, 127)
              || !validNumber(note.beat, 0, MAX_BEATS) || !validNumber(note.length, 0.001, MAX_BEATS)
              || !validNumber(note.velocity, 0, 1)) throw new Error('Invalid MIDI note')
        }
      }
    }
    for (const effect of track.effects) {
      if (!effect || !name(effect.type) || !effect.params || typeof effect.params !== 'object'
          || Object.values(effect.params).some(value => !validNumber(value, -30000, 30000))) throw new Error('Invalid effect')
    }
    for (const point of track.automation) {
      if (!point || !['gain', 'pan'].includes(point.parameter) || !validNumber(point.beat, 0, MAX_BEATS)
          || !validNumber(point.value, point.parameter === 'pan' ? -1 : 0, point.parameter === 'pan' ? 1 : 2)) throw new Error('Invalid automation')
    }
  }
  return project
}

export function unpackProject(files) {
  const manifest = files.get('project.json')
  if (!manifest || manifest.length > 16 * 1024 * 1024) throw new Error('Invalid project manifest')
  const project = validateProject(JSON.parse(decoder.decode(manifest)))
  const media = new Map()
  for (const id of mediaIds(project)) {
    const bytes = files.get(`audio/${id}`)
    if (!bytes) throw new Error('The ZIP is missing a referenced audio file')
    media.set(id, new Blob([bytes]))
  }
  return { project, media }
}

export function parseMidi(buffer) {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  const tag = at => decoder.decode(bytes.subarray(at, at + 4))
  if (bytes.length < 14 || tag(0) !== 'MThd' || view.getUint32(4) < 6) throw new Error('Invalid MIDI header')
  const division = view.getUint16(12), format = view.getUint16(8), count = view.getUint16(10)
  if (!division || (division & 0x8000) || format > 1 || count > 256) throw new Error('Use a type 0 or 1 MIDI file with beat timing')
  let offset = 8 + view.getUint32(4), firstTempo
  const tracks = []
  for (let i = 0; i < count; i++) {
    if (offset + 8 > bytes.length || tag(offset) !== 'MTrk') throw new Error('Invalid MIDI track')
    const end = offset + 8 + view.getUint32(offset + 4)
    offset += 8
    if (end > bytes.length) throw new Error('Truncated MIDI track')
    const read = () => {
      if (offset >= end) throw new Error('Truncated MIDI event')
      return bytes[offset++]
    }
    const variable = () => {
      let n = 0
      for (let j = 0; j < 4; j++) {
        const value = read()
        n = n * 128 + (value & 127)
        if (!(value & 128)) return n
      }
      throw new Error('Invalid MIDI timing')
    }
    let tick = 0, running, name = ''
    const groups = new Map()
    const open = new Map()
    const close = (channel, pitch, at) => {
      const queue = open.get(channel * 128 + pitch)
      if (!queue?.length) return
      const start = queue.shift()
      const length = Math.max(0.001, (at - start.tick) / division)
      if (!groups.has(channel)) groups.set(channel, [])
      groups.get(channel).push({ pitch, beat: start.tick / division, length, velocity: start.velocity / 127 })
    }
    while (offset < end) {
      tick += variable()
      if (tick / division > MAX_BEATS) throw new Error('MIDI exceeds the project length limit')
      let status = read()
      if (status < 128) {
        if (running === undefined) throw new Error('Invalid MIDI running status')
        offset--
        status = running
      }
      if (status === 255) {
        const kind = read(), length = variable()
        if (offset + length > end) throw new Error('Invalid MIDI metadata')
        if (kind === 3) name = decoder.decode(bytes.subarray(offset, offset + Math.min(length, 80)))
        if (kind === 81 && length === 3) {
          const micros = bytes[offset] * 65536 + bytes[offset + 1] * 256 + bytes[offset + 2]
          if (micros && (!firstTempo || tick < firstTempo.tick)) firstTempo = { tick, bpm: 60000000 / micros }
        }
        offset += length
        running = undefined
      } else if (status === 240 || status === 247) {
        const length = variable()
        offset += length
        if (offset > end) throw new Error('Invalid MIDI system event')
        running = undefined
      } else {
        if (status >= 240) throw new Error('Unsupported MIDI event')
        running = status
        const type = status >> 4, channel = status & 15
        const pitch = read(), velocity = type === 12 || type === 13 ? 0 : read()
        if (pitch > 127 || velocity > 127) throw new Error('Invalid MIDI data')
        if (type === 9 && velocity) {
          const key = channel * 128 + pitch
          if (!open.has(key)) open.set(key, [])
          open.get(key).push({ tick, velocity })
        } else if (type === 8 || type === 9) close(channel, pitch, tick)
      }
    }
    for (const [key, queue] of open) while (queue.length) close(key >> 7, key & 127, tick)
    for (const [channel, notes] of groups) {
      if (notes.length > 25000) throw new Error('A MIDI track has too many notes')
      tracks.push({ name, channel, notes, length: Math.max(1, ...notes.map(note => note.beat + note.length)) })
    }
  }
  if (!tracks.length) throw new Error('No playable MIDI notes found')
  return { tracks, bpm: firstTempo && Math.round(Math.min(260, Math.max(40, firstTempo.bpm))) }
}

export function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
