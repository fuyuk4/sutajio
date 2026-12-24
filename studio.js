import {
  banks, createRecorder, elapsedBeats, gridSizes, gridSpacing, isBank, playBank, prepareBank,
  quantizeClip, secondsAtBeat, setTempo, snapBeat, snapRegion, releaseUnusedBanks,
} from './engine/studio.js'
import {
  download, MAX_TRACKS, mediaIds, newProject, packProject, parseMidi,
  readSession, readZip, saveSession, trackFor, uid, unpackProject, validateProject,
} from './project.js'
import { effects, instruments, newEffect, noteSound, prepareEffects, presets, projectEnd, renderMix, schedule } from './audio.js'
import { studioPresets } from './engine/catalog.js'

const $ = id => document.getElementById(id)
const grid = $('grid'), timeline = $('timeline'), inspector = $('inspector')
const colors = ['#89b4fa', '#cba6f7', '#a6e3a1', '#f9e2af', '#f38ba8', '#94e2d5']
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
let snapping = true, bars = false, monitorMuted = false
const snap = value => Math.max(0, snapping ? snapBeat(value, $('grid-size').value) : value)
const main = document.querySelector('main')
const collapsed = new Set()
const paths = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  keys: 'M2 5h20v14H2zM7 5v14M12 5v14M17 5v14M6 6v7h2V6M11 6v7h2V6M16 6v7h2V6',
  mic: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6',
  undo: 'M9 5 4 10l5 5M4 10h10q6 0 6 6v2',
  redo: 'M15 5l5 5-5 5M20 10H10q-6 0-6 6v2',
  click: 'M4 21 10 3h4l6 18zM9 16h6M12 16 20 4',
  loop: 'M4 10V8q0-3 3-3h11l-3-3M18 5l-3 3M20 14v2q0 3-3 3H6l3-3M6 19l3 3',
  speaker: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  lyrics: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  auto: 'M2 17h4v4H2zM18 3h4v4h-4zM6 18 18 6',
  magnet: 'M4 4v9a8 8 0 0 0 16 0V4h-5v9a3 3 0 0 1-6 0V4zM4 8h5M15 8h5',
  minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
  up: 'M6 15l6-6 6 6', save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  export: 'M12 16V3M7 8l5-5 5 5M4 13v7h16v-7',
  import: 'M3 5h7l2 3h9v12H3zM12 10v7m-3-3 3 3 3-3',
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', paths[name])
  svg.append(path)
  return svg
}
for (const node of document.querySelectorAll('[data-icon]')) node.replaceWith(icon(node.dataset.icon))
function foldEditor(folded) {
  main.classList.toggle('folded', folded)
  $('fold').setAttribute('aria-expanded', String(!folded))
}
function monitorGain() {
  return monitorMuted ? 0 : Number($('monitor').value)
}
const copy = value => structuredClone(value)
const pitchName = p => `${['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][p % 12]}${Math.floor(p / 12) - 1}`

let project = newProject(), media = new Map(), buffers = new Map(), context
let trackId, clipId, noteIndex = -1, tab = 'effects', octave = 48, noteLength = 0.5
let beat = 0, pixels = 44, looping = false, metronome = false, transport, starting = false
let clockFrame, recording, requestingMic = false, busy = false, ready = false
let midiTake
let past = [], future = [], saveVersion = 0, saveQueue = Promise.resolve()

const chosenTrack = () => project.tracks.find(track => track.id === trackId)
const chosenClip = () => chosenTrack()?.clips.find(clip => clip.id === clipId)
const playingKeys = new Map()
const pianoKeys = 'awsedftgyhujkolp;'

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attributes)) {
    if (key === 'class') node.className = value
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else if (value !== undefined && value !== false) node.setAttribute(key, value === true ? '' : value)
  }
  node.append(...children)
  return node
}

function button(text, action, attributes) {
  return element('button', { type: 'button', onclick: action, ...attributes }, text)
}

function numeric(label, value, min, max, step, change) {
  return element('input', {
    type: 'number', 'aria-label': label, value, min, max, step,
    onchange: event => {
      const input = event.currentTarget
      if (!Number.isFinite(input.valueAsNumber)) {
        input.value = value
        return
      }
      change(clamp(input.valueAsNumber, min, max))
    },
  })
}

function select(label, values, active, change) {
  const node = element('select', { 'aria-label': label, onchange: event => change(event.target.value) },
    ...Object.entries(values).map(([key, name]) => element('option', { value: key }, name)))
  node.value = active
  return node
}

let toastTimer
function notify(text) {
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { $('message').textContent = '' }, 6500)
  $('message').textContent = text
}

async function operation(action, message) {
  if (busy || !ready) return
  busy = true
  if (message) notify(message)
  try {
    await action()
  } catch (error) {
    notify(error.message || 'The operation failed')
  } finally {
    busy = false
  }
}

function autosave() {
  const version = ++saveVersion
  const manifest = copy(project)
  const activeMedia = new Map([...mediaIds(manifest)].map(id => [id, media.get(id)]))
  $('save-state').textContent = 'Saving…'
  saveQueue = saveQueue.catch(() => {}).then(async () => {
    if (version !== saveVersion) return
    try {
      await saveSession(manifest, activeMedia)
      if (version === saveVersion) $('save-state').textContent = 'Saved locally'
    } catch {
      if (version === saveVersion) $('save-state').textContent = 'Autosave failed'
    }
  })
}

function commit(change) {
  const restart = transport && !recording && !midiTake
  if (restart) stopPlayback(true)
  past.push(copy(project))
  if (past.length > 45) past.shift()
  future = []
  change()
  autosave()
  render()
  if (restart) void startPlayback()
}

function restoreHistory(source, target) {
  if (!source.length || recording || midiTake) return
  stopPlayback(false)
  target.push(copy(project))
  project = source.pop()
  autosave()
  render()
}

function pick(track, clip, nextTab) {
  trackId = track?.id
  clipId = clip?.id
  noteIndex = -1
  fitNotes(clip)
  if (nextTab) { tab = nextTab; foldEditor(false) }
  render()
}

function fitNotes(clip) {
  if (clip?.notes?.length) octave = clamp(Math.max(...clip.notes.map(note => note.pitch)) - 21, 0, 103)
}

function selectTab(value) {
  if (value !== tab) inspector.scrollTop = inspector.scrollLeft = 0
  foldEditor(false)
  tab = value
  renderInspector()
}

// Adapted from Studio's soundTime (D-8g4gUT.js) and timeToBeats (CAXGL3Ko.js).
function studioTime(seconds) {
  const pad = value => String(value).padStart(2, '0')
  const tenths = Math.round(seconds * 10)
  return pad(Math.floor(tenths / 600)) + ':' + pad(Math.floor(tenths / 10) % 60) + '.' + tenths % 10
}

function timeDisplay() {
  const bar = Math.floor(beat / 4) + 1
  const pulse = Math.floor(beat % 4) + 1
  $('time').value = bars
    ? String(bar).padStart(3, '0') + ' bar ' + pulse + ' beat'
    : studioTime(secondsAtBeat(beat))
  grid.style.setProperty('--playhead', `${beat * pixels}px`)
}

function seek(at) {
  if (recording || midiTake) return
  const restart = Boolean(transport)
  stopPlayback(false)
  beat = snap(clamp(at, 0, 8192))
  timeDisplay()
  if (restart) void startPlayback()
}

function audioContext() {
  context ??= new AudioContext()
  return context
}

async function decode(blob) {
  return audioContext().decodeAudioData(await blob.arrayBuffer())
}

function disconnectPlayback() {
  if (transport) {
    transport.cancel()
    transport.output.disconnect()
  }
  transport = undefined
}

function stopPlayback(keep, update = true) {
  if (transport && keep) beat = Math.min(currentBeat(), transport.end)
  disconnectPlayback()
  cancelAnimationFrame(clockFrame)
  if (update) {
    timeDisplay()
    $('rewind').classList.remove('playing')
    $('play').setAttribute('aria-label', 'Play')
    $('play').setAttribute('aria-pressed', 'false')
  }
}

function animate() {
  if (!transport) return
  beat = currentBeat()
  if (beat >= transport.end && midiTake) {
    finishMidiTake()
    return
  }
  if (beat >= transport.end && !recording) {
    beat = transport.end
    if (looping) {
      stopPlayback(false)
      beat = 0
      void startPlayback()
      return
    }
    if (context.currentTime >= transport.finish) {
      stopPlayback(false)
      return
    }
  }
  timeDisplay()
  clockFrame = requestAnimationFrame(animate)
}

