// Measure channels separately so out-of-phase content cannot cancel.
function profile(buffer) {
  const {sampleRate, numberOfChannels, length} = buffer
  const pole = hz => 1 - Math.exp(-2 * Math.PI * hz / sampleRate)
  const bass = pole(200), treble = pole(4000)
  const energy = [0, 0, 0]
  let total = 0, frames = 0
  // Distribute up to 120 half-second windows across the song.
  const block = Math.round(sampleRate / 2)
  const windows = Math.min(120, Math.ceil(length / block))
  for (let ch = 0; ch < numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch)
    for (let w = 0; w < windows; w++) {
      const start = Math.floor(w * length / windows)
      const end = Math.min(start + block, Math.floor((w + 1) * length / windows))
      let low = 0, upper = 0, power = 0, l = 0, m = 0, h = 0
      for (let i = start; i < end; i++) {
        const x = data[i]
        low += bass * (x - low)
        upper += treble * (x - upper)
        power += x * x
        l += low * low
        m += (upper - low) ** 2
        h += (x - upper) ** 2
      }
      if (power <= 1e-6 * (end - start)) continue
      total += power
      frames += end - start
      energy[0] += l
      energy[1] += m
      energy[2] += h
    }
  }
  if (!frames || !Number.isFinite(total)) throw Error('Choose a mix and reference with audible audio.')
  return {level: total / frames, bands: energy.map(x => Math.max(1e-6, x / total))}
}

export function compareAudio(mix, reference, preset) {
  const a = profile(mix), b = profile(reference)
  const clamp = x => Math.round(Math.max(-6, Math.min(6, x)) * 10) / 10
  // Apply half the measured difference, bounded by Studio's EQ range.
  const [lowFreqGain, midFreqGain, highFreqGain] =
    a.bands.map((power, index) => clamp(5 * Math.log10(b.bands[index] / power)))
  const inputGain = -4.5 + clamp(5 * Math.log10(b.level / a.level))
  return {preset, version:'0.4', intensity:50, inputGain, eqBypass:false,
    lowFreqGain, midFreqGain, highFreqGain}
}

export async function matchReference(render, reference, preset) {
  const blob = await render(() => {})
  const context = new OfflineAudioContext(2, 1, reference.sampleRate)
  return compareAudio(await context.decodeAudioData(await blob.arrayBuffer()), reference, preset)
}
