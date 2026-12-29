// Type treatments. Each gets the fitted opening rows (a) and ending rows (b),
// and o / e: when each of those rows is said, in seconds from the start of the
// line. A row starts moving at its cue on this timeline and lands PRE later;
// the caller runs the timeline PRE ahead of the sound, so it lands on the word.
import gsap from 'gsap'
import { BEAT } from './beat.js'
import { fitBlock, css } from './type.js'

export const PRE = .16

const chars = r => r.querySelectorAll('.ch')
const block = (stage, cls = '') => {
  const el = document.createElement('div')
  el.className = 'block ' + cls; stage.append(el)
  return el
}
const hit = (tl, rows, at) => rows.forEach((r, i) =>
  tl.fromTo(r, { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: PRE, ease: 'power2.in' }, at[i]))

// Splits the last row into a top and a bottom half. Call it first, while
// nothing has been moved or hidden yet.
function halves(b, E) {
  const twin = E.cloneNode(true)
  E.after(twin)
  const top = b.at(-1), low = twin.lastElementChild
  top.style.clipPath = 'inset(-20% -100% 50% -100%)'
  low.style.clipPath = 'inset(50% -100% -20% -100%)'
  ;[...twin.children].slice(0, -1).forEach(r => { r.style.visibility = 'hidden' })
  return [top, low]
}