async function ensureBuffers() {
  const source = media, cache = buffers
  for (const id of mediaIds(project)) {
    if (cache.has(id)) continue
    const blob = source.get(id)
    if (blob) cache.set(id, await decode(blob))
  }
}

async function startPlayback(forRecording = false) {
  if (starting || transport) return
  starting = true
  try {
    const ctx = audioContext()
    await ctx.resume()
    await ensureBuffers()
    await prepareEffects(ctx, project)
    const regularEnd = Math.max(4, Math.ceil(projectEnd(project) / 4) * 4)
    if (beat >= regularEnd && !forRecording) beat = 0
    const end = forRecording ? Math.min(8192, Math.max(regularEnd, beat + project.bpm * 10)) : regularEnd
    if (end <= beat) throw new Error('The playhead is past the project limit')
    const output = ctx.createGain()
    const start = ctx.currentTime + 0.035
    const tail = looping || forRecording ? 0.1 : 2
    const cancel = schedule(ctx, output, project, buffers, beat, end, start, {
      click: metronome, tail, onError: error => { stopPlayback(true); notify(error.message) },
    })
    output.gain.value = monitorGain()
    output.connect(ctx.destination)
    transport = { output, cancel, from: beat, end, start, finish: start + (end - beat) * 60 / project.bpm + tail, bpm: project.bpm }
    $('rewind').classList.add('playing')
    $('play').setAttribute('aria-label', 'Stop playback')
    $('play').setAttribute('aria-pressed', 'true')
    clockFrame = requestAnimationFrame(animate)
  } catch (error) {
    notify(error.message)
  } finally {
    starting = false
  }
}

function togglePlay() {
  if (recording) finishRecording()
  else if (midiTake) finishMidiTake()
  else if (transport) stopPlayback(true)
  else void startPlayback()
}

function addTrack(kind) {
  if (project.tracks.length >= MAX_TRACKS) return notify('Track limit reached')
  const count = project.tracks.filter(track => track.kind === kind).length
  const track = trackFor(kind, `${kind === 'audio' ? 'Audio' : 'Instrument'} ${count + 1}`)
  commit(() => {
    project.tracks.push(track)
    trackId = track.id
    clipId = undefined
    tab = 'effects'
  })
  revealTrack()
  return track
}

function deleteTrack(track) {
  commit(() => {
    project.tracks = project.tracks.filter(item => item !== track)
    if (trackId === track.id) {
      trackId = project.tracks[0]?.id
      clipId = undefined
    }
  })
}

function addMidiClip(track, at) {
  const clip = { id: uid(), name: 'MIDI clip', beat: Math.min(8188, snap(at)), length: 4, notes: [] }
  commit(() => {
    track.clips.push(clip)
    trackId = track.id
    clipId = clip.id
    noteIndex = -1
    tab = 'notes'
  })
}

function clipChange(action) {
  const track = chosenTrack(), clip = chosenClip()
  if (!clip) return
  if (action === 'delete') commit(() => {
    track.clips = track.clips.filter(item => item !== clip)
    clipId = undefined
  })
  if (action === 'duplicate') {
    const duplicate = { ...copy(clip), id: uid(), beat: clip.beat + clip.length }
    commit(() => {
      track.clips.push(duplicate)
      clipId = duplicate.id
    })
  }
  if (action === 'split') {
    if (beat <= clip.beat + 0.001 || beat >= clip.beat + clip.length - 0.001) return notify('Place the playhead inside the clip to split it')
    const split = beat - clip.beat
    const right = { ...copy(clip), id: uid(), beat, length: clip.length - split }
    commit(() => {
      clip.length = split
      if (track.kind === 'midi') {
        right.notes = clip.notes.filter(note => note.beat + note.length > split).map(note =>
          ({ ...note, beat: Math.max(0, note.beat - split), length: note.beat < split ? note.beat + note.length - split : note.length }))
        clip.notes = clip.notes.filter(note => note.beat < split).map(note => ({ ...note, length: Math.min(note.length, split - note.beat) }))
      } else right.offset = (clip.offset ?? 0) + split * 60 / project.bpm
      track.clips.push(right)
      clipId = right.id
    })
  }
}

