// Plays the actual moment from each record, on two stacked YouTube players.
// While one is on air, the other loads the next clip muted and parks it at its
// start point, like a DJ cueing the second deck.
// Preview builds run where YouTube is blocked, so they only have the beat.
export const available = import.meta.env.MODE !== 'preview'

// Clips roll this many seconds before the line, so a slow start eats no words.
export const LEAD = .6

const PARK_MS = 2000, LOAD_MS = 9000
let api, decks = [], air = null, job = null
// Safari only starts sound from a tap on the video itself, so there the first
// video is the start button, and one deck does all the work.
export const tapFirst = available && /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)
let solo = tapFirst // also true once another browser refuses to start the second deck
let begin = null
let hear = () => {} // told when someone plays or pauses the video itself
export const onTouch = fn => { hear = fn }

const load = () => api ??= new Promise((ok, fail) => {
  window.onYouTubeIframeAPIReady = ok
  const s = document.createElement('script')
  s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fail
  document.head.append(s)
}).then(() => Promise.all(['deck-a', 'deck-b'].map(id => new Promise(ok => {
  const d = { clip: null, state: 'idle' }
  d.p = new YT.Player(id, {
    width: '100%', height: '100%',
    playerVars: { playsinline: 1, controls: 0, rel: 0, origin: location.origin },
    events: {
      onReady: () => { d.el = d.p.getIframe(); ok(d) },
      onStateChange: e => {
        if (e.data === YT.PlayerState.PLAYING) playing(d)
        else if (e.data === YT.PlayerState.PAUSED && d === air && !job) hear(false)
      },
      onAutoplayBlocked: () => { if (job?.deck === d) refused() },
      onError: () => { d.state = 'idle'; d.clip = null; if (job?.deck === d) finish(false) }
    }
  })
})))).then(d => { decks = d })

function playing(d) {
  if (d.state === 'invited') {
    air = d; d.state = 'air'
    if (!job) return begin?.()
  }
  if (job?.deck === d) {
    // some browsers start a clip and stop it again when it is unmuted: look twice
    const j = job
    setTimeout(() => {
      if (job !== j) return
      if (d.p.getPlayerState() === YT.PlayerState.PLAYING && !d.p.isMuted()) finish(true)
      else refused()
    }, 150)
  } else if (d.state === 'loading' || d.state === 'parked') {
    d.p.pauseVideo()
    if (d.state === 'loading') d.p.seekTo(d.clip.at - LEAD, true)
    d.state = 'parked'
  } else if (d === air) hear(true)
}

// The browser wants a tap. A parked deck gets one more go on the deck that has
// already played; after that, bring the video forward and wait for the person.
function refused() {
  if (job.parked) { solo = true; return direct() }
  clearTimeout(job.timer)
  front(job.deck)
  // cueing swaps an endless spinner for the thumbnail and its play button
  job.deck.p.cueVideoById({ videoId: job.clip.id, startSeconds: job.clip.at - LEAD })
  job.stalled()
}
const front = top => decks.forEach(d => { d.el.style.zIndex = d === top ? 1 : 0 })

function watch(since = performance.now()) {
  const j = job
  j.timer = setTimeout(() => {
    if (job !== j) return
    const busy = j.deck.p.getPlayerState() === YT.PlayerState.BUFFERING
    busy && performance.now() - since < LOAD_MS ? watch(since) : refused()
  }, 2500)
}

function put(d, clip, muted) {
  d.clip = clip; d.state = 'loading'
  muted ? d.p.mute() : d.p.unMute()
  d.p.loadVideoById({ videoId: clip.id, startSeconds: clip.at - LEAD })
}

function finish(ok) {
  clearTimeout(job.timer)
  const { deck, done } = job
  job = null
  if (ok) {
    if (air && air !== deck) { air.p.pauseVideo(); air.state = 'idle'; air.clip = null }
    air = deck; air.state = 'air'
    front(air)
  } else { deck?.p.pauseVideo(); if (deck) { deck.state = 'idle'; deck.clip = null } }
  done(ok)
}

// Loads straight onto the deck that is already allowed to make sound.
function direct() {
  clearTimeout(job.timer)
  if (job.deck && job.deck !== air) { job.deck.p.pauseVideo(); job.deck.state = 'idle'; job.deck.clip = null }
  job.deck = air || decks[0]; job.parked = false
  put(job.deck, job.clip, false)
  watch()
}

// Calls done(true) once the clip is audible, or done(false) if it cannot play at
// all. Calls stalled() if it needs a tap; done(true) follows when it gets one.
export function cue(clip, done, stalled) {
  if (job) clearTimeout(job.timer)
  const j = job = { clip, done, stalled, deck: null, parked: false }
  j.timer = setTimeout(() => { if (job === j) finish(false) }, LOAD_MS)
  load().then(() => {
    if (job !== j) return
    if (air?.clip === clip && air.p.getPlayerState() === YT.PlayerState.PLAYING && air.p.getCurrentTime() < clip.at + .5) { j.deck = air; return finish(true) }
    const d = decks.find(d => d !== air && d.clip === clip && d.state === 'parked')
    if (!d) return direct()
    clearTimeout(j.timer)
    j.deck = d; j.parked = true
    j.timer = setTimeout(() => { if (job === j) refused() }, PARK_MS)
    d.p.unMute(); d.p.playVideo()
  }, () => { if (job === j) finish(false) })
}

// Shows a clip's thumbnail, waiting for a tap. start() runs when it plays.
export const invite = (clip, start) => load().then(() => {
  if (job || air) return false
  const d = decks[0]
  begin = start; d.clip = clip; d.state = 'invited'; front(d)
  d.p.cueVideoById({ videoId: clip.id, startSeconds: clip.at - LEAD })
  return true
}, () => false)

export const time = () => air?.p.getCurrentTime() ?? 0

// Gets a clip ready on the spare deck.
export function warm(clip) {
  if (solo || !available) return
  load().then(() => {
    const d = decks.find(d => d !== air && d !== job?.deck)
    if (d && d.clip !== clip) put(d, clip, true)
  }, () => {})
}

// Runs fn when the clip is parked, or after ms at most.
export function whenReady(clip, fn, ms) {
  const end = performance.now() + ms
  const look = () => {
    if (solo || performance.now() > end || decks.some(d => d.clip === clip && d.state === 'parked')) return fn()
    t = setTimeout(look, 80)
  }
  let t = setTimeout(look, 0)
  return () => clearTimeout(t)
}

export function cancel() { if (job) { clearTimeout(job.timer); job.deck?.p.pauseVideo(); if (job.deck) { job.deck.clip = null; job.deck.state = 'idle' } job = null } halt() }
export const halt = () => air?.p.pauseVideo()
export const go = () => air?.p.playVideo()
