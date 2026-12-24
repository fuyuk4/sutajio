import { catalog } from './engine/catalog.js'

import { waveFile, compiledModule, isBank, playBank, prepareBank, prepareWorklet } from './engine/studio.js'

export async function prepareEffects(ctx, project) {
  if (project.tracks.some(track => track.effects.some(fx => fx.type.startsWith('bl:') && !fx.bypass))) {
    await prepareWorklet(ctx)
  }
  for (const track of project.tracks) {
    if (track.kind !== 'midi' || !track.instrument.startsWith('bank:')) continue
    if (!isBank(track.instrument)) throw new Error('Missing local instrument for ' + track.name)
    await prepareBank(ctx, track.instrument)
  }
}

function nativeSpec(effect) {
  const controls = {}
  const options = {}
  for (const param of effect.params) {
    const key = param.slug
    if (param.choices) {
      options[key] = param.choices.map(choice => choice.name)
      controls[key] = [param.name, Math.max(0, param.choices.findIndex(choice => choice.slug === param.defaultVal))]
    } else if (typeof param.defaultVal === 'boolean') {
      options[key] = ['Off', 'On']
      controls[key] = [param.name, Number(param.defaultVal)]
    } else {
      const unit = param.unit ? ' ' + param.unit : ''
      controls[key] = [param.name + unit, param.defaultVal, param.minVal, param.maxVal, 'any']
    }
  }
  return { label: effect.name, controls, options, kind: 'native' }
}


export const instruments = {
  keys: 'Electric keys', piano: 'Soft piano', bass: 'Synth bass', lead: 'Saw lead',
  pad: 'Warm pad', organ: 'Organ', pluck: 'Pluck', drums: 'Drum kit',
}