// BandLab EditorWaveform (CAXGL3Ko.js), peak bins (D-8g4gUT.js)
// and MIDI time conversion (DSsUTr0G.js). Scope bundle-local names here.
const regionRenderer = (() => {
  const Af = 15360
  const le = (items, key) => items.reduce((a,b) => !a || b[key] < a[key] ? b : a, undefined)
  const x = (items, key) => items.reduce((a,b) => !a || b[key] > a[key] ? b : a, undefined)
  const pw = value => value != null
  function x8(e,t,n=1){let r=e.sampleRate/t,i=Math.floor(e.duration*t),a=new Float32Array(Math.ceil(i/n));for(let t=0;t<e.numberOfChannels;t++){let o=e.getChannelData(t);for(let e=0;e<i;e++){let t=0,i=Math.floor(e*r),s=Math.floor(i+r);for(let e=i;e<s;e+=8){let n=Math.abs(o[e]);n>t&&(t=n)}let c=Math.floor(e/n);t>a[c]&&(a[c]=t)}}return a}
  function ar(e,t,n=Af){return 60/t*e/n}function nn(e,t,n=Af){return Math.round(e/60*t*n)}
  function I0(){let e=2560,t=new WeakMap,n=new WeakMap,r=window.getComputedStyle(document.body),i=parseInt(r.getPropertyValue(`--mix-editor-waveform-height`)),a=parseInt(r.getPropertyValue(`--mix-editor-take-waveform-height`)),o=parseInt(r.getPropertyValue(`--mix-editor-waveform-collapsed-height`)),s=parseInt(r.getPropertyValue(`--audio-editor-waveform-height`)),c=[new Path2D(`M0 2.4C0 1.075 1.099 0 2.455 0h22.09C25.902 0 27 1.075 27 2.4v19.2c0 1.325-1.099 2.4-2.454 2.4H2.454C1.099 24 0 22.925 0 21.6V2.4Zm24.546 0H2.454v19.2h22.09V2.4Z`),new Path2D(`M4.91 14.4V12h2.454v2.4H4.909ZM4.91 19.2v-2.4h2.454v2.4H4.909ZM9.818 14.4V12h2.455v2.4H9.818ZM9.818 19.2v-2.4h2.455v2.4H9.818ZM14.727 14.4V12h2.455v2.4h-2.455ZM14.727 19.2v-2.4h2.455v2.4h-2.455ZM19.636 14.4V12h2.455v2.4h-2.455ZM19.636 19.2v-2.4h2.455v2.4h-2.455ZM12.273 6h9.818v2.4h-9.818V6Z`),new Path2D(`M9.818 7.2c0 1.325-1.099 2.4-2.454 2.4-1.356 0-2.455-1.075-2.455-2.4s1.099-2.4 2.455-2.4c1.355 0 2.454 1.075 2.454 2.4Z`)];return{clearCache:()=>{t=new WeakMap,n=new WeakMap},drawRegion:m,drawScorePreview:function(e,t,n,r,i){let a=l(),o=n/a;m(e,{start:0,end:e.canvas.width/a,loopLength:pw(i)?i*o:e.canvas.width/a,hasLoop:!1,sampleOffset:0,height:e.canvas.height,color:r,scalePx:o,showSampleStartIndicator:!1},{type:`score`,notes:t.notes,bpm:t.bpm,sampleOffset:0})},getWaveformHeightDpr:function(e=null,t=!1){return e===`take`?a*l():e===`audio`?s*l():t?o*l():i*l()}};function l(){return Math.max(1,Math.round(window.devicePixelRatio))}function u(e,t,r,i,a,o){let s=l(),c=[r,i,a,o,s].join(),u=n.get(e);if(u?.events===t&&u.key===c)return u;let d=le(t,`midiNote`),f=x(t,`midiNote`),p=nn(r,a),m=2*s,h=4*s,g=new Path2D,_=0,v=d?d.midiNote-1:0,y=f?f.midiNote+1:0;for(;S()<0;)h=Math.max(h-.1,1),m-=.1;let b=S();function S(){return(o-(y-v)*(m+h))/2}for(let e of t){if(e.time<p)continue;let{midiNote:t}=e,n=ar(e.duration,a),s=r+ar(e.time-p,a);isNaN(s+n)||(_=Math.max(_,s+n));let c=Math.round(s*i),l=2*Math.round(Math.max(n*i,4)/2);Number.isInteger(t)&&g.rect(c,2*Math.round((o-2-b-(t-v)*(m+h))/2),l,2*Math.round(h/2))}let C={events:t,key:c,path:g,width:Math.max(1,Math.ceil(_*i))};return n.set(e,C),C}function d(n){let r=t.get(n);if(r)return r;let i=x8(n,e,4),a=[i];for(;i.length>1;){let e=i;i=new Float32Array(Math.ceil(e.length/2));for(let t=0;t<i.length;t++)i[t]=Math.max(e[2*t],e[2*t+1]??0);a.push(i)}return r={levels:a,binSize:n.sampleRate/e,edgeSamples:new Float32Array(Math.ceil(4*n.sampleRate/e)),edges:new Map},t.set(n,r),r}function f(e,t,n){let r=n&-4,i=e.edges.get(r);if(!i){e.edges.size>=16384&&e.edges.clear(),i=new Float32Array(4);let{binSize:n,edgeSamples:a}=e,o=Math.floor(r*n);for(let e=0;e<t.numberOfChannels;e++){t.copyFromChannel(a,e,o);for(let e=0;e<4;e++){let t=Math.floor((r+e)*n),s=Math.floor(t+n);for(let n=t;n<s;n+=8){let t=Math.abs(a[n-o]);t>i[e]&&(i[e]=t)}}}e.edges.set(r,i)}return i}function p(e,t,n,r){let i=0;if(n&3&&n<r){let a=f(e,t,n);for(;n&3&&n<r;)i=Math.max(i,a[n++&3])}if(r&3&&n<r){let a=f(e,t,r-1);for(;r&3&&n<r;)i=Math.max(i,a[--r&3])}n>>=2,r>>=2;for(let t=0;n<r;t++){let a=e.levels[t];n&1&&(i=Math.max(i,a[n++])),r&1&&(i=Math.max(i,a[--r])),n>>=1,r>>=1}return i}function m(t,r,i){let a=l(),{height:o}=r,s;(r.trackCollapsed||r.end<=r.start)&&n.delete(t),g(t,r,i.type===`audio`,(n,c)=>{if(i.type===`audio`){let{sample:s}=i,l=Math.abs(s.playbackRate||1),u=Math.floor(s.buffer.duration*e),f=Math.floor(u/(e/(r.scalePx/l)));if(!f)return;let m=d(s.buffer),h=u/f,g=Math.floor(s.buffer.duration*(r.scalePx*a)/l),_=Math.round(o/2);s.playbackRate<0&&(t.translate(g,0),t.scale(-1,1),[n,c]=[g-c,g-n]);let v=Math.max(0,Math.floor(n/a)),y=Math.min(f,Math.ceil(c/a)),b=new Path2D,x=new Path2D;b.moveTo(v*a,_-1),x.moveTo(v*a,_);for(let e=v;e<=y;e++){let t=Math.floor(e*h),n=Math.min(u,Math.max(t+1,Math.floor((e+1)*h))),r=e<f?p(m,s.buffer,t,n):0,i=Math.round(r*(s.gain??1)*o/2);b.lineTo(e*a,_-1-i),x.lineTo(e*a,_+i)}b.lineTo(y*a,_-1),x.lineTo(y*a,_),t.fill(b),t.fill(x)}else if(i.type===`score`){let{path:e,width:n}=s??=u(t,i.notes,i.sampleOffset,r.scalePx*a,i.bpm,o);t.beginPath(),t.rect(0,0,n,o),t.clip(),t.fill(e)}else h(t,i.index,r.loopLength*a,o)})}function h(e,t,n,r){let i=l(),a=14*i,o=16*i,s=5*i,u=String.fromCharCode(97+t).toUpperCase();if(e.font=`500 ${a}px Inter, sans-serif`,n<64*i)n>=24*i&&(e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(u,n/2,r/2));else{e.translate(n/2-o,r/2-14*i),e.save(),e.scale(i,i);for(let t of c)e.fill(t,`evenodd`);e.restore(),e.translate(s,-7*i),e.fillText(u,32*i,30*i)}}function g(e,t,n,r){let{hasLoop:i,height:a,color:o,showSampleStartIndicator:s,trackType:c,trackCollapsed:u}=t,{start:d,end:f,loopLength:p,sampleOffset:m}=t,h=l();d*=h,f*=h,p*=h,m*=h,m=c===`drum-machine`?0:m;let g=f-d,v=[],y=0;if(e.canvas.width===Math.max(0,Math.trunc(g))?(e.setTransform(1,0,0,1,0,0),e.clearRect(0,0,e.canvas.width,e.canvas.height)):e.canvas.width=Math.max(0,g),g<=0||p<=0)return;e.fillStyle=o,n&&!u&&e.fillRect(0,Math.round(a/2)-1,e.canvas.width,1);function b(t,n,i){return!u&&i<e.canvas.width&&i+n-t>0&&(e.save(),e.beginPath(),e.rect(i,0,n-t,a),e.clip(),e.translate(i-t,0),r(t,Math.min(n,t-i+e.canvas.width)),e.restore()),i+n-t}let x=b(Math.floor(d%p+m),Math.floor(m+p),0);for(i&&(v.push(_(x,a)),y=x);x<g;)x=b(m,m+p,x),i&&v.push(_(x,a));if(s&&m<0){let t=-m,n=3*h;e.strokeStyle=o,e.setLineDash([n,n]);for(let n=-d;n<g;n+=p)e.stroke(_(n+t,a));e.setLineDash([])}i&&(e.fillStyle=`rgba(0, 0, 0, .2)`,e.fillRect(d>=p?0:y,0,g,a),e.strokeStyle=`rgba(255, 255, 255, 1)`,v.pop(),v.forEach(t=>e.stroke(t)))}function _(e,t){let n=new Path2D;return n.rect(e+.5,0,.5,t),n}}
  return I0()
})()

function waveform(canvas, clip, color, folded) {
  const buffer = buffers.get(clip.media)
  if (!clip.notes && !buffer) return
  const height = canvas.height = regionRenderer.getWaveformHeightDpr(null, folded)
  const dpr = Math.max(1, Math.round(devicePixelRatio))
  const width = Math.max(1, Math.min(clip.length * pixels, 8192 / dpr))
  const scalePx = width / clip.length * project.bpm / 60
  const source = clip.notes ? {
    type: 'score', bpm: project.bpm, sampleOffset: 0,
    notes: clip.notes.map(note => ({
      midiNote: note.pitch, time: Math.round(note.beat * 15360),
      duration: Math.round(note.length * 15360),
    })),
  } : { type: 'audio', sample: { buffer, playbackRate: 1 } }
  regionRenderer.drawRegion(canvas.getContext('2d'), {
    start: 0, end: width, loopLength: width, hasLoop: false,
    sampleOffset: (clip.offset ?? 0) * scalePx, height, color, scalePx,
    trackCollapsed: folded,
  }, source)
}

function dragClip(event, track, clip) {
  if (event.button !== 0) return
  event.stopPropagation()
  const node = event.currentTarget, start = event.clientX, initial = clip.beat
  const scroll = timeline.scrollLeft
  const edge = event.target.dataset.edge
  const end = initial + clip.length
  const minStart = clip.notes ? 0 : Math.max(0, initial - (clip.offset ?? 0) * project.bpm / 60)
  const maxEnd = clip.notes ? 8192 : Math.min(8192, initial +
    (buffers.get(clip.media)?.duration - (clip.offset ?? 0)) * project.bpm / 60)
  let position = initial, length = clip.length, moved = false
  const move = e => {
    const delta = e.clientX - start + timeline.scrollLeft - scroll
    if (Math.abs(delta) > 3) moved = true
    if (moved) {
      const raw = (edge === 'right' ? end : initial) + delta / pixels
      const next = snapping ? snapRegion(track, clip, raw, beat, pixels, $('grid-size').value) : raw
      if (edge === 'left') {
        position = clamp(next, minStart, end - 0.001)
        length = end - position
      } else if (edge === 'right') {
        length = clamp(next - initial, 0.001, Number.isFinite(maxEnd) ? maxEnd - initial : clip.length)
      } else position = clamp(next, 0, 8192 - clip.length)
      node.style.setProperty('--width', length * pixels + 'px')
    }
    node.style.setProperty('--left', `${position * pixels}px`)
  }
  const finish = e => {
    node.removeEventListener('pointermove', move)
    node.removeEventListener('pointerup', finish)
    node.removeEventListener('pointercancel', finish)
    if (e.type === 'pointercancel') return renderTimeline()
    trackId = track.id
    clipId = clip.id
    noteIndex = -1
    fitNotes(clip)
    if (moved && (position !== initial || length !== clip.length)) commit(() => {
      if (edge === 'left') {
        const trim = position - initial
        if (clip.notes) {
          clip.notes = clip.notes.flatMap(note => {
            const start = note.beat - trim
            const duration = note.length + Math.min(0, start)
            return duration < 0.001 ? [] : [{ ...note, beat: Math.max(0, start), length: duration }]
          })
        } else clip.offset = Math.max(0, (clip.offset ?? 0) + trim * 60 / project.bpm)
      }
      clip.beat = position
      clip.length = length
    })
    else {
      grid.querySelectorAll('.selected').forEach(item => item.classList.remove('selected'))
      node.classList.add('selected')
      node.closest('.track').classList.add('selected')
      renderInspector()
    }
  }
  node.setPointerCapture(event.pointerId)
  node.addEventListener('pointermove', move)
  node.addEventListener('pointerup', finish)
  node.addEventListener('pointercancel', finish)
}

