import { encodeWav } from './web-app/scripts/D-8g4gUT.js'
import {readZip,packProject,download} from '/project.js'
import { registerStudio } from './web-app/scripts/CAXGL3Ko.js'
import {currentProject, initializeLibrary, openProject, restoreVersion, saveVersion, readVersion} from './library.js'
import {installLibrary} from './library-ui.js'
import {installTempo} from './tempo.js'
import {offerTour, startTour} from './tour.js'
registerStudio()
// Register the editor without the website router, account startup or analytics.
const app = angular.module('bandlab.web')
app._runBlocks.length = 0
app._configBlocks.length = 0
installTempo(app)
app.value('$state', {params:{},current:{name:'studio'},is:()=>false,includes:()=>false,href:()=>'',go:()=>{}})
// Tools supported by the local engine. No online plan or account is used.
const offlineTools = [
  '32-track-studio', 'group-tracks', 'comping', 'auto-slice', 'normalize', 'vocal-trim',
  'membership-effects', 'fx-blend', 'extended-fx-chain', 'autopitch',
  'membership-instruments', 'manual-pitch-correction', 'video-creation-duration-extend',
  'mastering-presets-and-intensity', 'mastering-eq', 'mastering-ref-matching',
]
app.value('Me', { ftue:{usedStudio:true}, id:'local', name:'Local', username:'offline', offlineTools, isAuthenticated:false, isAnonymous:()=>true })
app.value('Identity', {})
app.value('Page', {})
app.value('AppNotifications', {
  escapeContent: text => String(text),
  addNotification({title, content, classList}) {
    const text = title || content
    if (typeof text === 'string') message(text, classList === 'alert')
  },
  removeNotification() {},
})
app.value('$analytics', {eventTrack(){},pageTrack(){}})
app.value('$stateParams', {})
app.value('$transitions', {onBefore:()=>()=>{},onEnter:()=>()=>{},onStart:()=>()=>{},onSuccess:()=>()=>{}})
app.value('authService', {})
app.value('appActions', {})
app.run(['EditorRevision', 'EditorModel', 'Song', function (revision, model, Song) {
  revision.current = model.createRevision({song:new Song({bandId:null,canEdit:true,isForkable:false,name:'New Project',author:{type:'User'}})})
}])
const nativeFetch = window.fetch.bind(window)
// Studio uses both Angular $http and fetch to read the same catalog.
const catalog = await (await nativeFetch('/instruments.json')).json()
function service(path) {
  if (path === '/api/v4.3/soundbanks') return catalog
  if (path.startsWith('/api/v4.3/soundbanks/')) return catalog.soundbanks.find(b => b.slug === path.split('/').pop())
  if (path.endsWith('/filters') || path.endsWith('/suggestions')) return []
  if (/\/(packs|songs|bandlab-picks|promo)$/.test(path)) return {data:[], availableFilters:[], paging:{}}
  if (path.includes('studio-settings')) return {}
}
window.fetch = async (input, options) => {
  const url = new URL(input.url || input, location.href)
  if (url.hostname === 'strapi.bandlab.com') return Response.json({data:[]})
  if (url.origin !== location.origin && !['data:', 'blob:'].includes(url.protocol)) throw Error('Unavailable offline: ' + url.hostname)
  if (url.pathname.startsWith('/api/')) {
    const result = service(url.pathname)
    if (result === undefined) throw Error('Missing local service: ' + url.pathname)
    return Response.json(result)
  }
  return nativeFetch(input, options)
}
app.config(['$provide', function ($provide) {
  $provide.decorator('$httpBackend', ['$delegate', function (backend) {
    return function(method, url, data, done, ...args) {
      const uri = new URL(url, location.href)
      if (uri.origin !== location.origin || uri.pathname.startsWith('/api/')) {
        const result = service(uri.pathname)
        queueMicrotask(() => done(result === undefined ? 404 : 200, result, 'Content-Type: application/json', 'Local'))
      } else backend(method, url, data, done, ...args)
    }
  }])
}])
// Keep Studio's revision and MIDI score objects intact. Only media is stored separately.
const format = 'studio-offline-1'
const picker = document.getElementById('open-file')
let hideMessage
function message(text, error = false) {
  const notice = error && document.querySelector('dialog.studio-library[open] .lib-notice')
  if (notice) {
    notice.textContent = text
    notice.classList.add('error')
    notice.hidden = false
  }
  const status = document.getElementById('status')
  status.textContent = text
  status.hidden = false
  status.classList.toggle('warning', error)
  clearTimeout(hideMessage)
  hideMessage = setTimeout(() => { status.hidden = true }, error ? 8000 : 2900)
}
const serialize = object => JSON.stringify(object, (key, value) =>
  key === 'buffer' || key.startsWith('$') || key === 'file' || value instanceof Blob ? undefined : value)
