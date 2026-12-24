// Plays the actual moment from each record in a visible YouTube player.
// Preview builds run where YouTube is blocked, so they only have the beat.
export const available = import.meta.env.MODE !== 'preview'

let api, player, waiting, timer

const load = () => api ??= new Promise((ok, fail) => {
  window.onYouTubeIframeAPIReady = ok
  const s = document.createElement('script')
  s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fail
  document.head.append(s)
}).then(() => new Promise((ok, fail) => {
  player = new YT.Player('player', {
    width: '100%', height: '100%',
    playerVars: { playsinline: 1, controls: 0, rel: 0, origin: location.origin },
    events: {
      onReady: ok,
      onStateChange: e => { if (e.data === YT.PlayerState.PLAYING) settle(true) },
      onError: () => settle(false)
    }
  })
}))

function settle(ok) {
  clearTimeout(timer)
  const w = waiting
  waiting = null
  w?.(ok)
}

// Calls done(true) once the clip is audible, or done(false) if it cannot play.
export function cue({ id, at }, done) {
  settle(false)
  waiting = done
  timer = setTimeout(() => { halt(); settle(false) }, 6000)
  load().then(() => { if (waiting === done) player.loadVideoById({ videoId: id, startSeconds: at }) }, () => settle(false))
}
export function cancel() { waiting = null; clearTimeout(timer); halt() }
export const halt = () => player?.pauseVideo?.()
export const go = () => player?.playVideo?.()
