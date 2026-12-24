import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { compareAudio } from '../original/reference-match.js'
import { installTempo } from '../original/tempo.js'
import { assetMapper } from '../scripts/build-pages.mjs'
import { cleanPreset, favorites, importPresets, presetFile, toggleStar } from '../original/presets.js'

test('Pages remaps site assets, preserving relative imports and virtual API routes', () => {
  const files = ['web-app/editor/view.html','project.js','engine/banks/piano.zip','fonts/Inter.woff2']
  const map = assetMapper(files, '/sutajio/')
  assert.equal(map("import '/project.js'"),"import '/sutajio/project.js'")
  assert.equal(map('url(/fonts/Inter.woff2)'), 'url(/sutajio/fonts/Inter.woff2)')
  assert.equal(map('"/engine/banks/piano.zip"'), '"/sutajio/engine/banks/piano.zip"')
  assert.equal(map('`/web-app/editor/view.html`'), '`/sutajio/web-app/editor/view.html`')
  for (const input of ["'./web-app/scripts/editor.js'", '"/api/v4.3/soundbanks"', '"/tmp/song.wav"',
    'https://example.org/web-app/icon.svg','"/sutajio/project.js"']) assert.equal(map(input),input)
  assert.equal(assetMapper(files,'/')("'/project.js'"),"'/project.js'")
})

test('tempo editing selects the whole value and commits only valid numbers', () => {
  const input = new EventTarget()
  const field = new EventTarget()
  input.closest = () => field
  input.getAttribute = name => name === 'aria-valuemin' ? '40' : '240'
  input.setAttribute = () => {}
  input.focus = () => input.dispatchEvent(new Event('focus'))
  input.select = () => { input.selection = input.value }
  input.blur = () => input.dispatchEvent(new Event('blur'))
  const key = (key, shiftKey = false) => input.dispatchEvent(Object.assign(new Event('keydown'), {key,shiftKey}))
  const commits = []
  const metronome = {bpm:120}
  const scope = {
    revision:{metronome},
    $watch:(name,render)=>render(metronome.bpm),
    $evalAsync:action=>action(),
    commitBpmChanges(){
      commits.push(this.tempBpm)
      metronome.bpm = this.tempBpm
    },
  }
  installTempo({directive:(name,make)=>make().link(scope,[input])})
  field.dispatchEvent(new Event('click'))
  assert.equal(input.selection,'120')
  input.value='98'
  key('Enter')
  input.value='50'
  key('Escape')
  assert.equal(input.value,'98')
  input.value=''
  input.blur()
  key('ArrowUp',true)
  key('ArrowDown')
  key('Enter')
  input.value='300'
  input.blur()
  input.value='15'
  input.blur()
  assert.deepEqual(commits,[98,107,240,40])
})

test('offline pitch and sampler tools use the same labels across panels', async () => {
  const read = name => readFile('original/web-app/scripts/' + name + '.js','utf8')
  for (const [name,label] of Object.entries({
    CidT0fKn:'Pitch correction', CgGr8BLi:'Pitch correction', DhrJcUV2:'Pitch correction',
    'D-g4Q1Mb':'Pitch editor', D61ty2gX:'Pitch editor', FhYpDMot:'Pitch editor', C3qfwBMq:'Slice audio',
  })) {
    const code = await read(name)
    assert.ok(code.includes(label),name)
    assert.doesNotMatch(code,/™|®/)
  }
  const menu = await readFile('original/web-app/audio/partials/_sampler-pad-context-menu-50d77d8ae.html','utf8')
  assert.match(menu,/>Slice audio</)
})

test('both editors use the sutajio name and local icon', async () => {
  for (const file of ['index.html', 'original/index.html']) {
    const page = await readFile(file, 'utf8')
    assert.match(page, /<title>sutajio<\/title>/)
    assert.match(page, /rel="icon"[^>]*href="\/sutajio\.svg"/)
  }
  const svg = await readFile('original/sutajio.svg', 'utf8')
  assert.match(svg, /<title>sutajio<\/title>/)
  const folder = 'original/web-app/editor/partials/'
  const menus = (await readdir(folder)).filter(name => name.startsWith('_mix-editor-menu-'))
  const markup = (await Promise.all(menus.map(name => readFile(folder + name, 'utf8')))).join('')
  assert.match(markup, /class="sutajio-brand"[^>]*>.*sutajio<\/span>/)
  assert.doesNotMatch(markup, /bandlab/i)
})

const fxEngine = {
  effectsUI: {maxEffectsPerChain:20},
  effects: {
    gain: {name:'Gain', visible:true, params:{
      amount:{type:'float', min:-1, max:1}, enabled:{type:'bool'},
      mode:{type:'enum', values:[{slug:'fast'}, {slug:'slow'}]},
    }},
    hidden: {name:'Hidden', visible:false, params:{}},
  },
}
const pedal = {slug:'gain', params:{amount:0.6, enabled:true, mode:'fast'}, bypass:false}

test('preset JSON round-trips effect order, settings and bypass without track state', async () => {
  const source = {name:'  Quiet room  ', id:'user', description:'Two gains', effects:[
    {...pedal, id:'track-effect', automation:[42]}, {...pedal,bypass:true},
  ]}
  const expected = {displayName:'Quiet room',description:'Two gains',effects:[pedal, {...pedal,bypass:true}]}
  const clean = cleanPreset(source, fxEngine)
  assert.deepEqual(clean, expected)
  const file = presetFile([{...clean, id:'internal'}])
  assert.equal(file.type,'application/json')
  const body = await file.text()
  assert.deepEqual(JSON.parse(body),{format:'studio-fx-1',presets:[expected]})
  assert.deepEqual(importPresets(body,fxEngine), [expected])
  assert.deepEqual(importPresets(JSON.stringify(source),fxEngine), [expected])
  assert.deepEqual(importPresets(JSON.stringify([source,source]),fxEngine), [expected,expected])
})