function trackRow(track, index) {
  const color = colors[index % colors.length]
  const rename = element('input', {
    'aria-label': 'Track name', value: track.name, maxlength: 80, onclick: event => event.stopPropagation(),
    onchange: event => commit(() => { track.name = event.target.value.trim() || track.name }),
  })
  const volume = element('input', {
    type: 'range', 'aria-label': 'Volume', value: track.gain, min: 0, max: 2, step: 0.01,
    onclick: event => event.stopPropagation(), onchange: event => commit(() => { track.gain = Number(event.target.value) }),
  })
  const volumePosition = () => {
    volume.style.setProperty('--volume', Number(volume.value) * 50 + '%')
    volume.title = Number(volume.value) ? (20 * Math.log10(volume.value)).toFixed(1) + ' dB' : 'Muted'
  }
  volume.oninput = volumePosition
  volumePosition()
  const pan = element('input', {
    type: 'range', 'aria-label': 'Pan', title: 'Pan ' + Math.round(track.pan * 100), value: track.pan, min: -1, max: 1, step: 0.01,
    onclick: event => event.stopPropagation(), onchange: event => commit(() => { track.pan = Number(event.target.value) }),
  })
  const knob = element('label', { class: 'pan-knob' }, pan)
  const rotate = () => knob.style.setProperty('--rotation', Number(pan.value) * 145 + 'deg')
  pan.oninput = rotate
  rotate()
  const action = (label, title, fn, attrs = {}) => button(label, event => {
    event.stopPropagation()
    fn()
  }, { title, 'aria-label': title, ...attrs })
  const toggle = (label, key, title) => action(label, title, () => commit(() => { track[key] = !track[key] }),
    { 'aria-pressed': String(track[key]) })
  const folded = collapsed.has(track.id)
  const head = element('div', { class: 'track-head', onclick: () => pick(track) },
    action(icon(track.kind === 'midi' ? 'keys' : 'mic'), 'Track editor', () => pick(track, track.clips[0], 'notes'), { class: 'track-icon' }),
    element('div', { class: 'track-title' }, element('span', {}, String(index + 1).padStart(2, '0')), rename,
      action('•••', 'Track options', () => {
        const options = element('div', { class: 'popup track-options' },
          button('Rename track', () => { rename.focus(); rename.select() }),
          button('Delete track', () => {
            if (!track.clips.length || confirm('Remove this track and its clips?')) deleteTrack(track)
          }))
        document.querySelector('.track-options')?.remove()
        head.append(options)
      }), toggle('M', 'mute', 'Mute'), toggle('S', 'solo', 'Solo'),
      action(icon('up'), folded ? 'Expand track' : 'Collapse track', () => {
        if (folded) collapsed.delete(track.id)
        else collapsed.add(track.id)
        renderTimeline()
      }, { class: 'collapse' })),
    element('div', { class: 'preset-row' },
      action('Fx  ' + (effects[track.effects[0]?.type]?.label ?? 'None'), 'Effects', () => pick(track, track.id === trackId ? chosenClip() : undefined, 'effects')),
      action(icon('auto'), 'Track automation', () => pick(track, undefined, 'automation')),
      action('●', 'Record this track', () => {
        pick(track, undefined, track.kind === 'midi' ? 'notes' : undefined)
        if (track.kind === 'midi') void toggleMidiTake(track)
        else void recordAudio()
      }, { class: 'arm', 'aria-pressed': String(recording?.trackId === track.id || midiTake?.track === track.id) })),
    element('div', { class: 'mix-controls' }, volume, knob))
  const lane = element('div', {
    class: 'lane',
    onclick: event => {
      if (event.target !== event.currentTarget) return
      const at = (event.clientX - event.currentTarget.getBoundingClientRect().left) / pixels
      seek(at)
      if (trackId !== track.id || clipId) {
        trackId = track.id
        clipId = undefined
        noteIndex = -1
        grid.querySelectorAll('.selected').forEach(item => item.classList.remove('selected'))
        event.currentTarget.closest('.track').classList.add('selected')
        renderInspector()
      }
    },
    ondblclick: event => {
      if (event.target === event.currentTarget && track.kind === 'midi') addMidiClip(track, (event.clientX - event.currentTarget.getBoundingClientRect().left) / pixels)
    },
  })
  for (const clip of track.clips) {
    const edge = side => element('span', {
      class: 'mix-editor-region-handler mix-editor-region-' + side + '-handler',
      'data-edge': side, title: 'Trim ' + side + ' edge',
    })
    const canvas = element('canvas', { class: 'mix-editor-region-waveform', width: 256, height: 38, 'aria-hidden': 'true' })
    const box = element('button', {
      type: 'button', class: `clip mix-editor-region${clipId === clip.id ? ' selected' : ''}`, title: `${clip.name} · Bar ${(clip.beat / 4 + 1).toFixed(2)}`,
      onpointerdown: event => dragClip(event, track, clip),
      onclick: event => { if (event.detail === 0) pick(track, clip, track.kind === 'midi' ? 'notes' : undefined) },
      ondblclick: event => { event.stopPropagation(); pick(track, clip, 'notes') },
    }, element('span', { class: 'clip-name' }, clip.name), canvas, edge('left'), edge('right'))
    box.style.setProperty('--left', `${clip.beat * pixels}px`)
    box.style.setProperty('--width', `${clip.length * pixels}px`)
    waveform(canvas, clip, color, folded)
    lane.append(box)
  }
  const row = element('div', { class: `track${folded ? ' collapsed' : ''}${trackId === track.id ? ' selected' : ''}` }, head, lane)
  row.style.setProperty('--track-color', color)
  return row
}

