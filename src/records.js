// Plays the actual moment from each record, on two stacked YouTube players.
// While one is on air, the other loads the next clip muted and parks it at its
// start point, like a DJ cueing the second deck.
// Preview builds run where YouTube is blocked, so they only have the beat.
export const available = import.meta.env.MODE !== 'preview'

// Clips roll this many seconds before the line, so a slow start eats no words.
export const LEAD = .6

const PARK_MS = 2000, LOAD_MS = 9000
let api, decks = [], air = null, job = null
let solo = false // true once the browser refuses to start the second deck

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
      onStateChange: e => { if (e.data === YT.PlayerState.PLAYING) playing(d) },
      onError: () => { d.state = 'idle'; d.clip = null; if (job?.deck === d) finish(false) }
    }
  })
})))).then(d => { decks = d })

function playing(d) {
  if (job?.deck === d) {
    // some browsers start a clip and stop it again when it is unmuted: look twice
    const j = job
    setTimeout(() => {
      if (job !== j) return
      if (d.p.getPlayerState() === YT.PlayerState.PLAYING && !d.p.isMuted()) finish(true)
      else if (j.parked) { solo = true; direct() }
    }, 150)
  } else if (d.state === 'loading' || d.state === 'parked') {
    d.p.pauseVideo()
    if (d.state === 'loading') d.p.seekTo(d.clip.at - LEAD, true)
    d.state = 'parked'
  }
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
    decks.forEach(d => { d.el.style.zIndex = d === air ? 1 : 0 })
  } else { deck?.p.pauseVideo(); if (deck) { deck.state = 'idle'; deck.clip = null } }
  done(ok)
}

// Loads straight onto the deck that is already allowed to make sound.
function direct() {
  clearTimeout(job.timer)
  if (job.deck && job.deck !== air) { job.deck.p.pauseVideo(); job.deck.state = 'idle'; job.deck.clip = null }
  job.deck = air || decks[0]; job.parked = false
  job.timer = setTimeout(() => finish(false), LOAD_MS)
  put(job.deck, job.clip, false)
}

// Calls done(true) once the clip is audible, or done(false) if it cannot play.
export function cue(clip, done) {
  if (job) clearTimeout(job.timer)
  const j = job = { clip, done, deck: null, parked: false }
  j.timer = setTimeout(() => { if (job === j) finish(false) }, LOAD_MS)
  load().then(() => {
    if (job !== j) return
    const d = decks.find(d => d !== air && d.clip === clip && d.state === 'parked')
    if (!d) return direct()
    clearTimeout(j.timer)
    j.deck = d; j.parked = true
    j.timer = setTimeout(() => { solo = !!air; direct() }, PARK_MS)
    d.p.unMute(); d.p.playVideo()
  }, () => { if (job === j) finish(false) })
}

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