const filter = (label, type, frequency, q = 0.7, gain = 0) => ({
  label, kind: 'filter', filterType: type,
  controls: {
    frequency: ['Frequency', frequency, 20, 20000, 1],
    ...(type === 'lowshelf' || type === 'highshelf' ? {} : { q: ['Q', q, 0.1, 25, 0.1] }),
    ...(['peaking', 'lowshelf', 'highshelf'].includes(type) ? { gain: ['Gain dB', gain, -24, 24, 0.1] } : {}),
  },
})
const compressor = (label, threshold, ratio) => ({
  label, kind: 'compressor', controls: {
    threshold: ['Threshold dB', threshold, -80, 0, 0.1], ratio: ['Ratio', ratio, 1, 20, 0.1],
    attack: ['Attack ms', 8, 0, 500, 1], release: ['Release ms', 180, 10, 1000, 1],
  },
})
const mix = value => ['Mix %', value, 0, 100, 1]
const delay = (label, time, feedback) => ({
  label, kind: 'delay', controls: { time: ['Time ms', time, 1, 1500, 1], feedback: ['Feedback %', feedback, 0, 85, 1], mix: mix(28) },
})
const reverb = (label, decay) => ({
  label, kind: 'reverb', controls: { decay: ['Decay s', decay, 0.08, 6, 0.01], mix: mix(24) },
})
const shape = (label, kind, amount) => ({
  label, kind, controls: { drive: ['Amount', amount, 0, 100, 1], mix: mix(75) },
})
const mod = (label, kind, rate, depth) => ({
  label, kind, controls: { rate: ['Rate Hz', rate, 0.05, 15, 0.05], depth: ['Depth %', depth, 0, 100, 1], mix: mix(45) },
})
export const effects = {
  ...Object.fromEntries(Object.entries(catalog).map(([slug, effect]) => ['bl:' + slug, nativeSpec(effect)])),
  eq: filter('Parametric EQ', 'peaking', 1000, 1, 3),
  lowpass: filter('Low-pass', 'lowpass', 3600),
  highpass: filter('High-pass', 'highpass', 100),
  bandpass: filter('Band-pass', 'bandpass', 1100, 1.6),
  notch: filter('Notch', 'notch', 1000, 4),
  lowShelf: filter('Bass shelf', 'lowshelf', 220, 0.7, 3),
  highShelf: filter('Treble shelf', 'highshelf', 4200, 0.7, 3),
  threeBand: { label: 'Three-band EQ', kind: 'three-band', controls: {
    bass: ['Bass dB', 0, -24, 24, 0.1], mid: ['Mid dB', 0, -24, 24, 0.1], treble: ['Treble dB', 0, -24, 24, 0.1],
    frequency: ['Mid frequency', 1000, 100, 10000, 1],
  } },
  compressor: compressor('Compressor', -22, 4),
  limiter: compressor('Limiter', -5, 20),
  deesser: { label: 'De-esser', kind: 'deesser', controls: { frequency: ['Frequency', 5500, 2500, 12000, 1], threshold: ['Threshold dB', -28, -70, 0, 1] } },
  delay: delay('Digital delay', 320, 35),
  slapback: delay('Slapback', 85, 12),
  room: reverb('Room reverb', 0.64),
  plate: reverb('Plate reverb', 1.65),
  hall: reverb('Hall reverb', 3.25),
  saturation: shape('Saturation', 'saturate', 18),
  overdrive: shape('Overdrive', 'saturate', 42),
  distortion: shape('Distortion', 'distortion', 60),
  fuzz: shape('Fuzz', 'distortion', 85),
  bitcrush: shape('Bit crusher', 'quantize', 45),
  gate: { label: 'Noise gate', kind: 'gate', controls: { threshold: ['Threshold dB', -46, -80, -10, 1] } },
  chorus: mod('Chorus', 'chorus', 0.8, 55),
  flanger: mod('Flanger', 'flanger', 0.4, 45),
  phaser: mod('Phaser', 'phaser', 0.65, 50),
  tremolo: mod('Tremolo', 'tremolo', 4, 60),
  autoPan: mod('Auto pan', 'pan', 1, 70),
  vibrato: mod('Vibrato', 'vibrato', 5, 22),
  guitarAmp: { label: 'Guitar amplifier', kind: 'amp', controls: {
    drive: ['Drive', 28, 0, 100, 1], bass: ['Bass dB', 0, -18, 18, 0.1], mid: ['Mid dB', 0, -18, 18, 0.1],
    treble: ['Treble dB', 0, -18, 18, 0.1], gain: ['Output dB', -3, -24, 12, 0.1],
  } },
  guitarCab: { label: 'Guitar cabinet', kind: 'cabinet', controls: {
    low: ['Low cut', 85, 20, 450, 1], high: ['High cut', 5200, 800, 14000, 1],
    frequency: ['Presence Hz', 2100, 500, 6000, 1], presence: ['Presence dB', 1, -12, 12, 0.1],
  } },
  amplitude: { label: 'Gain', kind: 'gain', controls: { gain: ['Gain dB', 0, -36, 18, 0.1] } },
}

export const presets = {
  'Vocal clarity': ['highpass', 'compressor', 'deesser', 'plate'],
  'Spacious keys': ['chorus', 'hall'],
  'Bass drive': ['compressor', 'saturation', 'lowShelf'],
  'Guitar ambience': ['overdrive', 'slapback', 'room'],
  'Rhythm texture': ['bitcrush', 'bandpass', 'tremolo'],
}