// BandLab EditorGrid from CAXGL3Ko.js, bar mode with local 4/4 timing.
let refreshLabels = () => {}
timeline.addEventListener('scroll', () => refreshLabels(), { passive: true })
function mountRuler(ruler, length) {
  const J = { SONG_DURATION_MAX: length * 60 / project.bpm }
  const ps = metronome => 60 / metronome.bpm
  const bS = metronome => ps(metronome) * metronome.signature.notesCount
  const state = {
    scalePx: pixels * project.bpm / 60, scale: pixels, isTimeRuler: false,
    snapSetting: { value: 0 }, isTripletGrid: $('grid-size').value.endsWith('T'),
  }
  const revision = { current: { metronome: { bpm: project.bpm, signature: { notesCount: 4, noteValue: 4 } } } }
  const X_=function(e,t,n){let r=new WeakMap,i=new Map;return{snapValues:[`To2Bar`,`To1Bar`,`To2nd`,`To2ndT`,`To4th`,`To4thT`,`To8th`,`To8thT`,`To16th`,`To16thT`,`To32nd`,`To32ndT`],updateGridLabel:function({element:e,state:i,leftBounds:a,viewportWidth:o}){let{bpm:s,signature:c}=t.current.metronome,l=`${n.isTimeRuler}:${i.scale}:${i.scalePx}:${s}:${c.notesCount}:${c.noteValue}:${J.SONG_DURATION_MAX}`;if(r.get(e)?.key!==l){let{array:t,interval:a}=d(i);r.set(e,{key:l,array:t,interval:a,html:null})}let u=r.get(e),{array:p,interval:m}=u,h=a-100,g=a+o+100,_=Math.max(0,Math.floor(h/m)-1),v=Math.min(p.length-1,Math.ceil(g/m)+1),y=``;for(let e=_;e<=v;e++){let t=e*m;t<h||t>g||(y+=`<span style="left: ${Math.round(t)}px">${p[e]}</span>`)}u.html!==y&&(e.innerHTML=y,u.html=y)},updateRulerGrid:function({pattern:e,state:t=n}){var r,i,a,u;r=o(t),i=s(t);return t.snapSetting.value===0&&((a=i)>=16&&(a/=2),(u=a)>=16&&(u/=2)),l(e,r,i,a,u,void 0,t.isTripletGrid)}};function o(e){return bS(t.current.metronome)*e.scalePx}function s(e){return ps(t.current.metronome)*e.scalePx}function c(e,t){return e*t.scalePx}function l(e,t,n,r,i,a,o){for(var s,c,l;t<=25;)t*=2;for(;n<=4;)n*=2;for(c=t;c<50;)c+=t;!o&&c>t&&(t/=2),n&&c>t?(e.classList.add(`is-ignore-second`),n=0):e.classList.remove(`is-ignore-second`),e.setAttribute(`width`,c),e.replaceChildren();let d=new Set;for(s=t,u(e,d,0,0,a),l=1;t*l<c;l++)u(e,d,t*l,30,a);if(n>=8)for(s=n,l=1;n*l<c;l++)u(e,d,n*l,30,a,r>=16?`second`:``);if(r>=16)for(s=r,l=1;r*l<c;l++)u(e,d,r*l,30,a);if(i>=32)for(s=i,l=1;i*l<c;l++)u(e,d,i*l,30,a);return s}function u(e,t,n,r,i=3240,a){if(!t.has(n)){t.add(n);var o=document.createElementNS(`http://www.w3.org/2000/svg`,`rect`);a&&o.classList.add(a),o.setAttribute(`width`,.5),o.setAttribute(`height`,i),o.setAttribute(`fill`,`var(--graduation-fill)`),o.setAttribute(`x`,n),o.setAttribute(`y`,r),e.appendChild(o)}}function d(e){for(var n=t.current.metronome,r=1,i=s(e),a=o(e),c=i>50,l=1,u=[],d,f,p,m;a<=25;)a*=2,r*=2;for(d=a,f=r;d<50;)d+=a,r+=f;for(p=d,c&&(p=i);l<=J.SONG_DURATION_MAX/bS(n);){for(u.push(`${l}`),m=2;c&&m<=n.signature.notesCount;)u.push(`${l}.${m}`),m++;l+=r}return{array:u,interval:p}}}
  const editorGrid = X_(null, revision, state)
  const labels = element('div', { class: 'studio-ruler-graduation-container' })
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag)
  const surface = svg('svg'), pattern = svg('pattern'), fill = svg('rect')
  pattern.id = 'studio-graduations'
  pattern.setAttribute('patternUnits', 'userSpaceOnUse')
  pattern.setAttribute('height', '40')
  editorGrid.updateRulerGrid({ pattern })
  fill.setAttribute('width', '100%')
  fill.setAttribute('height', '100%')
  fill.setAttribute('fill', 'url(#studio-graduations)')
  surface.append(pattern, fill)
  ruler.append(surface, labels)
  refreshLabels = () => editorGrid.updateGridLabel({
    element: labels, state, leftBounds: timeline.scrollLeft, viewportWidth: timeline.clientWidth,
  })
  refreshLabels()
}

function renderTimeline() {
  const viewportBeats = Math.ceil(timeline.clientWidth / pixels)
  const length = Math.max(32, viewportBeats, Math.ceil(projectEnd(project) / 4) * 4 + 8, Math.ceil(beat / 4) * 4 + 4)
  grid.style.setProperty('--length', `${length * pixels}px`)
  grid.style.setProperty('--beat', `${pixels}px`)
  grid.style.setProperty('--subdivision', `${Math.max(2, pixels * gridSpacing($('grid-size').value))}px`)
  const ruler = element('div', {
    class: 'ruler-lane', onclick: event => seek((event.clientX - event.currentTarget.getBoundingClientRect().left) / pixels),
  })
  mountRuler(ruler, length)
  ruler.append(element('span', { class: 'cursor-cap' }))
  grid.replaceChildren(element('div', { class: 'ruler' }, element('div', { class: 'header-label' }), ruler),
    ...project.tracks.map(trackRow),
    element('div', { class: 'empty-row' }, element('div', { class: 'empty-head' }),
      button('Drop a loop or an audio / MIDI file here', () => $('media-picker').click(), { class: 'drop-hint' })),
    element('div', { class: 'playhead' }))
  timeDisplay()
}

function revealTrack() {
  const row = grid.querySelector('.track.selected')
  if (!row) return
  const bottom = row.getBoundingClientRect().bottom
  const viewport = timeline.getBoundingClientRect().bottom - 10
  if (bottom > viewport) timeline.scrollTop += bottom - viewport
}

function clipTools(clip) {
  const name = element('input', {
    'aria-label': 'Clip name', value: clip.name, maxlength: 80,
    onchange: event => commit(() => { clip.name = event.currentTarget.value.trim() || clip.name }),
  })
  return element('div', { class: 'inspector-tools' }, name,
    element('label', {}, 'Start beat', numeric('Clip start beat', clip.beat, 0, 8192 - clip.length, 0.25, value => commit(() => { clip.beat = value }))),
    element('label', {}, 'Beats', numeric('Clip length', clip.length, 0.001, 8192 - clip.beat, 0.25, value => commit(() => { clip.length = value }))),
    button('Split', () => clipChange('split')), button('Duplicate', () => clipChange('duplicate')), button('Delete clip', () => clipChange('delete')))
}

function instrumentMenu(track) {
  const menu = select('Track instrument', instruments, track.instrument, value => {
    commit(() => { track.instrument = value })
    if (isBank(value)) void audition(value, banks[value.slice(5)][1]?.includes('Drum') ? 36 : 60)
  })
  const groups = new Map()
  for (const [slug, [name, group]] of Object.entries(banks)) {
    const label = group || 'Other'
    if (!groups.has(label)) groups.set(label, element('optgroup', { label }))
    groups.get(label).append(new Option(name, 'bank:' + slug))
  }
  for (const key of [...groups.keys()].sort()) menu.append(groups.get(key))
  menu.value = track.instrument
  return element('label', {}, 'Instrument', menu)
}

function renderEffects(track, clip) {
  if (clip && track.kind === 'audio') inspector.append(clipTools(clip))
  const choose = element('select', { 'aria-label': 'Effect' })
  for (const native of [true, false]) {
    const group = element('optgroup', { label: native ? 'sutajio · WASM' : 'sutajio · Web Audio' })
    const entries = Object.entries(effects).filter(([, spec]) => (spec.kind === 'native') === native)
    for (const [key, spec] of entries.sort((a, b) => a[1].label.localeCompare(b[1].label))) {
      group.append(new Option(spec.label, key))
    }
    choose.append(group)
  }
  choose.value = 'bl:threeBandEq'
  const preset = select('Effect preset', { '': 'Choose a preset', ...Object.fromEntries(Object.keys(presets).map(key => [key, key])) }, '', () => {})
  const studioGroup = element('optgroup', { label: 'sutajio · WASM' })
  for (const name of Object.keys(studioPresets)) studioGroup.append(new Option(name, name))
  preset.append(studioGroup)
  const tools = element('div', { class: 'inspector-tools' }, choose, button('Add effect', () => {
    if (track.effects.length >= 64) return notify('Effect chain limit reached')
    commit(() => track.effects.push(newEffect(choose.value)))
  }), preset, button('Add preset chain', () => {
    if (!preset.value) return
    const additions = Object.hasOwn(studioPresets, preset.value)
      ? copy(studioPresets[preset.value])
      : presets[preset.value].map(newEffect)
    if (track.effects.length + additions.length > 64) return notify('Effect chain limit reached')
    commit(() => track.effects.push(...additions))
  }))
  if (track.kind === 'midi') tools.prepend(instrumentMenu(track))
  inspector.append(tools)
  const cards = element('div', { class: 'cards' })
  for (const [index, effect] of track.effects.entries()) {
    const spec = Object.hasOwn(effects, effect.type) ? effects[effect.type] : undefined
    const move = direction => commit(() => {
      const next = index + direction
      const earlier = track.effects[next]
      track.effects[next] = effect
      track.effects[index] = earlier
    })
    const toolbar = element('div', { class: 'button-group' },
      button('↑', () => move(-1), { title: 'Move effect earlier', disabled: index === 0 }),
      button('↓', () => move(1), { title: 'Move effect later', disabled: index === track.effects.length - 1 }),
      button('⏻', () => commit(() => { effect.bypass = !effect.bypass }), { title: 'Bypass effect', 'aria-pressed': effect.bypass ? 'true' : 'false' }),
      button('×', () => commit(() => track.effects.splice(index, 1)), { title: 'Remove effect' }))
    const card = element('article', { class: 'fx' }, element('header', {},
      element('strong', {}, spec?.label ?? 'Unsupported effect'), toolbar))
    for (const [key, [label, fallback, min, max, step]] of Object.entries(spec?.controls ?? {})) {
      const update = value => commit(() => { effect.params[key] = Number(value) })
      const value = effect.params[key] ?? fallback
      const control = spec.options?.[key]
        ? select(label, spec.options[key], value, update)
        : numeric(label, value, min, max, step, update)
      card.append(element('label', {}, label, control))
    }
    cards.append(card)
  }
  inspector.append(cards)
  if (!track.effects.length) inspector.append(element('p', { class: 'hint' }, 'Add an effect or a preset chain to this track.'))
}

