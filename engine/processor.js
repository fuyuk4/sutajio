import { createAudioEngineModule } from './runtime.js'
import { catalog } from './catalog.js'

// One engine per AudioWorkletGlobalScope, with a separate graph per chain.
let engine, metadata
const activeBanks = new Map()
const dirs = { samples: '/samples', record: '/record', cache: '/cache', resources: '/resources', soundbanks: '/soundbanks' }
function initialize(compiledModule) {
  if (engine) return
  const module = createAudioEngineModule({ compiledModule })
  for (const dir of Object.values(dirs)) module.FS.mkdir(dir)
  metadata = module.EffectMetadataManager.create()
  module.LiveEffect.setEffectMetadataManager(metadata)
  engine = module
}

class StudioEffects extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super()
    try {
      this.setup(processorOptions)
    } catch (error) {
      this.port.postMessage(String(error?.stack ?? error))
    }
  }

  setup(processorOptions) {
    const { compiledModule, effects, bpm, finish } = processorOptions
    initialize(compiledModule)
    this.finish = finish
    this.source = new engine.AudioSource(2)
    this.sink = engine.AudioSink.create(sampleRate, 2)
    this.clock = this.sink.clockSource()
    this.transport = engine.Transport.create(this.clock)
    this.transport.setTempo(bpm)
    this.chain = engine.LiveEffectChain.create()
    this.chain.setTransport(this.transport)
    this.input = this.source.audioOutput()
    this.output = this.sink.audioInput()
    this.chainIn = this.chain.audioInput()
    this.chainOut = this.chain.audioOutput()
    this.input.connect(this.chainIn)
    this.chainOut.connect(this.output)
    for (const effect of effects) this.add(effect)
    this.pointer = engine._malloc(128 * 2 * 4)
    this.port.onmessage = () => this.dispose()
  }

  add({ type, params }) {
    const slug = type.slice(3)
    if (!Object.hasOwn(catalog, slug)) throw new Error('Unknown studio effect')
    const effect = this.chain.addEffect(slug, this.chain.getNumEffects())
    if (!effect) throw new Error('Cannot load ' + slug)
    try {
      const state = effect.getState()
      for (const field of catalog[slug].params) {
        const value = params[field.slug]
        if (!Number.isFinite(value)) continue
        if (field.choices) {
          const entry = state.enumParams.find(p => p.slug === field.slug)
          if (entry && field.choices[value]) entry.value = field.choices[value].slug
        } else if (typeof field.defaultVal === 'boolean') {
          const entry = state.boolParams.find(p => p.slug === field.slug)
          if (entry) entry.value = Boolean(value)
        } else {
          const entry = state.floatParams.find(p => p.slug === field.slug)
          if (entry) entry.value = Math.min(field.maxVal, Math.max(field.minVal, value))
        }
      }
      effect.setState(state)
    } finally {
      effect.delete()
    }
  }

  dispose() {
    if (!this.pointer) return
    this.input.disconnectAll()
    this.output.disconnectAll()
    for (const object of [this.input, this.output, this.chainIn, this.chainOut, this.chain,
      this.transport, this.clock, this.source, this.sink]) object.delete()
    engine._free(this.pointer)
    this.pointer = 0
    this.port.close()
  }

  process(inputs, outputs) {
    if (!this.pointer || currentTime >= this.finish) {
      this.dispose()
      return false
    }
    const [left, right = left] = inputs[0]
    const [outL, outR] = outputs[0]
    const index = this.pointer / 4
    const frames = outL.length
    if (frames > 128) throw new Error('Unsupported render block size')
    const input = engine.HEAPF32
    for (let i = 0; i < frames; i++) {
      input[index + i * 2] = left ? left[i] : 0
      input[index + i * 2 + 1] = right ? right[i] : 0
    }
    this.source.feedInput(this.pointer, 2, frames)
    this.sink.process(this.pointer, frames)
    const output = engine.HEAPF32
    for (let i = 0; i < frames; i++) {
      outL[i] = output[index + i * 2]
      outR[i] = output[index + i * 2 + 1]
    }
    return true
  }
}
registerProcessor('studio-effects', StudioEffects)