// z is when the last word has landed, L the end of the scene.
const fx = {
  // Rows slam in; the ending collapses flat.
  slam({ tl, a, b, o, e, L }) {
    hit(tl, a, o)
    tl.to(a, { scaleY: 0, duration: .12, ease: 'power3.in', transformOrigin: i => i ? '50% 100%' : '50% 0%' }, e[0] - .04)
    b.forEach((r, i) => tl.from(chars(r), { yPercent: i ? 130 : -130, scaleY: 2.4, autoAlpha: 0, duration: .3, stagger: .012, ease: 'expo.out' }, e[i] + .05))
    tl.to(b[1], { scaleY: .04, duration: .5, ease: 'expo.in', transformOrigin: '50% 100%' }, L - .5)
  },

  // The last line is cut in half and the halves separate.
  split({ tl, a, b, A, E, o, e, z, L }) {
    const [top, low] = halves(b, E)
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    b.forEach((r, i) => tl.from(r === top ? [r, low] : r, { xPercent: i % 2 ? 130 : -130, duration: .32, ease: 'expo.out' }, e[i] + .04))
    const cut = z + .35
    for (const [half, dir] of [[top, -1], [low, 1]]) {
      tl.to(half, { xPercent: 5 * dir, duration: .5, ease: 'expo.out' }, cut)
        .to(half, { xPercent: 9 * dir, duration: L - cut - .5, ease: 'none' }, cut + .5)
    }
  },

  // The opposite of split: two halves meet, and the whole thing swells.
  join({ tl, a, b, A, E, o, e, z, L }) {
    const [top, low] = halves(b, E)
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    b.slice(0, -1).forEach((r, i) => tl.from(r, { yPercent: 50, autoAlpha: 0, duration: .26, ease: 'expo.out' }, e[i] + .04))
    tl.fromTo(top, { xPercent: -120 }, { xPercent: 0, duration: PRE + .12, ease: 'power3.in' }, e.at(-1) - .12)
    tl.fromTo(low, { xPercent: 120 }, { xPercent: 0, duration: PRE + .12, ease: 'power3.in' }, e.at(-1) - .12)
    tl.fromTo([E, E.nextElementSibling], { scale: 1 }, { scale: .94, duration: .16, yoyo: true, repeat: 1, ease: 'power2.out' }, z)
    tl.to([E, E.nextElementSibling], { scale: .9, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, z + .6)
  },

  // Letters fall in, stack up, then drop out of the bottom.
  drop({ tl, a, b, A, o, e, L }) {
    hit(tl, a, o)
    tl.to(chars(A), { y: innerHeight * 1.5, rotation: i => (i * 47) % 60 - 30, duration: .4, stagger: .008, ease: 'power2.in' }, e[0] - .2)
    b.forEach((r, i) => tl.from(chars(r), { yPercent: -260, rotation: k => (k * 31) % 24 - 12, autoAlpha: 0, duration: .34, stagger: .014, ease: 'bounce.out' }, e[i]))
    b.forEach((r, i) => tl.to(chars(r), { y: innerHeight * 1.6, rotation: k => (k * 53) % 80 - 40, duration: .6, stagger: .012, ease: 'power2.in' }, L - .95 + (b.length - 1 - i) * .1))
  },

  // Rows pull open from nothing, then keep pushing outwards.
  stretch({ tl, a, b, A, E, o, e, z, L }) {
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    b.forEach((r, i) => tl.from(r, { scaleX: .02, transformOrigin: i % 2 ? '100% 50%' : '0% 50%', duration: .42, ease: 'expo.out' }, e[i] + .04))
    b.forEach((r, i) => tl.to(r, { scaleY: i === b.length - 1 ? 1.1 : .9, transformOrigin: '50% 100%', duration: .5, yoyo: true, repeat: 1, ease: 'expo.inOut' }, z + .4))
    tl.to(E, { scale: 1.05, duration: L - z, ease: 'power1.in' }, z)
  },

  // Letters will not stay in line.
  loose({ tl, a, b, A, o, e, z, L }) {
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    hit(tl, b, e)
    b.forEach((r, i) => chars(r).forEach((c, k) => {
      const n = i * 7 + k, side = n % 2 ? 1 : -1
      tl.to(c, { rotation: side * (6 + (n * 17) % 14), yPercent: side * ((n * 11) % 12), duration: .5, ease: 'elastic.out(1,.35)' }, z + .15 + (n * 7 % 10) * .03)
      tl.to(c, { rotation: -side * (14 + (n * 23) % 26), yPercent: -side * ((n * 13) % 30), xPercent: (n * 29) % 24 - 12, duration: .7, ease: 'elastic.out(1,.3)' }, z + 1 + (n * 3 % 10) * .04)
    }))
  },

  // Out of focus to sharp; a ripple runs through the letters.
  bloom({ tl, a, b, o, e, z }) {
    a.forEach((r, i) => tl.from(r, { filter: 'blur(40px)', autoAlpha: 0, scale: 1.1, duration: .3, ease: 'power2.out' }, o[i]))
    tl.to(a, { filter: 'blur(50px)', autoAlpha: 0, scale: 1.15, duration: .2, ease: 'power2.in' }, e[0] - .1)
    b.forEach((r, i) => {
      tl.from(r, { filter: 'blur(50px)', autoAlpha: 0, duration: .4, ease: 'power2.out' }, e[i])
      tl.from(chars(r), { yPercent: 26, scaleY: .55, transformOrigin: '50% 100%', duration: .9, stagger: .02, ease: 'elastic.out(1,.55)' }, e[i])
      tl.to(chars(r), { scaleY: .72, duration: .4, stagger: { each: .04, repeat: 1, yoyo: true }, ease: 'sine.inOut' }, z + 1 + i * .1)
    })
  },

  // The family picture: solid-colour relatives line up behind each word.
  echo({ tl, a, b, A, E, o, e, z, song }) {
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    for (let i = 1; i <= 5; i++) {
      const k = E.cloneNode(true), x = i * innerWidth * .028
      k.style.color = song.colors[i % 2 ? 0 : 1]; k.style.zIndex = -i; E.before(k)
      tl.set(k, { autoAlpha: 0 }, 0).set(k, { autoAlpha: 1 }, z)
      tl.fromTo(k, { x: 0, y: 0, scale: 1 }, { x, y: -i * innerHeight * .028, scale: 1 - i * .035, duration: 1, ease: 'expo.out' }, z)
      tl.to(k, { x: -x, duration: 1.2, ease: 'expo.inOut' }, z + 1)
    }
    b.forEach((r, i) => tl.from(r, { yPercent: 60, autoAlpha: 0, duration: .22, ease: 'expo.out' }, e[i] + .05))
    tl.to(E, { scale: .9, y: innerHeight * .03, duration: 1, ease: 'expo.out' }, z)
  },

  // The ending flips up, then the phrase runs off as a tape loop.
  loop({ tl, a, b, A, E, stage, o, e, z, L }) {
    hit(tl, a, o)
    tl.set(A, { autoAlpha: 0 }, e[0] + .04)
    b.forEach((r, i) => tl.from(chars(r), { rotationX: -100, yPercent: -40, autoAlpha: 0, transformPerspective: 700, duration: .3, stagger: .012, ease: 'back.out(1.6)' }, e[i] + .04))
    const belt = block(stage, 'belt'), from = z + .7
    for (let i = 0; i < 7; i++) {
      const r = document.createElement('div')
      r.textContent = "LIFE'S A BITCH ".repeat(8)
      r.style.fontVariationSettings = css(900, 50 + (i * 37) % 100)
      belt.append(r)
      tl.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: L - from, ease: 'power2.in' }, from)
    }
    tl.set(belt, { autoAlpha: 0 }, 0).set(belt, { autoAlpha: 1 }, from).set(E, { autoAlpha: 0 }, from)
  }
}

// On the placeholder beat, words fall on beats instead of on the vocal.
const onBeat = song => ({ open: [0, BEAT], end: song.end.map((_, i) => BEAT * (3 + i * .5)) })

export function buildScene(stage, song, { still, sung }) {
  stage.replaceChildren()
  const { open: o, end: e } = sung ? song.cues : onBeat(song)
  const W = stage.clientWidth, H = stage.clientHeight
  const A = block(stage), E = block(stage)
  const a = fitBlock(A, song.open, W, H), b = fitBlock(E, song.end, W, H)
  const z = e.at(-1) + PRE, L = sung ? z + 2.4 : BEAT * 8 + PRE
  const tl = gsap.timeline({ paused: true })
  tl.set({}, {}, L)
  tl.set(E, { autoAlpha: 0 }, 0)
  if (still) tl.to(A, { autoAlpha: 0, duration: .15 }, e[0]).to(E, { autoAlpha: 1, duration: .15 }, e[0])
  else {
    tl.set(E, { autoAlpha: 1 }, Math.max(.01, e[0]))
    fx[song.fx]({ tl, a, b, A, E, stage, song, o, e, z, L })
  }
  return tl
}