async function audition(instrument, pitch, duration = 0.20) {
  try {
    const ctx = audioContext()
    await ctx.resume()
    if (isBank(instrument)) {
      await prepareBank(ctx, instrument)
      const at = ctx.currentTime + 0.015
      playBank(ctx, ctx.destination, instrument, [{ pitch, at, duration, velocity: 0.65 * monitorGain() }],
        at + duration + 1, error => notify(error.message))
    } else noteSound(ctx, ctx.destination, instrument, pitch, 0.65 * monitorGain(), ctx.currentTime + 0.015, duration)
  } catch (error) { notify(error.message) }
}

function addPattern(track, type) {
  const kick = [0, 2], snare = [1, 3], hats = Array.from({ length: 8 }, (_, i) => i / 2)
  const note = (pitch, beat, length, velocity) => ({ pitch, beat, length, velocity })
  const notes = type === 'Beat'
    ? [...kick.map(b => note(36, b, 0.25, 0.9)), ...snare.map(b => note(38, b, 0.25, 0.78)), ...hats.map(b => note(42, b, 0.18, b % 1 ? 0.39 : 0.54))]
    : type === 'Chords'
      ? [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]].flatMap((notes, i) => notes.map(p => note(p, i, 0.95, 0.68)))
      : [36, 36, 33, 33, 29, 29, 31, 31].map((p, i) => note(p, i / 2, 0.42, 0.75))
  const clip = { id: uid(), name: type, beat: Math.min(8188, snap(beat)), length: 4, notes }
  commit(() => {
    if (!track.clips.length && track.instrument === 'bank:grand-piano-v4-v4') {
      if (type === 'Beat') track.instrument = 'bank:606-kit-v3-v4'
      if (type === 'Bassline') track.instrument = 'bank:62-p-bass-v3-v4'
    } else if (!isBank(track.instrument)) {
      track.instrument = type === 'Beat' ? 'drums' : type === 'Bassline' ? 'bass' : 'keys'
    }
    track.clips.push(clip)
    clipId = clip.id
    noteIndex = -1
    fitNotes(clip)
  })
}

function renderNotes(track, clip) {
  if (track.kind !== 'midi') {
    if (clip) {
      const canvas = element('canvas', { width: 1600, height: 140, class: 'detail-wave' })
      waveform(canvas, clip, colors[project.tracks.indexOf(track) % colors.length])
      canvas.onclick = event => seek(clip.beat + clip.length * event.offsetX / canvas.clientWidth)
      inspector.append(clipTools(clip), canvas)
    } else inspector.append(button('Import audio / MIDI', () => $('media-picker').click()))
    return
  }
  inspector.append(element('div', { class: 'inspector-tools' },
    instrumentMenu(track),
    button('+ MIDI clip', () => addMidiClip(track, beat)),
    button(midiTake ? 'Stop MIDI recording' : 'Record MIDI keys', () => toggleMidiTake(track)),
    ...['Beat', 'Chords', 'Bassline'].map(type => button(type, () => addPattern(track, type))),
    element('label', {}, 'Low note', numeric('Lowest piano roll note', octave, 0, 103, 1, value => { octave = Math.round(value); renderInspector() })),
    element('label', {}, 'New note beats', numeric('New note length', noteLength, 0.25, 16, 0.25, value => { noteLength = value }))))
  inspector.append(element('p', { class: 'hint' }, 'Play with A W S E D F T G Y H U J K O L P ; · A plays C4'))
  if (!clip) {
    inspector.append(element('p', { class: 'hint' }, 'Select a MIDI clip or add one at the playhead.'))
    return
  }
  const tools = clipTools(clip)
  tools.append(button('Quantize', () => commit(() => quantizeClip(clip, $('grid-size').value)),
    { title: 'Align MIDI notes to the arrangement grid' }))
  inspector.append(tools)
  const selected = clip.notes[noteIndex]
  if (selected) inspector.append(element('div', { class: 'inspector-tools' },
    element('strong', {}, pitchName(selected.pitch)),
    element('label', {}, 'Start', numeric('Note start', selected.beat, 0, clip.length, 0.25, value => commit(() => { selected.beat = value }))),
    element('label', {}, 'Length', numeric('Selected note length', selected.length, 0.001, 8192, 0.25, value => commit(() => { selected.length = value }))),
    element('label', {}, 'Velocity', numeric('Note velocity', selected.velocity, 0, 1, 0.01, value => commit(() => { selected.velocity = value }))),
    button('Delete note', () => commit(() => { clip.notes.splice(noteIndex, 1); noteIndex = -1 }))))
  const piano = element('div', { class: 'piano' })
  for (let pitch = octave + 24; pitch >= octave; pitch--) {
    const lane = element('div', {
      class: `notes-lane${pitchName(pitch).includes('♯') ? ' dark' : ''}`,
      onclick: event => {
        if (event.target !== event.currentTarget) return
        const raw = (event.clientX - event.currentTarget.getBoundingClientRect().left) / 44
        const step = gridSpacing($('grid-size').value)
        const at = Math.min(clip.length - 0.001, snapping ? Math.floor(raw / step) * step : raw)
        if (at < 0) return
        commit(() => {
          clip.notes.push({ pitch, beat: at, length: Math.min(noteLength, clip.length - at), velocity: 0.78 })
          noteIndex = clip.notes.length - 1
        })
        void audition(track.instrument, pitch)
      },
    })
    lane.style.width = `${clip.length * 44}px`
    lane.style.setProperty('--note-step', 44 * gridSpacing($('grid-size').value) + 'px')
    for (const [index, note] of clip.notes.entries()) {
      if (note.pitch !== pitch || note.beat >= clip.length) continue
      const block = button('', event => {
        event.stopPropagation()
        noteIndex = index
        renderInspector()
        void audition(track.instrument, pitch)
      }, { class: 'note', 'aria-label': `${pitchName(pitch)} at beat ${note.beat}`,
        oncontextmenu: event => { event.preventDefault(); commit(() => { clip.notes.splice(index, 1); noteIndex = -1 }) } })
      block.style.setProperty('--left', `${note.beat * 44}px`)
      block.style.setProperty('--width', `${Math.max(3, Math.min(clip.length - note.beat, note.length) * 44)}px`)
      if (index === noteIndex) block.style.outline = '1px solid white'
      lane.append(block)
    }
    piano.append(element('div', { class: 'note-key' }, pitchName(pitch)), lane)
  }
  inspector.append(piano)
}

function renderAutomation(track) {
  const parameter = select('Automation parameter', { gain: 'Volume', pan: 'Pan' }, 'gain', () => {})
  inspector.append(element('div', { class: 'inspector-tools' }, parameter, button('Add point at playhead', () => {
    const type = parameter.value, existing = track.automation.find(point => point.beat === beat && point.parameter === type)
    if (!existing) commit(() => track.automation.push({ parameter: type, beat, value: track[type] }))
  })))
  for (const point of [...track.automation].sort((a, b) => a.beat - b.beat)) {
    const pan = point.parameter === 'pan'
    inspector.append(element('div', { class: 'auto-row' }, element('span', {}, pan ? 'Pan' : 'Volume'),
      element('label', {}, 'Beat ', numeric('Automation beat', point.beat, 0, 8192, 0.25, value => commit(() => { point.beat = value }))),
      element('label', {}, 'Value ', numeric('Automation value', point.value, pan ? -1 : 0, pan ? 1 : 2, 0.01, value => commit(() => { point.value = value }))),
      button('Remove', () => commit(() => { track.automation = track.automation.filter(item => item !== point) }))))
  }
  if (!track.automation.length) inspector.append(element('p', { class: 'hint' }, 'Add points to change volume or pan over time.'))
}

