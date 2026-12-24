import { createAudioEngineModule } from './runtime.js'
import { readZip } from '../project.js'

const [compiledModule, banks] = await Promise.all([
  WebAssembly.compileStreaming(fetch(new URL('./audio.wasm', import.meta.url))),
  fetch(new URL('./banks.json', import.meta.url)).then(response => response.json()),
])
export { compiledModule, banks }

const engine = createAudioEngineModule({ compiledModule })
const sink = engine.AudioSink.create(44100, 2)
const transport = engine.Transport.create(sink.clockSource())
const ticks = transport.getTicksPerQ()
// The Studio grid choices and triplet ratios from D-8g4gUT.js.
export const gridSizes = {
  To1Bar: '1 bar', To2nd: '1/2', To2ndT: '1/2T', To4th: '1/4', To4thT: '1/4T',
  To8th: '1/8', To8thT: '1/8T', To16th: '1/16', To16thT: '1/16T', To32nd: '1/32', To32ndT: '1/32T',
}
export function gridSpacing(size) {
  const division = Number.parseInt(size.slice(2), 10)
  return 4 / (division * (size.endsWith('T') ? 1.5 : 1))
}

// Match Studio's five-pixel region-end and playhead snap tolerance.
export function snapRegion(track, moving, position, playhead, scale, size) {
  let closest = 5 / scale
  let target
  for (const clip of track.clips) {
    if (clip.id === moving.id) continue
    const end = clip.beat + clip.length
    const distance = Math.abs(end - position)
    if (distance < closest) {
      closest = distance
      target = end
    }
  }
  if (Math.abs(position - playhead) <= closest) return playhead
  return target ?? snapBeat(position, size)
}

export function quantizeClip(clip, size) {
  for (const note of clip.notes) {
    const start = snapBeat(clip.beat + note.beat, size) - clip.beat
    if (start < clip.length) note.beat = Math.max(0, start)
  }
}
export function snapBeat(beat, size) {
  transport.setSnapToGrid(size)
  return transport.getQuantizedPosition(Math.round(beat * ticks)) / ticks
}

export function setTempo(bpm) {
  transport.setTempo(bpm)
}

export function secondsAtBeat(beat) {
  return transport.ticksToSecs(Math.round(beat * ticks))
}

export function elapsedBeats(seconds) {
  return transport.secsToTicks(Math.max(0, seconds)) / ticks
}

const worklets = new WeakMap()
export function prepareWorklet(ctx) {
  if (!ctx.audioWorklet) throw new Error('Use a browser with AudioWorklet support on localhost')
  if (!worklets.has(ctx)) {
    worklets.set(ctx, ctx.audioWorklet.addModule(new URL('./processor.js', import.meta.url)).catch(error => {
      worklets.delete(ctx)
      throw error
    }))
  }
  return worklets.get(ctx)
}

// A render may outlive the project being edited. Keep prepared banks with its context.
const prepared = new WeakMap()
const loaded = new Map()
const pending = new Map()
export function releaseUnusedBanks(project, ctx) {
  const keep = new Set(project.tracks.map(track => track.instrument))
  for (const key of loaded.keys()) {
    if (!keep.has(key)) {
      prepared.get(ctx)?.delete(key)
      loaded.delete(key)
      pending.delete(key)
    }
  }
}
export function isBank(instrument) {
  return instrument.startsWith('bank:') && Object.hasOwn(banks, instrument.slice(5))
}

async function loadBank(instrument) {
  const slug = instrument.slice(5)
  const response = await fetch(new URL('./banks/' + slug + '.zip', import.meta.url))
  if (!response.ok) throw new Error('Missing local bank ' + slug)
  const files = await readZip(await response.blob())
  const preset = JSON.parse(new TextDecoder().decode(files.get('bank.json')))
  if (preset.slug !== slug || preset.synth !== banks[slug][2]) throw new Error('Incorrect soundbank ' + slug)
  const bank = { preset, files }
  loaded.set(instrument, bank)
  return bank
}

export function waveFile(audio) {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, channel) => audio.getChannelData(channel))
  const bytes = new ArrayBuffer(44 + audio.length * channels.length * 2)
  const view = new DataView(bytes)
  const text = (at, value) => [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)))
  text(0, 'RIFF')
  view.setUint32(4, bytes.byteLength - 8, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels.length, true)
  view.setUint32(24, audio.sampleRate, true)
  view.setUint32(28, audio.sampleRate * channels.length * 2, true)
  view.setUint16(32, channels.length * 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, bytes.byteLength - 44, true)
  let at = 44
  for (let i = 0; i < audio.length; i++) {
    for (const data of channels) {
      const sample = Math.max(-1, Math.min(1, data[i]))
      view.setInt16(at, Math.round(sample * (sample < 0 ? 32768 : 32767)), true)
      at += 2
    }
  }
  return new Blob([bytes], { type: 'audio/wav' })
}

