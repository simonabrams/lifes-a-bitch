// A small original boom-bap loop, synthesised here. It stands in for the records.
export const BPM = 90, BEAT = 60 / BPM

let ctx, out, noise, bus
let on = true

export function unlock() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  out = ctx.createGain(); out.gain.value = on ? .8 : 0; out.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}
export const setSound = v => { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ctx.currentTime, .02) }
export const suspend = () => ctx?.suspend()
export const resume = () => ctx?.resume()
export function stop() { bus?.disconnect(); bus = null }

function env(at, peak, len) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(.001, at + len)
  g.connect(bus); return g
}
function tone(at, from, to, len, peak, type = 'sine') {
  const o = ctx.createOscillator()
  o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len * .4)
  o.connect(env(at, peak, len)); o.start(at); o.stop(at + len)
}
function hiss(at, freq, len, peak, sweep) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter()
  s.buffer = noise; f.type = sweep ? 'bandpass' : 'highpass'; f.Q.value = sweep ? 5 : .7
  f.frequency.setValueAtTime(freq, at)
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, at + len)
  s.connect(f); f.connect(env(at, peak, len)); s.start(at, Math.random() * .5); s.stop(at + len)
}

// Schedules the two bars under one scene. n shifts the bass note per song.
export function playBars(n) {
  if (!ctx) return
  stop()
  bus = ctx.createGain(); bus.connect(out)
  const t0 = ctx.currentTime + .02, at = b => t0 + b * BEAT
  const root = [55, 49, 65.4, 43.7, 51.9][n % 5]
  hiss(t0, 900, .12, .5, 4200)                       // scratch in
  for (const b of [0, 1.75, 2.5, 4, 5.5, 6.5]) tone(at(b), 150, 42, .32, .9)
  for (const b of [1, 3, 5, 7]) { hiss(at(b), 1600, .17, .45); tone(at(b), 220, 150, .1, .3, 'triangle') }
  for (let i = 0; i < 16; i++) hiss(at(i / 2 + (i % 2 ? .07 : 0)), 8000, .045, i % 2 ? .09 : .15)
  for (const [b, k] of [[0, 1], [1.75, 1], [2.5, 1.189], [4, 1], [5.5, 1.335], [6.5, 1.189]]) tone(at(b), root * k * 1.02, root * k, .55, .4, 'triangle')
  hiss(at(7.5), 4200, .2, .45, 600); hiss(at(7.75), 700, .14, .45, 3800)  // scratch out
}