function renderInspector() {
  const track = chosenTrack(), clip = chosenClip(), top = inspector.scrollTop, left = inspector.scrollLeft
  $('selection').textContent = clip ? `${track.name} / ${clip.name}` : track?.name ?? ''
  for (const control of document.querySelectorAll('[data-tab]')) control.setAttribute('aria-selected', String(control.dataset.tab === tab))
  inspector.replaceChildren()
  if (!track) inspector.append(element('p', { class: 'hint' }, 'Add or select a track to open its controls.'))
  else if (tab === 'effects') renderEffects(track, clip)
  else if (tab === 'notes') renderNotes(track, clip)
  else renderAutomation(track)
  inspector.scrollTop = top
  inspector.scrollLeft = left
}

function render() {
  if (!chosenTrack()) trackId = project.tracks[0]?.id
  $('project-name').value = project.name
  if (!starting) releaseUnusedBanks(project, context)
  setTempo(project.bpm)
  $('grid-size').value = Object.hasOwn(gridSizes, project.gridSize) ? project.gridSize : 'To16th'
  $('tempo').value = project.bpm
  $('key').value = project.key ?? ''
  if ($('lyrics-text').value !== (project.lyrics ?? '')) $('lyrics-text').value = project.lyrics ?? ''
  $('undo').disabled = !past.length || Boolean(recording || midiTake)
  $('redo').disabled = !future.length || Boolean(recording || midiTake)
  renderTimeline()
  renderInspector()
}

function bareName(name) {
  return name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Imported audio'
}

async function importMedia(files) {
  const imported = [], failures = []
  let tempo = project.bpm
  for (const file of files) {
    const name = bareName(file.name)
    try {
      if (file.size > 512 * 1024 * 1024) throw new Error('File exceeds 512 MB')
      if (/\.midi?$/i.test(file.name)) {
        const data = parseMidi(await file.arrayBuffer())
        if (!projectEnd(project) && !imported.length && data.bpm) tempo = data.bpm
        for (const song of data.tracks) imported.push({ name: song.name || name, song })
      } else imported.push({ name, file, audio: await decode(file) })
    } catch (error) { failures.push(`${file.name} (${error.message})`) }
  }
  const available = MAX_TRACKS - project.tracks.length
  if (imported.length > available) failures.push(`${imported.length - available} track(s) exceeded the track limit`)
  const approved = imported.slice(0, available)
  if (!approved.length) throw new Error(failures.join(', ') || 'No files to import')
  const at = snap(beat)
  commit(() => {
    project.bpm = tempo
    for (const item of approved) {
      const track = trackFor(item.song ? 'midi' : 'audio', item.name)
      const clip = { id: uid(), name: item.name, beat: at, length: 4 }
      if (item.song) {
        clip.length = item.song.length
        clip.notes = item.song.notes
        if (item.song.channel === 9) track.instrument = 'bank:606-kit-v3-v4'
      } else {
        clip.length = Math.max(0.001, item.audio.duration * project.bpm / 60)
        clip.media = uid()
        clip.offset = 0
        media.set(clip.media, item.file)
        buffers.set(clip.media, item.audio)
      }
      track.clips.push(clip)
      project.tracks.push(track)
      trackId = track.id
      clipId = clip.id
      fitNotes(clip)
    }
    noteIndex = -1
    tab = 'effects'
  })
  revealTrack()
  notify(failures.length ? `Imported ${approved.length}. Skipped ${failures.join(', ')}` : `Imported ${approved.length} track(s) at the playhead`)
}

function replaceProject(next, nextMedia, nextBuffers = new Map()) {
  stopPlayback(false)
  project = next
  media = nextMedia
  buffers = nextBuffers
  past = []
  future = []
  beat = 0
  trackId = project.tracks[0]?.id
  clipId = undefined
  noteIndex = -1
  tab = 'effects'
  autosave()
  render()
}

async function openProjectFile(file) {
  const files = await readZip(file)
  if (files.has('project.json')) {
    const next = unpackProject(files)
    if (project.tracks.length && !confirm('Replace the current browser session with this project?')) return
    const nextBuffers = new Map()
    for (const [id, blob] of next.media) nextBuffers.set(id, await decode(blob))
    replaceProject(next.project, next.media, nextBuffers)
    const unsupported = [...new Set(project.tracks.flatMap(track => track.effects.filter(item => !Object.hasOwn(effects, item.type)).map(item => item.type)))]
    notify(unsupported.length ? `Opened with unsupported effects: ${unsupported.join(', ')}` : 'Project opened')
    return
  }
  const items = [...files].filter(([name]) => /\.(wav|m4a|mp3|aac|aiff|flac|ogg|webm|midi?)$/i.test(name))
    .map(([path, data]) => new File([data], path.split('/').pop()))
  if (!items.length) throw new Error('No compatible project, audio stems, or MIDI files were found in this ZIP')
  await importMedia(items)
}

function finishRecording() {
  recording?.recorder.stop()
}

async function recordAudio() {
  if (recording) return finishRecording()
  if (requestingMic || midiTake || !ready || busy) return
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) return notify('Microphone recording requires a supported browser on localhost')
  if (chosenTrack()?.kind !== 'audio' && project.tracks.length >= MAX_TRACKS) return notify('Select an audio track to record')
  requestingMic = true
  let stream
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    const recorder = await createRecorder(audioContext(), stream)
    const activeTrack = chosenTrack()?.kind === 'audio' ? chosenTrack() : addTrack('audio')
    if (!activeTrack) throw new Error('No recording track available')
    stopPlayback(true)
    const take = { recorder, trackId: activeTrack.id, beat }
    recording = take
    $('record').setAttribute('aria-pressed', 'true')
    render()
    await startPlayback(true)
    if (transport) {
      recorder.start(transport.start)
      notify('Recording microphone')
    } else recorder.stop()
    const blob = await recorder.result
    stopPlayback(true)
    const track = project.tracks.find(item => item.id === take.trackId)
    if (!track) throw new Error('Recording track was removed')
    const audio = await decode(blob)
    const clip = { id: uid(), name: `Take ${track.clips.length + 1}`, beat: take.beat, length: Math.max(0.001, audio.duration * project.bpm / 60), media: uid(), offset: 0 }
    commit(() => {
      media.set(clip.media, blob)
      buffers.set(clip.media, audio)
      track.clips.push(clip)
      trackId = track.id
      clipId = clip.id
    })
    notify('Take added')
  } catch (error) {
    stream?.getTracks().forEach(item => item.stop())
    if (recording) stopPlayback(true)
    notify(error.message)
  } finally {
    recording = undefined
    $('record').setAttribute('aria-pressed', 'false')
    requestingMic = false
    render()
  }
}

function currentBeat() {
  return transport ? transport.from + elapsedBeats(context.currentTime - transport.start) : beat
}

function releaseKey(key) {
  const active = playingKeys.get(key)
  if (!active) return
  playingKeys.delete(key)
  if (midiTake && active.take === midiTake) {
    midiTake.notes.push({ pitch: active.pitch, beat: active.beat, length: Math.max(0.125, currentBeat() - midiTake.start - active.beat), velocity: 0.78 })
  }
}

function finishMidiTake() {
  if (!midiTake) return
  for (const key of playingKeys.keys()) releaseKey(key)
  const take = midiTake
  midiTake = undefined
  stopPlayback(true)
  const track = project.tracks.find(item => item.id === take.track)
  if (!track || !take.notes.length) {
    render()
    notify('No MIDI notes recorded')
    return
  }
  const clip = {
    id: uid(), name: 'MIDI take', beat: take.start, notes: take.notes,
    length: Math.max(1, Math.ceil(Math.max(...take.notes.map(note => note.beat + note.length)))),
  }
  commit(() => {
    track.clips.push(clip)
    trackId = track.id
    clipId = clip.id
    noteIndex = -1
    fitNotes(clip)
  })
  notify('MIDI take added')
}

async function toggleMidiTake(track) {
  if (recording || starting) return
  if (midiTake) return finishMidiTake()
  stopPlayback(true)
  midiTake = { track: track.id, start: beat, notes: [] }
  render()
  notify('Recording MIDI from the computer keyboard')
  await startPlayback(true)
  if (!transport) { midiTake = undefined; render() }
}