let decoder
async function decodeSamples(bank) {
  decoder ??= new OfflineAudioContext(2, 1, 44100)
  const samples = {}
  for (const { fileName } of bank.preset.samples) {
    if (samples[fileName]) continue
    const bytes = bank.files.get(fileName + '.m4a')
    if (!bytes) throw new Error('Missing sample ' + fileName)
    const audio = await decoder.decodeAudioData(bytes.slice().buffer)
    samples[fileName] = new Uint8Array(await waveFile(audio).arrayBuffer())
  }
  return samples
}

export async function prepareBank(ctx, instrument) {
  if (!isBank(instrument)) return
  if (!pending.has(instrument)) {
    pending.set(instrument, loadBank(instrument).catch(error => {
      pending.delete(instrument)
      throw error
    }))
  }
  const bank = await pending.get(instrument)
  await prepareWorklet(ctx)
  if (bank.preset.samples) {
    bank.decoding ??= decodeSamples(bank).catch(error => { bank.decoding = null; throw error })
    bank.samples = await bank.decoding
  }
  if (!prepared.has(ctx)) prepared.set(ctx, new Map())
  prepared.get(ctx).set(instrument, bank)
}

export function playBank(ctx, target, instrument, notes, finish, onError) {
  const { preset, samples } = prepared.get(ctx).get(instrument)
  const events = []
  for (const { pitch, velocity, at, duration } of notes) {
    if (velocity <= 0) continue
    events.push({ frame: Math.round(at * ctx.sampleRate), message: Uint8Array.of(144, pitch, Math.max(1, Math.round(velocity * 127))) })
    events.push({ frame: Math.round((at + duration) * ctx.sampleRate), message: Uint8Array.of(128, pitch, 0) })
  }
  events.sort((a, b) => a.frame - b.frame || a.message[0] - b.message[0])
  const node = new AudioWorkletNode(ctx, 'studio-synth', {
    numberOfInputs: 0, outputChannelCount: [2], processorOptions: { compiledModule, preset, samples, events, finish },
  })
  node.onprocessorerror = () => onError?.(new Error('Instrument failed: ' + preset.name))
  node.port.onmessage = event => onError?.(new Error(event.data))
  node.connect(target)
  return () => { node.port.postMessage('stop'); node.disconnect() }
}

export async function createRecorder(ctx, stream) {
  await ctx.resume()
  await prepareWorklet(ctx)
  const mic = ctx.createMediaStreamSource(stream)
  const node = new AudioWorkletNode(ctx, 'studio-recorder', {
    channelCount: 1, channelCountMode: 'explicit', outputChannelCount: [1],
  })
  // Keep the recorder in the render graph. Its output is silent.
  mic.connect(node).connect(ctx.destination)
  const source = new engine.AudioSource(1)
  const recorder = engine.AudioRecorderNode.create()
  const output = engine.AudioSink.create(ctx.sampleRate, 2)
  const links = [source.audioOutput(), recorder.audioInput(), recorder.audioOutput(), output.audioInput()]
  links[0].connect(links[1])
  links[2].connect(links[3])
  const pointer = engine._malloc(128 * 2 * 4)
  const file = '/tmp/' + crypto.randomUUID() + '.wav'
  let active = false
  const result = new Promise((resolve, reject) => {
    node.port.onmessage = ({ data }) => {
      try {
        if (data === null) {
          if (!active) throw new Error('No microphone samples received')
          const status = recorder.stopRecording()
          active = false
          if (!status.ok) throw new Error(status.msg)
          resolve(new Blob([engine.FS.readFile(file)], { type: 'audio/wav' }))
          return
        }
        if (!active) {
          const status = recorder.startRecording(file)
          if (!status.ok) throw new Error(status.msg)
          active = true
        }
        for (let i = 0; i < data.length; i += 128) {
          const block = data.subarray(i, i + 128)
          engine.HEAPF32.set(block, pointer / 4)
          source.feedInput(pointer, 1, block.length)
          output.process(pointer, block.length)
        }
      } catch (error) {
        reject(error)
      }
    }
    node.onprocessorerror = () => reject(new Error('Recording processor failed'))
  }).finally(() => {
    if (active) recorder.stopRecording()
    if (engine.FS.analyzePath(file).exists) engine.FS.unlink(file)
    links[0].disconnectAll()
    links[2].disconnectAll()
    for (const object of [...links, recorder, source, output]) object.delete()
    engine._free(pointer)
    mic.disconnect()
    node.disconnect()
    node.port.close()
    stream.getTracks().forEach(track => track.stop())
  })
  const stop = () => node.port.postMessage('stop')
  stream.getAudioTracks()[0].onended = stop
  return { start: time => node.port.postMessage(Math.round(time * ctx.sampleRate)), stop, result }
}