// One MIDI stream per track lets the original synth handle polyphony and releases.
class StudioSynth extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super()
    const { compiledModule, preset, events, finish } = processorOptions
    initialize(compiledModule)
    this.events = events
    this.finish = finish
    this.cursor = 0
    this.sink = engine.AudioSink.create(sampleRate, 2)
    this.midi = new engine.MIDISource()
    if (preset.samples) {
      this.clock = this.sink.clockSource()
      this.transport = engine.Transport.create(this.clock)
      this.synth = engine.MixHandler.create(this.transport, dirs, metadata)
    } else this.synth = preset.synth === 'FMSynth' ? engine.FMSynth.create() : engine.VASynth.create()
    this.out = this.synth.audioOutput()
    this.input = this.sink.audioInput()
    this.sender = this.midi.midiOutput()
    this.receiver = this.synth.midiInput()
    this.out.connect(this.input)
    this.sender.connect(this.receiver)
    this.pointer = engine._malloc(1024)
    this.port.onmessage = () => this.dispose()
    if (preset.samples) {
      try {
        // Studio's Fh/Ih layout in D-8g4gUT.js. The local ZIP replaces the CDN.
        const folder = dirs.soundbanks + '/' + preset.slug
        this.folder = folder
        const users = activeBanks.get(folder) ?? 0
        activeBanks.set(folder, users + 1)
        if (!users) {
          engine.FS.mkdirTree(folder)
          engine.FS.writeFile(folder + '/' + preset.slug + '.json', JSON.stringify(preset))
          for (const [name, bytes] of Object.entries(processorOptions.samples)) {
            engine.FS.writeFile(folder + '/' + name + '.wav', bytes)
          }
        }
        const result = this.synth.addSynthTrack('instrument', preset.slug, '')
        if (!result.ok) throw Error(result.msg)
        this.synth.selectTrack(result.msg)
        this.synth.setMasterVolume(1)
      } catch (error) {
        this.port.postMessage(preset.name + ' ' + String(error))
        this.dispose()
      }
      return
    }
    const file = '/tmp/synth.json'
    engine.FS.writeFile(file, JSON.stringify(preset))
    const loaded = this.synth.loadPreset(file)
    engine.FS.unlink(file)
    if (!loaded) {
      this.port.postMessage('Could not initialize ' + preset.name)
      this.dispose()
    }
  }

  dispose() {
    if (!this.pointer) return
    this.sender.disconnectAll()
    this.out.disconnectAll()
    for (const item of [this.out, this.input, this.sender, this.receiver, this.midi, this.synth, this.transport, this.clock, this.sink]) item?.delete()
    if (this.folder) {
      const users = activeBanks.get(this.folder) - 1
      if (users) activeBanks.set(this.folder, users)
      else {
        activeBanks.delete(this.folder)
        for (const name of engine.FS.readdir(this.folder)) {
          if (name !== '.' && name !== '..') engine.FS.unlink(this.folder + '/' + name)
        }
        engine.FS.rmdir(this.folder)
      }
    }
    engine._free(this.pointer)
    this.pointer = 0
    this.port.close()
  }

  process(inputs, outputs) {
    if (!this.pointer || currentTime >= this.finish) {
      this.dispose()
      return false
    }
    const [left, right] = outputs[0]
    while (this.cursor < this.events.length && this.events[this.cursor].frame < currentFrame + left.length) {
      const event = this.events[this.cursor++]
        // Studio sends live MIDI with timestamp zero. Frame offsets here
        // cause the mixer to defer notes beyond the render window.
        this.midi.onEvent(event.message, 0)
    }
    this.sink.process(this.pointer, left.length)
    const data = engine.HEAPF32
    for (let i = 0; i < left.length; i++) {
      left[i] = data[this.pointer / 4 + 2 * i]
      right[i] = data[this.pointer / 4 + 2 * i + 1]
    }
    return true
  }
}
registerProcessor('studio-synth', StudioSynth)

// Buffer short PCM batches on the audio thread. The WASM recorder writes
// them on the main thread, where the browser provides the full file runtime.
class StudioRecorder extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(4096)
    this.offset = 0
    this.port.onmessage = ({ data }) => {
      if (data === 'stop') {
        this.done = true
        if (this.offset) this.flush()
        this.port.postMessage(null)
      } else this.startFrame = data
    }
  }

  flush() {
    const samples = this.buffer.subarray(0, this.offset)
    this.port.postMessage(samples, [samples.buffer])
    this.buffer = new Float32Array(4096)
    this.offset = 0
  }

  process(inputs) {
    if (this.done) return false
    const samples = inputs[0][0]
    if (!samples || this.startFrame === undefined || currentFrame < this.startFrame) return true
    this.buffer.set(samples, this.offset)
    this.offset += samples.length
    if (this.offset === this.buffer.length) this.flush()
    return true
  }
}
registerProcessor('studio-recorder', StudioRecorder)