const idsFor = revision => new Set(revision.tracks.flatMap(track => [
  ...track.regions.flatMap(region => [region.sampleId, ...(region.takeList || region.takes || []).map(take => take.sampleId)]),
  ...(track.patterns || []).map(pattern => pattern.sampleId),
  ...(track.samplerKit?.sampleIds || []), track.sampleId,
]).filter(Boolean))
const cache = new WeakMap()
async function snapshot() {
  const revision = JSON.parse(serialize(editor.current))
  const media = new Map(), scores = {}
  const ids = idsFor(revision)
  const midi = get('EditorMidiSamples')
  const samples = new Map(editor.current.samples.map(s => [s.id, s]))
  revision.samples = []
  for (const id of ids) {
    const sample = samples.get(id)
    const score = midi.get(id)
    if (score || session?.project?.scores?.[id]) {
      scores[id] = JSON.parse(serialize(score || session.project.scores[id]))
    } else {
      let blob = sample?.buffer && cache.get(sample.buffer)
      if (!blob && sample?.buffer) {
        blob = new Blob([await encodeWav(sample.buffer)], {type:'audio/wav'})
        cache.set(sample.buffer, blob)
      }
      if (!blob) blob = (await db.getFile(id))?.blob
      if (!(blob instanceof Blob)) throw Error('Missing audio for ' + id)
      media.set(id, blob)
    }
    revision.samples.push({...JSON.parse(serialize(sample || {})), id, isMidi:Object.hasOwn(scores,id)})
  }
  return {project:{format, revision, scores}, media}
}
function validate({project,media}) {
  if (project?.format !== format) throw Error('Choose a ZIP saved by sutajio.')
  const r = project.revision
  if (!Array.isArray(r?.tracks) || !Array.isArray(r.samples) || !r.song?.name ||
      !(r.metronome?.bpm > 0 && r.metronome.bpm <= 500)) throw Error('Invalid project revision')
  if (!r.metronome.signature || !Array.isArray(r.trackGroups) || !Array.isArray(r.auxChannels) ||
      typeof r.song.name !== 'string' || !project.scores) throw Error('Incomplete project revision')
  const effects = get('Katnip').effectsJson.effects
  for (const track of r.tracks) {
    if (!Array.isArray(track.regions) || !Array.isArray(track.effects)) throw Error('Invalid track')
    if (!track.id || !track.automation || !Array.isArray(track.auxSends) ||
        track.regions.some(region => !region.id || !Number.isFinite(region.startPosition) ||
          !Number.isFinite(region.endPosition))) throw Error('Incomplete track or region')
    if (track.effects.some(fx => !effects[fx.slug]?.visible))
      throw Error('Project requires an unavailable effect.')
    // Editable synths store their parameter values on a bank object.
    const bank = track.soundbank
    const slug = typeof bank === 'string' ? bank : bank?.slug
    if (bank && !catalog.soundbanks.some(b=>b.slug === slug))
      throw Error('Project requires an unavailable instrument.')
  }
  for (const id of idsFor(r)) {
    if (!/^[a-zA-Z0-9_-]+$/.test(id) || !r.samples.some(s=>s.id===id) ||
        !(media.has(id) || Array.isArray(project.scores[id]?.notes))) throw Error('Invalid or missing sample')
  }
}
let timer, saving = Promise.resolve(), switching = false, lastSnapshot, session
const nextProjectKey = 'sutajio.nextProject'
const isRecording = () => get('EditorState').isRecording
const notifySaved = text => {
  local.saveStatus = text
  root.$applyAsync()
}
async function exportZip({project,media}) {
  download(await packProject(project,media,media.keys()),project.revision.song.name+'.zip')
}

function persist(zip = false, label = '') {
  if (!root.studioReady) return Promise.resolve(false)
  if (switching || isRecording()) {
    if (zip || label) message('Stop recording before saving.',true)
    return Promise.resolve(false)
  }
  clearTimeout(timer)
  saving = saving.then(async () => {
    const session = await snapshot()
    validate(session)
    const fingerprint = JSON.stringify(session.project)
    if (zip) await exportZip(session)
    if (zip || label || fingerprint !== lastSnapshot) {
      await saveVersion(session, label || (zip ? 'Saved ZIP' : ''))
      lastSnapshot = fingerprint
    }
    notifySaved(currentProject() ? 'Saved locally' : 'Offline')
    if (zip) message('Project ZIP saved')
    return true
  }).catch(error => {
    notifySaved('Save failed')
    message('Save failed. ' + error.message,true)
    return false
  })
  return saving
}

