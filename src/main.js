import '@fontsource-variable/anybody/wdth.css'
import './style.css'
import gsap from 'gsap'
import { songs, drafts } from './songs.js'
import { createBackground } from './background.js'
import { fitBlock } from './type.js'
import { buildScene, PRE } from './scenes.js'
import { createTree } from './tree.js'
import { createFamily } from './family.js'
import * as beat from './beat.js'
import * as records from './records.js'
import { createSync } from './sync.js'

const all = [...songs, ...drafts] // drafts can only be played from #sync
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

const family = createFamily($('family'), songs, {
  drafts,
  still,
  look: n => { bg.look(n, .9); if (n.song !== undefined) now = n.song },
  onPlay: i => play(i)
})

function credit(i) {
  const s = all[i]
  now = i
  $('song').textContent = s.title
  $('who').textContent = `${s.artist}, ${s.year}`
  $('credit').href = `https://www.youtube.com/watch?v=${s.clip.id}&t=${Math.floor(s.clip.at)}s`
}

// Playing or pausing the video itself plays or pauses the whole cut.
records.onTouch(on => { if (mode === 'cut' && clip && paused === on) setPaused(!on) })

function setMode(m) {
  mode = m
  document.body.className = m
  document.body.classList.toggle('video', sound === 'records' && (m === 'cut' || m === 'sync' || (m === 'intro' && invited)))
  $('sync').hidden = m !== 'sync'
  $('intro').hidden = m !== 'intro'
  bg.wall(m === 'intro')
  if (m !== 'cut') bg.cover(-1)
  $('tree').hidden = m !== 'tree'
  $('family').hidden = m !== 'family'
  for (const b of $('views').children) {
    b.classList.toggle('on', b.dataset.view === m)
    b.setAttribute('aria-pressed', b.dataset.view === m)
  }
}

let waiting = null, invited = false
function setPaused(p) {
  if (!p && waiting !== null) return play(waiting)
  paused = p
  $('play').textContent = p ? 'Play' : 'Pause'
  if (!clip) tl?.paused(p) // with a record on, follow() runs the type
  else if (p) tl?.pause()
  p ? beat.suspend() : beat.resume()
  if (clip) p ? records.halt() : records.go()
}

// Keeps the type on the video's own clock, through late starts and stalls.
let rolling = false, since = 0
gsap.ticker.add(() => {
  if (!clip || paused || mode !== 'cut' || !tl || tl.progress() === 1) return
  const t = records.time() - all[now].clip.at + PRE
  const near = t > -3 && t < tl.duration() + 1 // else the player still reports the last clip
  if (!rolling) {
    if (near ? t < 0 : performance.now() - since < 1500) return
    rolling = true
    tl.play(near ? t : 0)
  }
  if (tl.paused()) tl.play()
  const off = near ? t - tl.time() : 0
  if (off > .4) tl.time(Math.min(t, tl.duration() - .01))
  else tl.timeScale(gsap.utils.clamp(.001, 3, 1 + off * 5))
})

function play(i) {
  beat.unlock()
  tl?.kill()
  setMode('cut'); credit(i)
  const s = all[i]
  $('live').textContent = `${s.title}, ${s.artist}, ${s.year}: ${s.open.join(' ')} ${s.end.join(' ')}`.toLowerCase()
  bg.look(s, .35); bg.cover(i)
  tl = buildScene($('stage'), s, { still, sung: sound === 'records' })
  fills.forEach((f, k) => gsap.set(f, { scaleX: k < i ? 1 : 0 }))
  if (fills[i]) tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: tl.duration(), ease: 'none' }, 0)
  if (!still) {
    tl.fromTo(bg.state, { burst: 1 }, { burst: 0, duration: .7, ease: 'expo.out' }, 0)
    const kicks = sound === 'records' ? [...s.cues.open, ...s.cues.end] : [0, 1.75, 2.5, 4, 5.5, 6.5].map(b => b * beat.BEAT)
    for (const k of kicks) tl.fromTo(bg.state, { kick: 1 }, { kick: 0, duration: .35, ease: 'power2.out', immediateRender: false }, k + PRE)
  }
  const next = i + 1 < songs.length ? i + 1 : 0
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
    if (!ok) beat.playBars(i, PRE) // no record available: keep the cut moving on the beat
    if (sound === 'records') records.warm(songs[next].clip)
    if (paused) records.halt()
    rolling = false; since = performance.now()
    if (!ok) tl.paused(paused)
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

// Stops the supercut and opens one of the views for exploring.
function explore(view) {
  hold()
  take++; clearTimeout(drop); unwait?.(); records.cancel(); clip = false
  tl?.kill(); tl = null
  beat.stop(); $('stage').replaceChildren()
  setMode(view)
  if (view === 'tree') { tree.draw(); tree.show(now) } else { family.wide(); family.draw(); bg.look(all[now], .9) }
}

const count = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five'][songs.length] || songs.length
function showIntro() {
  setMode('intro'); $('start').hidden = invited
  $('intro').querySelector('p').textContent = `${count} songs. One phrase. ${invited ? 'Tap the video to start.' : 'Everybody finishes it differently.'}`
  bg.look(songs[0], .01)
  document.documentElement.style.setProperty('--foot', $('intro').offsetHeight + 'px')
  const s = $('stage'), b = document.createElement('div')
  b.className = 'block'; s.replaceChildren(b)
  const rows = fitBlock(b, ["LIFE'S", 'A BITCH'], s.clientWidth, s.clientHeight)
  if (!still) gsap.from(rows, { yPercent: 40, autoAlpha: 0, filter: 'blur(30px)', duration: 1.1, stagger: .12, ease: 'expo.out' })
}

$('start').addEventListener('click', () => play(0))
$('play').addEventListener('click', () => setPaused(!paused))
$('views').addEventListener('click', e => {
  const v = e.target.dataset.view
  if (v && v !== mode) v === 'cut' ? play(now) : explore(v)
})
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
    else if (mode === 'family') family.draw()
    else if (mode === 'intro') showIntro()
    else { const p = paused; play(now); if (p) setPaused(true) }
  }, 200)
})

const sync = createSync(all, {
  look: i => { bg.look(all[i]); credit(i) },
  watch: i => { history.replaceState(null, '', location.pathname); play(i) }
})
function route() {
  if (location.hash !== '#sync' || !records.available) return mode === 'sync' && showIntro()
  take++; tl?.kill(); tl = null; clip = false; hold(); beat.stop(); $('stage').replaceChildren()
  sound = 'records'; label(); setMode('sync'); sync.open(now)
}
addEventListener('hashchange', route)

document.fonts.load('900 100px "Anybody Variable"').finally(() => {
  if (location.hash === '#sync' && records.available) return route()
  showIntro()
  bg.hang(songs)
  if (sound !== 'records') return
  if (!records.tapFirst) return records.warm(songs[0].clip)
  records.invite(songs[0].clip, () => { invited = false; if (mode === 'intro') play(0) })
    .then(ok => { if (ok && mode === 'intro') { invited = true; showIntro() } })
})

if (import.meta.env.DEV) window.__cut = { bg, get tl() { return tl }, get clip() { return clip }, records, songs: all, get now() { return now }, PRE, play, explore, family, seekSung: (i, dt) => { setPaused(true); tl.kill(); tl = buildScene($('stage'), songs[i], { still, sung: true }); tl.pause(songs[i].cues.end.at(-1) + PRE + dt) }, seek: t => { setPaused(true); tl.time(t) } }