export function newEffect(type) {
  return { type, bypass: false, params: Object.fromEntries(Object.entries(effects[type].controls).map(([name, [, value]]) => [name, value])) }
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const db = value => 10 ** (value / 20)
export const projectEnd = project => project.tracks.reduce((end, track) =>
  track.clips.reduce((e, clip) => Math.max(e, clip.beat + clip.length), end), 0)

function controlValues(effect, spec) {
  return Object.fromEntries(Object.entries(spec.controls).map(([key, [, fallback, min, max]]) =>
    [key, clamp(effect.params[key] ?? fallback, min, max)]))
}

function noise(index) {
  const value = Math.imul(index + 7919, 1597334677) ^ Math.imul(index + 17, 3812015801)
  return ((Math.imul(value ^ (value >>> 16), 2246822519) >>> 0) / 2147483648) - 1
}

function wetDry(ctx, input, wetOutput, mix) {
  const mixNode = ctx.createGain()
  const dry = ctx.createGain(), wet = ctx.createGain()
  dry.gain.value = 1 - mix / 100
  wet.gain.value = mix / 100
  input.connect(dry).connect(mixNode)
  wetOutput.connect(wet).connect(mixNode)
  return mixNode
}

function effectOutput(ctx, input, effect, when, stop, sources) {
  if (!Object.hasOwn(effects, effect.type)) return input
  const spec = effects[effect.type]
  if (effect.bypass) return input
  const p = controlValues(effect, spec)
  if (['three-band', 'cabinet', 'amp'].includes(spec.kind)) {
    const eq = (source, type, frequency, gain) => {
      const node = ctx.createBiquadFilter()
      node.type = type
      node.frequency.value = Math.min(frequency, ctx.sampleRate * 0.49)
      node.gain.value = gain
      node.Q.value = 0.8
      return source.connect(node)
    }
    if (spec.kind === 'cabinet') {
      return eq(eq(eq(input, 'highpass', p.low, 0), 'peaking', p.frequency, p.presence), 'lowpass', p.high, 0)
    }
    let signal = eq(eq(eq(input, 'lowshelf', 220, p.bass), 'peaking', p.frequency ?? 850, p.mid), 'highshelf', 4200, p.treble)
    if (spec.kind === 'amp') {
      signal = effectOutput(ctx, signal, { type: 'overdrive', params: { drive: p.drive, mix: 100 } }, when, stop, sources)
      signal = eq(eq(signal, 'highpass', 64, 0), 'lowpass', 6700, 0)
      const gain = ctx.createGain()
      gain.gain.value = db(p.gain)
      signal.connect(gain)
      return gain
    }
    return signal
  }
  if (spec.kind === 'filter') {
    const node = ctx.createBiquadFilter()
    node.type = spec.filterType
    node.frequency.value = Math.min(p.frequency, ctx.sampleRate * 0.49)
    node.Q.value = p.q ?? 0.7
    node.gain.value = p.gain ?? 0
    return input.connect(node)
  }
  if (spec.kind === 'gain') {
    const node = ctx.createGain()
    node.gain.value = db(p.gain)
    return input.connect(node)
  }
  if (spec.kind === 'compressor' || spec.kind === 'deesser') {
    const node = ctx.createDynamicsCompressor()
    node.threshold.value = p.threshold
    node.ratio.value = p.ratio ?? 8
    node.attack.value = (p.attack ?? 1) / 1000
    node.release.value = (p.release ?? 75) / 1000
    node.knee.value = p.ratio === 20 ? 0 : 8
    if (spec.kind === 'compressor') return input.connect(node)
    const high = ctx.createBiquadFilter(), low = ctx.createBiquadFilter(), output = ctx.createGain()
    high.type = 'highpass'
    low.type = 'lowpass'
    high.frequency.value = low.frequency.value = p.frequency
    high.Q.value = low.Q.value = Math.SQRT1_2
    input.connect(low).connect(output)
    input.connect(high).connect(node).connect(output)
    return output
  }
  if (spec.kind === 'delay') {
    const node = ctx.createDelay(2), feedback = ctx.createGain()
    node.delayTime.value = p.time / 1000
    feedback.gain.value = p.feedback / 100
    input.connect(node).connect(feedback).connect(node)
    return wetDry(ctx, input, node, p.mix)
  }
  if (spec.kind === 'reverb') {
    const node = ctx.createConvolver()
    const impulse = ctx.createBuffer(2, Math.ceil(p.decay * ctx.sampleRate), ctx.sampleRate)
    for (let channel = 0; channel < 2; channel++) {
      const samples = impulse.getChannelData(channel)
      for (let i = 0; i < samples.length; i++) samples[i] = noise(i + channel * samples.length) * (1 - i / samples.length) ** 2.8
    }
    node.buffer = impulse
    input.connect(node)
    return wetDry(ctx, input, node, p.mix)
  }
  if (['chorus', 'flanger', 'phaser', 'tremolo', 'pan', 'vibrato'].includes(spec.kind)) {
    const lfo = ctx.createOscillator(), amount = ctx.createGain()
    lfo.frequency.value = p.rate
    lfo.connect(amount)
    let node, parameter
    if (spec.kind === 'pan') {
      node = ctx.createStereoPanner()
      amount.gain.value = p.depth / 100
      parameter = node.pan
    } else if (spec.kind === 'tremolo') {
      node = ctx.createGain()
      amount.gain.value = p.depth / 200
      node.gain.value = 1 - amount.gain.value
      parameter = node.gain
    } else if (spec.kind === 'phaser') {
      node = ctx.createBiquadFilter()
      node.type = 'allpass'
      node.frequency.value = 1300
      node.Q.value = 1.7
      amount.gain.value = p.depth * 11
      parameter = node.frequency
    } else {
      node = ctx.createDelay(0.1)
      const delay = spec.kind === 'chorus' ? 0.017 : spec.kind === 'vibrato' ? 0.009 : 0.004
      node.delayTime.value = delay
      amount.gain.value = delay * p.depth / 125
      parameter = node.delayTime
    }
    amount.connect(parameter)
    input.connect(node)
    lfo.start(when)
    lfo.stop(stop)
    sources.push(lfo)
    return wetDry(ctx, input, node, spec.kind === 'vibrato' ? 100 : p.mix)
  }
  const node = ctx.createWaveShaper()
  const curve = new Float32Array(4097)
  for (let i = 0; i < curve.length; i++) {
    const x = i / 2048 - 1
    if (spec.kind === 'gate') curve[i] = x * clamp((Math.abs(x) - db(p.threshold)) / db(p.threshold), 0, 1)
    else if (spec.kind === 'quantize') {
      const steps = 2 ** (12 - p.drive * 0.10)
      curve[i] = Math.round(x * steps) / steps
    } else if (spec.kind === 'distortion') curve[i] = clamp(x * (1 + p.drive / 8), -1, 1)
    else curve[i] = Math.tanh(x * (1 + p.drive / 14)) / Math.tanh(1 + p.drive / 14)
  }
  node.curve = curve
  input.connect(node)
  return wetDry(ctx, input, node, p.mix ?? 100)
}

const voiceSettings = {
  keys: ['triangle', 0.009, 0.24, 2700],
  piano: ['triangle', 0.005, 0.47, 3400],
  bass: ['sawtooth', 0.011, 0.12, 560],
  lead: ['sawtooth', 0.018, 0.16, 2400],
  pad: ['sine', 0.18, 0.4, 2900],
  organ: ['square', 0.012, 0.09, 1500],
  pluck: ['triangle', 0.003, 0.078, 5200],
}

function percussion(ctx, target, pitch, velocity, at, sources) {
  const duration = pitch < 37 ? 0.24 : pitch < 42 ? 0.15 : 0.08
  const level = ctx.createGain()
  level.gain.setValueAtTime(velocity * 0.3, at)
  level.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  level.connect(target)
  if (pitch < 37) {
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(140, at)
    osc.frequency.exponentialRampToValueAtTime(43, at + 0.11)
    osc.connect(level)
    osc.start(at)
    osc.stop(at + duration)
    sources?.push(osc)
    return
  }
  const sample = ctx.createBuffer(1, Math.ceil(duration * ctx.sampleRate), ctx.sampleRate)
  const data = sample.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = noise(i)
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
  filter.type = pitch < 42 ? 'bandpass' : 'highpass'
  filter.frequency.value = pitch < 42 ? 1800 : 6900
  source.buffer = sample
  source.connect(filter).connect(level)
  source.start(at)
  sources?.push(source)
}

export function noteSound(ctx, target, instrument, pitch, velocity, at, duration, sources) {
  if (velocity <= 0 || duration <= 0) return
  if (instrument === 'drums') {
    percussion(ctx, target, pitch, velocity, at, sources)
    return
  }
  const [shape, attack, release, cutoff] = voiceSettings[instrument] ?? voiceSettings.keys
  const frequency = 440 * 2 ** ((pitch - 69) / 12)
  const env = ctx.createGain(), filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = cutoff
  filter.connect(env).connect(target)
  const peak = Math.max(0.0002, velocity * 0.24)
  const attackEnd = at + Math.min(duration / 3, attack)
  const sustainEnd = at + duration
  env.gain.setValueAtTime(0.0001, at)
  env.gain.exponentialRampToValueAtTime(peak, attackEnd)
  env.gain.exponentialRampToValueAtTime(peak * (instrument === 'piano' || instrument === 'pluck' ? 0.13 : 0.68), sustainEnd)
  env.gain.exponentialRampToValueAtTime(0.0001, sustainEnd + release)
  const osc = ctx.createOscillator()
  osc.type = shape
  osc.frequency.value = frequency
  osc.connect(filter)
  osc.start(at)
  osc.stop(sustainEnd + release)
  sources?.push(osc)
  if (['keys', 'piano', 'pad', 'organ'].includes(instrument)) {
    const partial = ctx.createOscillator(), gain = ctx.createGain()
    partial.type = 'sine'
    partial.frequency.value = frequency * (instrument === 'pad' ? 1.005 : 2)
    gain.gain.value = instrument === 'pad' ? 0.55 : 0.21
    partial.connect(gain).connect(filter)
    partial.start(at)
    partial.stop(sustainEnd + release)
    sources?.push(partial)
  }
}

function automate(param, parameter, fallback, points, beat, until, seconds, start) {
  const sorted = points.filter(point => point.parameter === parameter).sort((a, b) => a.beat - b.beat)
  let initial = { beat: 0, value: fallback }, next
  for (const point of sorted) {
    if (point.beat > beat) {
      next = point
      break
    }
    initial = point
  }
  const value = next && next.beat > initial.beat ? initial.value + (next.value - initial.value) * ((beat - initial.beat) / (next.beat - initial.beat)) : initial.value
  param.setValueAtTime(value, start)
  let last = { beat, value }
  for (const point of sorted) {
    if (point.beat <= beat) continue
    if (point.beat > until) {
      if (last.beat < until) param.linearRampToValueAtTime(last.value + (point.value - last.value) * (until - last.beat) / (point.beat - last.beat), start + (until - beat) * seconds)
      break
    }
    param.linearRampToValueAtTime(point.value, start + (point.beat - beat) * seconds)
    last = point
  }
}

export function schedule(ctx, target, project, buffers, from, until, start, { click = false, tail = 2, onError } = {}) {
  const sources = []
  const processors = []
  const stopBanks = []
  const seconds = 60 / project.bpm
  const stop = start + (until - from) * seconds + tail
  const solo = project.tracks.some(track => track.solo)
  for (const track of project.tracks) {
    if (track.mute || (solo && !track.solo)) continue
    const input = ctx.createGain(), level = ctx.createGain(), pan = ctx.createStereoPanner()
    let chain = input
    const native = []
    const notes = []
    function connectNative() {
      if (!native.length) return
      const node = new AudioWorkletNode(ctx, 'studio-effects', {
        channelCount: 2, channelCountMode: 'explicit', outputChannelCount: [2],
        processorOptions: { compiledModule, effects: native.splice(0), bpm: project.bpm, finish: stop },
      })
      node.onprocessorerror = () => onError?.(new Error('Effects failed on ' + track.name))
      node.port.onmessage = event => onError?.(new Error(event.data))
      processors.push(node)
      chain = chain.connect(node)
    }
    for (const effect of track.effects) {
      if (effect.bypass) continue
      if (effects[effect.type]?.kind === 'native') {
        native.push(effect)
        if (native.length === 20) connectNative()
      } else {
        connectNative()
        chain = effectOutput(ctx, chain, effect, start, stop, sources)
      }
    }
    connectNative()
    chain.connect(level).connect(pan).connect(target)
    automate(level.gain, 'gain', track.gain, track.automation, from, until, seconds, start)
    automate(pan.pan, 'pan', track.pan, track.automation, from, until, seconds, start)
    for (const clip of track.clips) {
      const begin = Math.max(from, clip.beat), end = Math.min(until, clip.beat + clip.length)
      if (end <= begin) continue
      if (track.kind === 'audio') {
        const buffer = buffers.get(clip.media)
        if (!buffer) continue
        const offset = (clip.offset ?? 0) + (begin - clip.beat) * seconds
        const duration = Math.min((end - begin) * seconds, buffer.duration - offset)
        if (duration <= 0) continue
        const source = ctx.createBufferSource()
        source.buffer = buffer
        source.connect(input)
        source.start(start + (begin - from) * seconds, offset, duration)
        sources.push(source)
      } else {
        for (const note of clip.notes) {
          const noteIn = Math.max(begin, clip.beat + note.beat)
          const noteOut = Math.min(end, clip.beat + note.beat + note.length)
          if (noteOut <= noteIn) continue
          const at = start + (noteIn - from) * seconds
          const duration = (noteOut - noteIn) * seconds
          if (isBank(track.instrument)) notes.push({ pitch: note.pitch, velocity: note.velocity, at, duration })
          else noteSound(ctx, input, track.instrument, note.pitch, note.velocity, at, duration, sources)
        }
      }
    }
    if (notes.length) stopBanks.push(playBank(ctx, input, track.instrument, notes, stop, onError))
  }
  if (click) {
    for (let beat = Math.ceil(from); beat < until; beat++) {
      const at = start + (beat - from) * seconds
      const osc = ctx.createOscillator(), level = ctx.createGain()
      osc.frequency.value = beat % 4 ? 820 : 1320
      level.gain.setValueAtTime(0.10, at)
      level.gain.exponentialRampToValueAtTime(0.0001, at + 0.045)
      osc.connect(level).connect(target)
      osc.start(at)
      osc.stop(at + 0.055)
      sources.push(osc)
    }
  }
  return () => {
    for (const cancel of stopBanks) cancel()
    for (const node of processors) {
      node.port.postMessage('stop')
      node.disconnect()
    }
    for (const source of sources) {
      source.stop()
      source.disconnect()
    }
  }
}

export async function renderMix(project, buffers) {
  const end = projectEnd(project)
  if (end <= 0) throw new Error('Add a clip before exporting')
  const seconds = end * 60 / project.bpm
  const hasTail = project.tracks.some(track => track.effects.some(fx => !fx.bypass && (['delay', 'reverb'].includes(effects[fx.type]?.kind) || /delay|reverb|univerb/i.test(fx.type))))
  const tail = hasTail ? 6 : 0.45
  if (seconds > 20 * 60) throw new Error('WAV export supports up to 20 minutes')
  const ctx = new OfflineAudioContext(2, Math.ceil((seconds + tail) * 44100), 44100)
  await prepareEffects(ctx, project)
  let failure
  schedule(ctx, ctx.destination, project, buffers, 0, end, 0, { tail, onError: error => { failure = error } })
  const rendered = await ctx.startRendering()
  if (failure) throw failure
  return waveFile(rendered)
}

