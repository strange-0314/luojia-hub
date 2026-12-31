export type SoundId = 'rain' | 'pink' | 'waves' | 'cafe'

interface Channel {
  gain: GainNode
  stop: () => void
}

export class SoundscapeEngine {
  private ctx: AudioContext | null = null
  private channels = new Map<SoundId, Channel>()

  async ensure(): Promise<AudioContext> {
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) throw new Error('当前浏览器不支持 Web Audio')
      this.ctx = new Ctor()
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume()
    return this.ctx
  }

  isPlaying(id: SoundId): boolean {
    return this.channels.has(id)
  }

  async setPlaying(id: SoundId, on: boolean, volume: number): Promise<void> {
    if (on) await this.start(id, volume)
    else this.stop(id)
  }

  setVolume(id: SoundId, volume: number): void {
    const channel = this.channels.get(id)
    if (channel) channel.gain.gain.value = clampVol(volume)
  }

  async start(id: SoundId, volume: number): Promise<void> {
    const ctx = await this.ensure()
    this.stop(id)
    const gain = ctx.createGain()
    gain.gain.value = clampVol(volume)
    gain.connect(ctx.destination)

    let stop: () => void
    if (id === 'rain') stop = startRain(ctx, gain)
    else if (id === 'pink') stop = startPink(ctx, gain)
    else if (id === 'waves') stop = startWaves(ctx, gain)
    else stop = startCafe(ctx, gain)

    this.channels.set(id, { gain, stop })
  }

  stop(id: SoundId): void {
    const channel = this.channels.get(id)
    if (!channel) return
    channel.stop()
    channel.gain.disconnect()
    this.channels.delete(id)
  }

  stopAll(): void {
    for (const id of [...this.channels.keys()]) this.stop(id)
  }
}

function clampVol(v: number): number {
  return Math.min(1, Math.max(0, v))
}

function noiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
  return buffer
}

function loopNoise(ctx: AudioContext, dest: AudioNode): { src: AudioBufferSourceNode; stop: () => void } {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 3)
  src.loop = true
  src.connect(dest)
  src.start()
  return {
    src,
    stop: () => {
      try {
        src.stop()
      } catch {
        /* already stopped */
      }
      src.disconnect()
    },
  }
}

function startRain(ctx: AudioContext, dest: AudioNode): () => void {
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1800
  filter.Q.value = 0.6
  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 600
  filter.connect(hp)
  hp.connect(dest)
  const noise = loopNoise(ctx, filter)
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.15
  lfoGain.gain.value = 400
  lfo.connect(lfoGain)
  lfoGain.connect(filter.frequency)
  lfo.start()
  return () => {
    noise.stop()
    lfo.stop()
    lfo.disconnect()
    filter.disconnect()
    hp.disconnect()
  }
}

function startPink(ctx: AudioContext, dest: AudioNode): () => void {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.loop = true
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2400
  src.connect(lp)
  lp.connect(dest)
  src.start()
  return () => {
    try {
      src.stop()
    } catch {
      /* already stopped */
    }
    src.disconnect()
    lp.disconnect()
  }
}

function startWaves(ctx: AudioContext, dest: AudioNode): () => void {
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 500
  const swell = ctx.createGain()
  swell.gain.value = 0.35
  lp.connect(swell)
  swell.connect(dest)
  const noise = loopNoise(ctx, lp)
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.08
  lfoGain.gain.value = 0.28
  lfo.connect(lfoGain)
  lfoGain.connect(swell.gain)
  lfo.start()
  return () => {
    noise.stop()
    lfo.stop()
    lfo.disconnect()
    lp.disconnect()
    swell.disconnect()
  }
}

function startCafe(ctx: AudioContext, dest: AudioNode): () => void {
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 280
  lp.connect(dest)
  const noise = loopNoise(ctx, lp)
  const hum = ctx.createOscillator()
  const humGain = ctx.createGain()
  hum.type = 'sine'
  hum.frequency.value = 92
  humGain.gain.value = 0.04
  hum.connect(humGain)
  humGain.connect(dest)
  hum.start()

  let timer = 0
  const clink = () => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.value = 1800 + Math.random() * 900
    g.gain.value = 0.0001
    osc.connect(g)
    g.connect(dest)
    const t = ctx.currentTime
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    osc.start(t)
    osc.stop(t + 0.2)
    timer = window.setTimeout(clink, 1800 + Math.random() * 3200)
  }
  timer = window.setTimeout(clink, 1200)

  return () => {
    noise.stop()
    hum.stop()
    hum.disconnect()
    lp.disconnect()
    window.clearTimeout(timer)
  }
}

export const soundscape = new SoundscapeEngine()
