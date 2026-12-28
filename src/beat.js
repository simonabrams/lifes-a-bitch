// A small original boom-bap loop, synthesised here. It stands in for the records.
export const BPM = 90, BEAT = 60 / BPM

let ctx, out, noise, bus, low, drive
let on = true

export function unlock() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  // iPhones mute Web Audio with the ring switch unless it is declared as playback
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch {}
  ctx = new AC()
  out = ctx.createGain(); out.gain.value = on ? .8 : 0
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -10; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12
  const trim = ctx.createGain(); trim.gain.value = .6 // the compressor adds make-up gain
  out.connect(limit); limit.connect(trim); trim.connect(ctx.destination)
  // soft clipping adds the overtones that let small speakers suggest the low end
  drive = ctx.createWaveShaper()
  drive.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 5) * .6)
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}
export const setSound = v => { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ctx.currentTime, .02) }
export const suspend = () => ctx?.suspend()
export const resume = () => ctx?.resume()
export function stop() { bus?.disconnect(); low?.disconnect(); drive?.disconnect(); bus = low = null }

function env(at, peak, len, to = bus) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.001, at + len)
  g.connect(to); return g
}
function tone(at, from, to, len, peak, type = 'sine', dest = bus) {
  const o = ctx.createOscillator()
  o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len * .4)
  o.connect(env(at, peak, len, dest)); o.start(at); o.stop(at + len)
}
function hiss(at, freq, len, peak, sweep) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter()
  s.buffer = noise; f.type = sweep ? 'bandpass' : 'highpass'; f.Q.value = sweep ? 5 : .7
  f.frequency.setValueAtTime(freq, at)
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, at + len)
  s.connect(f); f.connect(env(at, peak, len)); s.start(at, Math.random() * .5); s.stop(at + len)
}

// Schedules the two bars under one scene. n shifts the bass note per song.
export function playBars(n, delay = 0) {
  if (!ctx) return
  stop()
  bus = ctx.createGain(); bus.connect(out)
  low = ctx.createGain(); low.connect(drive); drive.connect(bus)
  const t0 = ctx.currentTime + .02 + delay, at = b => t0 + b * BEAT
  const root = [55, 49, 65.4, 43.7, 51.9][n % 5]
  hiss(t0, 900, .12, .9, 4200)                       // scratch in
  for (const b of [0, 1.75, 2.5, 4, 5.5, 6.5]) { tone(at(b), 170, 44, .32, .8, 'sine', low); hiss(at(b), 2500, .015, .35) }
  for (const b of [1, 3, 5, 7]) { hiss(at(b), 1100, .2, .9); tone(at(b), 330, 180, .13, .6, 'triangle') }
  for (let i = 0; i < 16; i++) hiss(at(i / 2 + (i % 2 ? .07 : 0)), 8000, .045, i % 2 ? .22 : .38)
  for (const [b, k] of [[0, 1], [1.75, 1], [2.5, 1.189], [4, 1], [5.5, 1.335], [6.5, 1.189]]) tone(at(b), root * k * 1.02, root * k, .55, .35, 'triangle', low)
  // minor seventh stab, up where every speaker can reach it
  for (const b of [0, 3.5, 4, 6.75]) for (const k of [4, 4.757, 5.993, 7.127]) tone(at(b), root * k, root * k, b % 4 ? .3 : .9, .13, 'sawtooth')
  hiss(at(7.5), 4200, .2, .45, 600); hiss(at(7.75), 700, .14, .45, 3800)  // scratch out
}
