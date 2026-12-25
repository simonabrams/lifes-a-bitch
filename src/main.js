import '@fontsource-variable/anybody/wdth.css'
import './style.css'
import gsap from 'gsap'
import { songs } from './songs.js'
import { createBackground } from './background.js'
import { fitBlock } from './type.js'
import { buildScene, LENGTH } from './scenes.js'
import { createTree } from './tree.js'
import * as beat from './beat.js'
import * as records from './records.js'

const $ = id => document.getElementById(id)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const bg = createBackground($('bg'), still)
let mode = 'intro', now = 0, tl, paused = false
let sound = records.available ? 'records' : 'beat', clip = false, take = 0, drop, unwait
const sounds = { records: 'Records', beat: 'Beat', off: 'Muted' }

gsap.ticker.lagSmoothing(0) // stay on the audio clock after a slow frame

songs.forEach((s, i) => {
  const b = document.createElement('button')
  b.type = 'button'; b.setAttribute('aria-label', `${s.title}, ${s.artist}`)
  b.append(document.createElement('i')); b.addEventListener('click', () => play(i))
  $('ticks').append(b)
})
const fills = [...$('ticks').querySelectorAll('i')]

const tree = createTree($('tree'), songs, {
  onHover: i => { bg.look(songs[i]); credit(i); clearTimeout(drop); if (sound === 'records') drop = setTimeout(() => records.warm(songs[i].clip), 250) },
  onPick: i => play(i)
})

function credit(i) {
  const s = songs[i]
  now = i
  $('song').textContent = s.title
  $('who').textContent = `${s.artist}, ${s.year}`
  $('hear').href = `https://www.youtube.com/watch?v=${s.clip.id}&t=${Math.floor(s.clip.at)}s`
}

// Playing or pausing the video itself plays or pauses the whole cut.
records.onTouch(on => { if (mode === 'cut' && clip && paused === on) setPaused(!on) })

function setMode(m) {
  mode = m
  document.body.className = m
  document.body.classList.toggle('records', sound === 'records')
  $('intro').hidden = m !== 'intro'
  $('tree').hidden = m !== 'tree'
  $('view').textContent = m === 'tree' ? 'Supercut' : 'Endings'
}

let waiting = null
function setPaused(p) {
  if (!p && waiting !== null) return play(waiting)
  paused = p
  $('play').textContent = p ? 'Play' : 'Pause'
  tl?.paused(p)
  p ? beat.suspend() : beat.resume()
  if (clip) p ? records.halt() : records.go()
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
  const next = (i + 1) % songs.length
  tl.eventCallback('onComplete', () => {
    // let this record run on until the next one is ready
    if (clip) unwait = records.whenReady(songs[next].clip, () => { if (!paused) play(next); else waiting = next }, 6000)
    else play(next)
  })
  beat.stop(); hold(); clip = false; clearTimeout(drop); unwait?.(); waiting = null
  const id = ++take
  const roll = ok => {
    if (id !== take) return
    clearTimeout(drop); hold()
    clip = ok
    if (!ok) beat.playBars(i) // no record available: keep the cut moving on the beat
    if (sound === 'records') records.warm(songs[next].clip)
    if (paused) records.halt()
    // the clip opens just before the line, so hold the type for it
    drop = setTimeout(() => tl.paused(paused), ok ? (records.LEAD - .2) * 1000 : 0)
  }
  setPaused(false)
  tl.pause(0)
  if (sound !== 'records') return roll(false)
  if (!still) bg.state.burst = 1 // hold the scratch until the record drops
  drop = setTimeout(() => hold(s), 300) // skipped when the record is parked and ready
  records.cue(s.clip, roll, () => { if (id === take) { clearTimeout(drop); hold(s, 'Tap the video to play it') } })
}

// While a record loads, its year fills the screen.
function hold(song, text = '') {
  const w = $('wait')
  w.hidden = !song
  w.querySelector('p').textContent = text
  if (song) fitBlock(w.firstElementChild, [String(song.year)], w.clientWidth, w.clientHeight)
}

function showTree() {
  hold()
  take++; clearTimeout(drop); unwait?.(); records.cancel()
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
  const order = Object.keys(sounds).filter(k => k !== 'records' || records.available)
  const was = sound
  sound = order[(order.indexOf(sound) + 1) % order.length]
  label(); beat.setSound(sound !== 'off')
  // the player takes up room, so moving to or from records relays the scene
  if (was === 'records' || sound === 'records') { take++; records.cancel(); if (mode === 'cut') play(now) }
})
function label() {
  $('sound').textContent = sounds[sound]
  $('sound').setAttribute('aria-label', `Sound: ${sounds[sound]}. Change`)
}
label()
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || mode !== 'cut') return
  if (e.key === 'ArrowRight') play((now + 1) % songs.length)
  else if (e.key === 'ArrowLeft') play((now + songs.length - 1) % songs.length)
  else if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); setPaused(!paused) }
})
// a call or another app can interrupt audio; any tap brings it back
addEventListener('pointerup', () => { if (mode === 'cut' && !paused) beat.resume() })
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
if (sound === 'records') records.warm(songs[0].clip)

if (import.meta.env.DEV) window.__cut = { play, showTree, seek: t => { setPaused(true); tl.time(t) } }