$('new-project').onclick = () => {
  if (!ready || recording || midiTake || busy) return
  if (project.tracks.length && !confirm('Start a new browser session? Download a ZIP first if you want to keep this project.')) return
  replaceProject(newProject(), new Map())
  notify('New project')
}
$('open-project').onclick = () => { if (!recording && !midiTake && !busy) $('zip-picker').click() }
$('import-files').onclick = () => $('media-picker').click()
$('add-audio').onclick = () => addTrack('audio')
$('add-midi').onclick = () => addTrack('midi')
$('save-project').onclick = () => operation(async () => {
  const snapshot = copy(project)
  download(await packProject(snapshot, new Map(media)), `${snapshot.name}.zip`)
  notify('Project ZIP downloaded')
}, 'Preparing project ZIP…')
$('export-mix').onclick = () => operation(async () => {
  await ensureBuffers()
  const snapshot = copy(project)
  download(await renderMix(snapshot, new Map(buffers)), `${snapshot.name}.wav`)
  notify('WAV mix downloaded')
}, 'Rendering WAV mix…')
$('zip-picker').onchange = event => {
  const file = event.target.files[0]
  event.target.value = ''
  if (file && !recording && !midiTake) void operation(() => openProjectFile(file), 'Opening ZIP…')
}
$('media-picker').onchange = event => {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (files.length) void operation(() => importMedia(files), 'Importing audio and MIDI…')
}
$('rewind').onclick = () => {
  if (recording || midiTake) return togglePlay()
  stopPlayback(false)
  seek(0)
  timeline.scrollLeft = 0
}
$('play').onclick = togglePlay
$('record').onclick = recordAudio
$('loop').onclick = () => {
  looping = !looping
  $('loop').setAttribute('aria-pressed', String(looping))
}
$('click').onclick = () => {
  metronome = !metronome
  $('click').setAttribute('aria-pressed', String(metronome))
  if (transport && !recording && !midiTake) { stopPlayback(true); void startPlayback() }
}
$('undo').onclick = () => restoreHistory(past, future)
$('redo').onclick = () => restoreHistory(future, past)
function zoomBy(factor) {
  const left = timeline.scrollLeft / pixels
  pixels = clamp(Math.round(pixels * factor), 8, 128)
  renderTimeline()
  timeline.scrollLeft = left * pixels
}
$('zoom-in').onclick = () => zoomBy(1.25)
$('zoom-out').onclick = () => zoomBy(0.8)
for (const [size, label] of Object.entries(gridSizes)) $('grid-size').add(new Option(label, size))
$('grid-size').value = 'To16th'
$('grid-size').onchange = event => {
  const size = event.target.value
  commit(() => { project.gridSize = size })
}
$('snap').onclick = () => {
  snapping = !snapping
  $('snap').setAttribute('aria-pressed', String(snapping))
}
$('display').onclick = () => { bars = !bars; timeDisplay() }
$('auto').onclick = () => selectTab('automation')
$('typing').onclick = () => {
  const track = chosenTrack()?.kind === 'midi' ? chosenTrack() : project.tracks.find(item => item.kind === 'midi') ?? addTrack('midi')
  if (track) pick(track, track.clips[0], 'notes')
}
$('fold').onclick = () => foldEditor(!main.classList.contains('folded'))
$('speaker').onclick = () => {
  monitorMuted = !monitorMuted
  $('speaker').setAttribute('aria-pressed', String(monitorMuted))
  if (transport) transport.output.gain.value = monitorGain()
}
$('monitor').oninput = () => { if (transport) transport.output.gain.value = monitorGain() }
$('key').add(new Option('Key', ''))
for (const root of ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']) {
  for (const mode of ['', 'm']) $('key').add(new Option(root + mode, root + mode))
}
$('key').onchange = event => commit(() => { project.key = event.target.value })
$('lyrics').onclick = () => {
  $('sidebar').hidden = !$('sidebar').hidden
  $('lyrics').setAttribute('aria-expanded', String(!$('sidebar').hidden))
}
$('close-notes').onclick = $('lyrics').onclick
$('lyrics-text').oninput = event => {
  project.lyrics = event.target.value
  for (const snapshot of [...past, ...future]) snapshot.lyrics = project.lyrics
  autosave()
}
$('import-track').onclick = () => $('media-picker').click()
const menus = [['menu', 'project-menu'], ['add-track', 'track-menu']]
function closeMenus() {
  document.querySelector('.track-options')?.remove()
  for (const [trigger, panel] of menus) {
    $(panel).hidden = true
    $(trigger).setAttribute('aria-expanded', 'false')
  }
}
for (const [trigger, panel] of menus) {
  $(trigger).onclick = event => {
    event.stopPropagation()
    const show = $(panel).hidden
    closeMenus()
    $(panel).hidden = !show
    $(trigger).setAttribute('aria-expanded', String(show))
  }
}
document.addEventListener('click', closeMenus)
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenus() })
$('project-name').onchange = event => commit(() => { project.name = event.target.value.trim() || 'Untitled song' })
$('tempo').onchange = event => {
  if (!Number.isFinite(event.target.valueAsNumber) || recording || midiTake) { event.target.value = project.bpm; return }
  const next = clamp(event.target.valueAsNumber, 40, 260)
  commit(() => {
    for (const track of project.tracks) {
      if (track.kind === 'audio') for (const clip of track.clips) clip.length *= next / project.bpm
    }
    project.bpm = next
  })
}
for (const control of document.querySelectorAll('[data-tab]')) control.onclick = () => selectTab(control.dataset.tab)
document.addEventListener('keydown', event => {
  const target = event.target instanceof Element ? event.target : document.body
  if (!ready || target.matches('input, select, textarea, [contenteditable]')) return
  if (event.code === 'Space' && !target.matches('button')) { event.preventDefault(); togglePlay() }
  if (event.key === 'Delete' && chosenClip()) { event.preventDefault(); clipChange('delete') }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) restoreHistory(future, past)
    else restoreHistory(past, future)
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd' && chosenClip()) { event.preventDefault(); clipChange('duplicate') }
  const key = event.key.toLowerCase(), step = pianoKeys.indexOf(key)
  const track = midiTake ? project.tracks.find(item => item.id === midiTake.track) : chosenTrack()
  if (key.length !== 1 || step < 0 || event.ctrlKey || event.metaKey || event.altKey || event.repeat || tab !== 'notes' || track?.kind !== 'midi') return
  if (midiTake && !transport) return
  event.preventDefault()
  const pitch = 60 + step
  playingKeys.set(key, { pitch, beat: midiTake ? Math.max(0, currentBeat() - midiTake.start) : 0, take: midiTake })
  void audition(track.instrument, pitch, 0.38)
})
document.addEventListener('keyup', event => releaseKey(event.key.toLowerCase()))
window.addEventListener('blur', () => { for (const key of playingKeys.keys()) releaseKey(key) })
const arrangement = document.querySelector('.arrangement')
arrangement.ondragover = event => {
  if (event.dataTransfer.types.includes('Files')) {
    event.preventDefault()
    arrangement.classList.add('dragging')
  }
}
arrangement.ondragleave = event => { if (!arrangement.contains(event.relatedTarget)) arrangement.classList.remove('dragging') }
arrangement.ondrop = event => {
  event.preventDefault()
  arrangement.classList.remove('dragging')
  const files = Array.from(event.dataTransfer.files)
  if (files.length === 1 && /\.zip$/i.test(files[0].name) && !recording && !midiTake) void operation(() => openProjectFile(files[0]), 'Opening ZIP…')
  else if (files.length) void operation(() => importMedia(files), 'Importing audio and MIDI…')
}
new ResizeObserver(() => { if (ready) renderTimeline() }).observe(timeline)

const editorSize = $('editor-size')
const lower = document.querySelector('.lower')
function resizeEditor(height) {
  const max = Math.max(175, Math.min(560, document.querySelector('main').clientHeight - 188))
  const next = Math.round(clamp(height, 175, max))
  lower.style.setProperty('--editor-height', `${next}px`)
  editorSize.setAttribute('aria-valuemax', max)
  editorSize.setAttribute('aria-valuenow', next)
}
editorSize.onpointerdown = event => {
  const start = event.clientY, height = lower.offsetHeight
  editorSize.setPointerCapture(event.pointerId)
  editorSize.onpointermove = next => resizeEditor(height + start - next.clientY)
  editorSize.onlostpointercapture = () => { editorSize.onpointermove = null }
}
editorSize.onkeydown = event => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
  event.preventDefault()
  resizeEditor(lower.offsetHeight + (event.key === 'ArrowUp' ? 24 : -24))
}

try {
  const session = await readSession()
  if (session) {
    project = validateProject(session.project)
    media = session.media
    $('save-state').textContent = 'Saved locally'
  } else {
    project.tracks.push(trackFor('audio', 'Audio 1'), trackFor('midi', 'Instrument 1'))
    autosave()
  }
  await ensureBuffers()
} catch (error) {
  $('save-state').textContent = 'Local session unavailable'
  notify(error.message)
} finally {
  ready = true
  render()
}