test('bad presets fail validation before any part of a batch can be imported', () => {
  const row = {name:'Mix',effects:[pedal]}
  for (const effects of [[],Array(21).fill(pedal),[{...pedal,slug:'hidden'}],[{...pedal,slug:'unknown'}],
    [{...pedal,bypass:1}], [{...pedal,params:null}], [{...pedal,params:{amount:1.1}}],
    [{...pedal,params:{unknown:1}}], [{...pedal,params:{mode:'no'}}], [{...pedal,params:{enabled:'yes'}}]]) {
    assert.throws(()=>importPresets(JSON.stringify([row,{...row,effects}]),fxEngine))
  }
  assert.throws(()=>importPresets('{"format":"bad","presets":[]}',fxEngine),/format/)
  assert.throws(()=>cleanPreset({...row,name:' '},fxEngine),/name/)
})

test('favorites persist independently for presets, instruments and effects', t => {
  const data = new Map()
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {configurable:true,value:{
    getItem:key=>data.get(key), setItem:(key,value)=>data.set(key,value),
  }})
  t.after(()=>{
    if (storage) Object.defineProperty(globalThis,'localStorage',storage)
    else delete globalThis.localStorage
  })
  toggleStar('presets','first')
  toggleStar('presets','second')
  toggleStar('instruments','first')
  assert.deepEqual(favorites('presets'),['second','first'])
  assert.deepEqual(toggleStar('presets','first'),['second'])
  assert.deepEqual(favorites('instruments'),['first'])
  assert.deepEqual(favorites('effects'),[])
  data.set('studio-favorites-effects','invalid')
  assert.deepEqual(toggleStar('effects','gain'),['gain'])
})

function tone(hz, amplitude = 0.25) {
  const sampleRate = 44100
  const data = Float32Array.from({length: sampleRate}, (_, i) =>
    amplitude * Math.sin(2 * Math.PI * hz * i / sampleRate))
  return {sampleRate, length: data.length, numberOfChannels: 2,
    getChannelData: ch => ch ? data.map(v => -v) : data}
}

test('identical stereo profiles leave the mastering EQ flat', () => {
  const audio = tone(440)
  const result = compareAudio(audio, audio, 'cdMaster')
  assert.equal(result.preset, 'cdMaster')
  assert.equal(result.inputGain, -4.5)
  assert.deepEqual([result.lowFreqGain, result.midFreqGain, result.highFreqGain], [0, 0, 0])
})

test('local matching follows the reference and stays inside the EQ range', () => {
  const result = compareAudio(tone(100), tone(7000, 0.5), 'tapeMaster')
  assert.ok(result.lowFreqGain < 0 && result.lowFreqGain >= -6)
  assert.ok(result.highFreqGain > 0 && result.highFreqGain <= 6)
  assert.ok(Math.abs(result.midFreqGain) <= 6)
  assert.ok(result.inputGain > -4.5)
  assert.throws(() => compareAudio(tone(440), tone(100, 0), 'tapeMaster'), /audible/)
})

test('instrument archives, synth covers and previews resolve locally', async () => {
  const catalog = JSON.parse(await readFile('original/instruments.json', 'utf8'))
  const banks = catalog.soundbanks
  assert.equal(new Set(banks.map(b => b.slug)).size, 450)
  assert.equal(banks.filter(b => b.editable).length, 40)
  for (const bank of banks) {
    assert.equal(bank.archive.m4a, '/engine/banks/' + bank.slug + '.zip')
    assert.equal(bank.preview.m4a, '/previews/' + bank.slug + '.m4a')
    assert.ok((await stat('.' + bank.archive.m4a)).size > 0)
    assert.ok((await stat('original' + bank.preview.m4a)).size > 0)
    if (bank.editable) {
      assert.equal(bank.imageUrl, '/synth/' + bank.slug + '.webp')
      assert.ok((await stat('original' + bank.imageUrl)).size > 0)
      assert.ok(bank.metaparameters.length)
    }
  }
})

test('Studio has local artwork for the full FX catalog', async () => {
  const art = JSON.parse(await readFile('original/pedals.json', 'utf8'))
  const keys = Object.keys(art)
  assert.equal(keys.filter(k => k.startsWith('covers/')).length, 216)
  assert.equal(keys.filter(k => k.startsWith('preview-images/')).length, 74)
  for (const data of Object.values(art)) {
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }
})

test('studio controls and sampler editors resolve their on-demand modules locally', async () => {
  const scripts = 'original/web-app/scripts/'
  const panels = {
    addTrack:'DhrJcUV2', pads:'CPP7THxg', keyboard:'BUG2Ug4C', kits:'De0nGv8R',
    metronome:'cQxrRRf1', takes:'BbJCfs_N', groups:'D8QWI5Ib', automation:'OobSuzuH',
    instruments:'Cmupx7FA', instrumentIcons:'CmFOOLkn', effects:'DvFmcqFj', lyrics:'BbJwdpv2',
  }
  for (const [panel, name] of Object.entries(panels)) {
    const code = await readFile(scripts + name + '.js', 'utf8')
    const dependencies = new Set(Array.from(code.matchAll(/\.\/([\w-]+\.js)\b/g), m => m[1]))
    assert.ok(dependencies.size, panel)
    for (const file of dependencies) {
      assert.ok((await stat(scripts + file)).size > 0, panel + ' requires ' + file)
    }
  }
})
