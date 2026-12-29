// Tap-along timing, at #sync on the live site. Tap as each row is said; the
// result can be tried at once and copied into songs.js. For a draft, the first
// tap marks roughly where the line is; the clip then replays from there.
import * as records from './records.js'

const $ = s => document.querySelector(s)
const said = s => [...s.open, ...s.end]

export function createSync(songs, { look, watch }) {
  const box = $('#sync'), list = box.querySelector('ol'), tap = $('#tap'), out = box.querySelector('textarea')
  let i = 0, taps = [], live = false, lost = false

  const show = () => {
    const rows = said(songs[i])
    list.replaceChildren(...rows.map((r, k) => {
      const li = document.createElement('li')
      li.textContent = r + (taps[k] === undefined ? '' : `  ${taps[k].toFixed(2)}`)
      li.className = k < taps.length ? 'done' : k === taps.length ? 'next' : ''
      return li
    }))
    tap.textContent = !live ? (lost ? 'Play, then listen for the line' : 'Play the clip') : lost ? `Tap when you hear “${songs[i].open.join(' ').toLowerCase()}”` : taps.length < rows.length ? `Tap on “${rows[taps.length].toLowerCase()}”` : 'Got it. Tap to redo'
  }

  function start() {
    taps = []; live = false; show()
    tap.textContent = 'Loading'
    records.cue(songs[i].clip, ok => { live = ok; ok ? show() : tap.textContent = 'This clip would not load' }, () => { tap.textContent = 'Tap the video to play it' })
  }

  // a new object, so a player parked at the old spot is not reused
  function move(by) {
    songs[i].clip = { ...songs[i].clip, at: Math.max(records.LEAD, songs[i].clip.at + by) }
    start()
  }

  function press() {
    const s = songs[i], rows = said(s)
    if (live && lost) { lost = false; s.draft = false; move(records.time() - 2.2 - s.clip.at); return }
    if (!live || taps.length === rows.length) return start()
    taps.push(Math.max(0, records.time() - s.clip.at))
    if (taps.length === rows.length) {
      const n = s.open.length
      // start the clip just before the first word, wherever that turned out to be
      const slack = taps[0] - .1
      if (slack > .5) { s.clip = { ...s.clip, at: s.clip.at + slack }; taps = taps.map(t => t - slack) }
      s.cues = { open: taps.slice(0, n), end: taps.slice(n) }
      out.value = songs.filter(s => !s.draft).map(s => `${s.id}: at ${s.clip.at.toFixed(1)} | open ${s.cues.open.map(t => t.toFixed(2)).join(', ')} | end ${s.cues.end.map(t => t.toFixed(2)).join(', ')}`).join('\n')
    }
    show()
  }

  function go(k) {
    records.cancel()
    i = (k + songs.length) % songs.length; taps = []; live = false; lost = !!songs[i].draft
    look(i); show()
  }

  tap.addEventListener('pointerdown', press)
  tap.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press() } })
  $('#sync-move').addEventListener('click', e => { if (e.target.dataset.by) move(+e.target.dataset.by) })
  $('#sync-next').addEventListener('click', () => go(i + 1))
  $('#sync-watch').addEventListener('click', () => watch(i))
  $('#sync-copy').addEventListener('click', async e => {
    out.select()
    try { await navigator.clipboard.writeText(out.value); e.target.textContent = 'Copied' } catch { e.target.textContent = 'Select and copy' }
  })
  return { open: go }
}