async function switchProject(change) {
  if (switching) return
  if (isRecording() || document.querySelector('.screen-record-bar-stop-button')) throw Error('Stop recording before switching projects.')
  const starting = !root.studioReady
  const flushed = starting || persist()
  switching = true
  try {
    if (!await flushed) throw Error('Could not save your current project. It remains open.')
    const id = await change()
    if (starting) {
      await startEditor(id)
      switching = false
    } else {
      // The audio engine needs a fresh page to switch songs. Pass the explicit
      // choice to that reload only, then return to the picker on future visits.
      sessionStorage.setItem(nextProjectKey, JSON.stringify(id))
      location.reload()
    }
  } catch (error) {
    switching = false
    throw error
  }
}
async function selectProject(id, revisionId) {
  await switchProject(async () => {
    if (revisionId) {
      validate(await readVersion(revisionId))
      await restoreVersion(id,revisionId)
    }
    return id
  })
}
picker.onchange = async () => {
  const file = picker.files[0]
  if (!file) return
  picker.value = ''
  try {
    const files = await readZip(file)
    const project = JSON.parse(new TextDecoder().decode(files.get('project.json')))
    const media = new Map()
    for (const [path,data] of files) if (path.startsWith('audio/')) media.set(path.slice(6),new Blob([data],{type:'audio/wav'}))
    validate({project,media})
    await switchProject(async () => {
      const imported = await saveVersion({project,media},'Imported ZIP',{create:true,activate:false})
      return imported.projectId
    })
  } catch (error) { message('Open failed. ' + error.message,true) }
}
const local = {
  saveStatus: 'Offline',
  tour() {
    if (isRecording() || document.querySelector('.screen-record-bar-stop-button')) {
      return message('Stop recording before starting the tour.')
    }
    // Let the Help dropdown finish closing before measuring the toolbar.
    requestAnimationFrame(startTour)
  },
  newProject: () => selectProject(null).catch(error => message(error.message,true)),
  open: () => picker.click(),
  importMedia: () => document.querySelector('.mix-editor-track-placeholder').click(),
  save: () => persist(true),
  async stems() {
    try {
      const tracks = editor.current.tracks
      if (!tracks.length) return message('Add a track first.')
      const stems = new Map()
      for (const [index, track] of tracks.entries()) {
        message('Rendering track ' + (index+1) + ' of ' + tracks.length)
        const {blob} = await get('EditorMixdown').renderTrackToWav(track, {
          $injector: injector, revision: editor.current,
        })
        const safe = track.name.replace(/[^a-zA-Z0-9 _-]/g, '_')
        stems.set((index+1)+'-'+safe+'.wav',blob)
      }
      const file = await packProject({format:'stems',name:editor.current.song.name},stems,stems.keys())
      download(file,editor.current.song.name+' stems.zip')
      message('Stems exported')
    } catch (error) { message('Stem export failed. ' + (error.message || error.msg || error),true) }
  },
  async exportMix() {
    try {
      message('Rendering WAV…')
      const {blob} = await get('EditorMixdown').renderRevisionToWav(editor.current, {$injector:injector})
      download(blob,editor.current.song.name+'.wav')
      message('WAV exported')
    } catch (error) { message('Export failed. ' + (error.message || error.msg || error),true) }
  },
}
app.value('LocalProject',local)

const injector = angular.bootstrap(document, ['bandlab.web'])
const get = name => injector.get(name)
const editor = get('EditorRevision')
const db = get('EditorDB')
const root = get('$rootScope')
get('EditorReset').resetBeforeInitialization()
// In the full site the router binds this set before the editor opens.
get('EditorState').availableFeaturesSet = new Set(offlineTools)
await Promise.all([get('Soundbank').init(),get('EffectsPreset').getPresets()])
root.offline = local
db.getSnapshot = async () => null
db.addSnapshot = async () => {
  if (root.studioReady && !switching) {
    notifySaved('Saving…')
    clearTimeout(timer)
    timer = setTimeout(() => persist(), 900)
  }
}
// Do not link mixEditor or start its autosave loop until a project is chosen.
async function startEditor(id) {
  if (id) {
    session = await openProject(id,validate)
    lastSnapshot = JSON.stringify(session.project)
    const {revision, scores} = session.project
    editor.current = new (get('Revision'))({...revision, song:new (get('Song'))(revision.song),creator:get('Me')})
    const readOriginal = db.getFile
    db.getFile = async key => {
      if (session.media.has(key)) return {sampleId:key,blob:session.media.get(key)}
      if (Object.hasOwn(scores,key)) return {sampleId:key,blob:scores[key]}
      return readOriginal(key)
    }
  }
  get('EditorCycle').init(editor.current.metronome)
  root.$apply(() => { root.studioReady = true })
  if (session) notifySaved('Saved locally')
  else lastSnapshot = JSON.stringify((await snapshot()).project)
  document.querySelector('dialog.lib-start')?.close()
  offerTour()
  let previous = serialize([editor.current, Array.from(get('EditorMidiSamples').values())])
  setInterval(() => {
    if (switching || isRecording() || !get('EditorPlayer').current.mixHandler) return
    const current = serialize([editor.current, Array.from(get('EditorMidiSamples').values())])
    if (previous !== current) db.addSnapshot()
    previous = current
  },1800)
}

const pending = sessionStorage.getItem(nextProjectKey)
sessionStorage.removeItem(nextProjectKey)
const showProjects = await installLibrary({get,local,validate,persist,selectProject,exportZip,message,isRecording})
try {
  await initializeLibrary(validate)
  if (pending === null) showProjects()
  else await startEditor(JSON.parse(pending))
} catch (error) {
  showProjects()
  message('Open failed. ' + error.message,true)
}
