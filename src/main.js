import '@fontsource-variable/anybody/wdth.css'
import './style.css'
import gsap from 'gsap'
import { songs } from './songs.js'
import { createBackground } from './background.js'
import { fitBlock } from './type.js'
import { buildScene, LENGTH } from './scenes.js'
import { createTree } from './tree.js'
import * as beat from './beat.js'

const $ = id => document.getElementById(id)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const bg = createBackground($('bg'), still)
let mode = 'intro', now = 0, tl, paused = false, sound = true

gsap.ticker.lagSmoothing(0) // stay on the audio clock after a slow frame

songs.forEach((s, i) => {
  const b = document.createElement('button')
  b.type = 'button'; b.setAttribute('aria-label', `${s.title}, ${s.artist}`)
  b.append(document.createElement('i')); b.addEventListener('click', () => play(i))
  $('ticks').append(b)
})
const fills = [...$('ticks').querySelectorAll('i')]

const tree = createTree($('tree'), songs, {
  onHover: i => { bg.look(songs[i]); credit(i) },
  onPick: i => play(i)
})

function credit(i) {
  const s = songs[i]
  now = i
  $('song').textContent = s.title
  $('who').textContent = `${s.artist}, ${s.year}`
  $('hear').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${s.artist} ${s.title}`)
}

function setMode(m) {
  mode = m
  document.body.className = m
  $('intro').hidden = m !== 'intro'
  $('tree').hidden = m !== 'tree'
  $('view').textContent = m === 'tree' ? 'Supercut' : 'Endings'
}

function setPaused(p) {
  paused = p
  $('play').textContent = p ? 'Play' : 'Pause'
  tl?.paused(p)
  p ? beat.suspend() : beat.resume()
}

function play(i) {
  beat.unlock()
  tl?.kill()
  setMode('cut'); credit(i)
  const s = songs[i]
  $('live').textContent = `${s.title}, ${s.artist}, ${s.year}: ${s.open.join(' ')} ${s.end.join(' ')}`.toLowerCase()
  bg.look(s, .35)
  tl = buildScene($('stage'), s, { still })
  fills.forEach((f, k) => gsap.set(f, { scaleX: k < i ? 1 : 0 }))
  tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: LENGTH, ease: 'none' }, 0)
  if (!still) {
    tl.fromTo(bg.state, { burst: 1 }, { burst: 0, duration: .7, ease: 'expo.out' }, 0)
    for (const b of [0, 1.75, 2.5, 4, 5.5, 6.5]) tl.fromTo(bg.state, { kick: 1 }, { kick: 0, duration: .4, ease: 'power2.out', immediateRender: false }, b * beat.BEAT)
  }
  tl.eventCallback('onComplete', () => play((i + 1) % songs.length))
  setPaused(false)
  beat.playBars(i)
  tl.play(0)
}

function showTree() {
  tl?.kill(); tl = null
  beat.stop(); $('stage').replaceChildren()
  setMode('tree'); tree.draw(); tree.activate(now)
}

function showIntro() {
  setMode('intro'); bg.look(songs[0], .01)
  const s = $('stage'), b = document.createElement('div')
  b.className = 'block'; s.replaceChildren(b)
  const rows = fitBlock(b, ["LIFE'S", 'A BITCH'], s.clientWidth, s.clientHeight)
  if (!still) gsap.from(rows, { yPercent: 40, autoAlpha: 0, filter: 'blur(30px)', duration: 1.1, stagger: .12, ease: 'expo.out' })
}

$('start').addEventListener('click', () => play(0))
$('play').addEventListener('click', () => setPaused(!paused))
$('view').addEventListener('click', () => mode === 'tree' ? play(now) : showTree())
$('sound').addEventListener('click', () => {
  sound = !sound; beat.setSound(sound)
  $('sound').textContent = sound ? 'Beat on' : 'Beat off'
  $('sound').setAttribute('aria-pressed', sound)
})
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || mode !== 'cut') return
  if (e.key === 'ArrowRight') play((now + 1) % songs.length)
  else if (e.key === 'ArrowLeft') play((now + songs.length - 1) % songs.length)
  else if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); setPaused(!paused) }
})
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'cut') setPaused(true) })

// Rows are fitted to the window, so a resize rebuilds the current view.
let timer, width = innerWidth, height = innerHeight
addEventListener('resize', () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (width === innerWidth && Math.abs(height - innerHeight) < 90) return // phone toolbars
    width = innerWidth; height = innerHeight
    if (mode === 'tree') tree.draw()
    else if (mode === 'intro') showIntro()
    else { const p = paused; play(now); if (p) setPaused(true) }
  }, 200)
})

document.fonts.load('900 100px "Anybody Variable"').finally(showIntro)

if (import.meta.env.DEV) window.__cut = { play, showTree, seek: t => { setPaused(true); tl.time(t) } }
