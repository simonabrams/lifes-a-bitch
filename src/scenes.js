// Type treatments. Each gets the two fitted blocks and a timeline; A and B are
// the times (seconds) at which the opening and the ending land.
import gsap from 'gsap'
import { BEAT } from './beat.js'
import { fitBlock, css } from './type.js'

const chars = r => r.querySelectorAll('.ch')
const B = BEAT * 3
export const LENGTH = BEAT * 8

const block = (stage, cls = '') => {
  const el = document.createElement('div')
  el.className = 'block ' + cls; stage.append(el)
  return el
}

const hit = (tl, rows, at, step = BEAT) => rows.forEach((r, i) =>
  tl.fromTo(r, { scale: 1.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .22, ease: 'power4.in' }, at + i * step))

const fx = {
  // Rows slam in on the beat; the ending collapses flat.
  slam({ tl, a, b, A, E }) {
    hit(tl, a, 0)
    tl.to(a, { scaleY: 0, duration: .16, ease: 'power3.in', transformOrigin: i => i ? '50% 100%' : '50% 0%' }, B - .16)
    b.forEach((r, i) => tl.from(chars(r), { yPercent: i ? 130 : -130, scaleY: 2.4, autoAlpha: 0, duration: .34, stagger: .025, ease: 'expo.out' }, B + i * BEAT))
    tl.to(b[1], { scaleY: .04, duration: .5, ease: 'expo.in', transformOrigin: '50% 100%' }, LENGTH - .5)
  },

  // Everything is cut in half and the halves separate.
  split({ tl, a, b, E }) {
    // clone first, while nothing has been moved or hidden yet
    const twin = E.cloneNode(true)
    E.after(twin)
    const top = b.at(-1), low = twin.lastElementChild
    top.style.clipPath = 'inset(-20% -100% 50% -100%)'
    low.style.clipPath = 'inset(50% -100% -20% -100%)'
    ;[...twin.children].slice(0, -1).forEach(r => { r.style.visibility = 'hidden' })
    hit(tl, a, 0)
    tl.set(a[0].parentNode, { autoAlpha: 0 }, B)
    b.forEach((r, i) => tl.from(i === b.length - 1 ? [r, low] : r, { xPercent: i % 2 ? 130 : -130, duration: .4, ease: 'expo.out' }, B + i * BEAT * .5))
    const cut = BEAT * 5
    for (const [half, dir] of [[top, -1], [low, 1]]) {
      tl.to(half, { xPercent: 5 * dir, duration: .5, ease: 'expo.out' }, cut)
        .to(half, { xPercent: 9 * dir, duration: LENGTH - cut - .5, ease: 'none' }, cut + .5)
    }
  },

  // Out of focus to sharp; weight ripples through the letters.
  bloom({ tl, a, b }) {
    a.forEach((r, i) => tl.from(r, { filter: 'blur(40px)', autoAlpha: 0, scale: 1.1, duration: .7, ease: 'power2.out' }, i * BEAT * .5))
    tl.to(a, { filter: 'blur(50px)', autoAlpha: 0, scale: 1.15, duration: .4, ease: 'power2.in' }, B - .4)
    b.forEach((r, i) => {
      tl.from(r, { filter: 'blur(50px)', autoAlpha: 0, duration: .9, ease: 'power2.out' }, B - .1 + i * BEAT * .6)
      tl.from(chars(r), { yPercent: 26, scaleY: .55, transformOrigin: '50% 100%', duration: 1.1, stagger: .05, ease: 'elastic.out(1,.55)' }, B + i * BEAT * .6)
      tl.to(chars(r), { scaleY: .72, duration: .45, stagger: { each: .05, repeat: 1, yoyo: true }, ease: 'sine.inOut' }, BEAT * 5.6 + i * .1)
    })
  },

  // The family picture: solid-colour relatives line up behind each word.
  echo({ tl, a, b, E, song }) {
    hit(tl, a, 0)
    tl.set(a[0].parentNode, { autoAlpha: 0 }, B)
    for (let i = 1; i <= 5; i++) {
      const k = E.cloneNode(true)
      k.style.color = song.colors[i % 2 ? 0 : 1]; k.style.zIndex = -i; E.before(k)
      tl.set(k, { autoAlpha: 0 }, 0).set(k, { autoAlpha: 1 }, B)
      tl.fromTo(k, { x: 0, y: 0, scale: 1 }, { x: i * innerWidth * .028, y: -i * innerHeight * .028, scale: 1 - i * .035, duration: BEAT * 2, ease: 'expo.out' }, BEAT * 4)
      tl.to(k, { x: -i * innerWidth * .028, duration: BEAT * 2, ease: 'expo.inOut' }, BEAT * 6)
    }
    b.forEach((r, i) => tl.from(r, { yPercent: 60, autoAlpha: 0, duration: .25, ease: 'expo.out' }, B + i * BEAT * .4))
    tl.to(E, { scale: .9, y: innerHeight * .03, duration: BEAT * 2, ease: 'expo.out' }, BEAT * 4)
  },

  // The phrase becomes a tape loop, then the ending flips up.
  loop({ tl, a, b, stage }) {
    hit(tl, a, 0, BEAT * .75)
    tl.set(a[0].parentNode, { autoAlpha: 0 }, BEAT * 2)
    const belt = block(stage, 'belt')
    for (let i = 0; i < 7; i++) {
      const r = document.createElement('div')
      r.textContent = "LIFE'S A BITCH ".repeat(8)
      r.style.fontVariationSettings = css(900, 50 + (i * 37) % 100)
      belt.append(r)
      tl.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: BEAT * 2.5, ease: 'power2.in' }, BEAT * 2)
    }
    tl.set(belt, { autoAlpha: 0 }, 0).set(belt, { autoAlpha: 1 }, BEAT * 2).set(belt, { autoAlpha: 0 }, BEAT * 4)
    b.forEach((r, i) => tl.from(chars(r), { rotationX: -100, yPercent: -40, autoAlpha: 0, transformPerspective: 700, duration: .4, stagger: .03, ease: 'back.out(1.6)' }, BEAT * 4 + i * BEAT * .5))
  }
}

export function buildScene(stage, song, { still }) {
  stage.replaceChildren()
  const W = stage.clientWidth, H = stage.clientHeight
  const A = block(stage), E = block(stage)
  const a = fitBlock(A, song.open, W, H), b = fitBlock(E, song.end, W, H)
  const tl = gsap.timeline({ paused: true })
  tl.set({}, {}, LENGTH)
  if (still) tl.set(E, { autoAlpha: 0 }, 0).to(A, { autoAlpha: 0, duration: .3 }, B).to(E, { autoAlpha: 1, duration: .3 }, B)
  else {
    tl.set(E, { autoAlpha: 0 }, 0).set(E, { autoAlpha: 1 }, song.fx === 'loop' ? BEAT * 4 : B - .1)
    fx[song.fx]({ tl, a, b, A, E, stage, song })
  }
  return tl
}
