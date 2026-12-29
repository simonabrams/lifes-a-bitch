// Family tree: records floating in 3D, joined by documented links. Drag to
// turn, scroll or pinch to move in, pick a record to fly to it.
import gsap from 'gsap'
import { relatives, links, reverse } from './links.js'

// Records go in order of year, dealt across lanes so neighbours never touch.
const LANES = { wide: [1, 6, 3, 0, 7, 4, 2, 5], tall: [3, 1, 0, 2] }

export function createFamily(root, songs, { drafts, still, look, onPlay }) {
  const field = root.querySelector('#records'), svg = root.querySelector('svg'), card = root.querySelector('#kin')
  const nodes = [
    ...songs.map((s, i) => ({ ...s, song: i })),
    ...drafts,
    ...relatives.map(r => ({ ...r, colors: (songs.find(s => s.id === (r.like || 'nas-az-1994'))).colors, ink: (songs.find(s => s.id === (r.like || 'nas-az-1994'))).ink }))
  ]
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]))
  const edges = links.filter(([a, , b]) => byId[a] && byId[b]).map(([a, verb, b, source]) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    svg.append(path)
    return { a: byId[a], verb, b: byId[b], source, path }
  })
  const near = n => edges.filter(e => e.a === n || e.b === n)

  nodes.sort((a, b) => a.year - b.year)
  nodes.forEach((n, i) => {
    n.rank = i / (nodes.length - 1) - .5
    n.i = i
    n.big = n.id === 'nas-az-1994' ? 1.4 : n.song !== undefined ? 1.1 : .82
    const el = n.el = document.createElement('button')
    el.type = 'button'
    el.className = 'record' + (n.song === undefined ? ' kin' : '')
    el.style.setProperty('--a', n.colors[1]); el.style.setProperty('--b', n.colors[2])
    const disc = document.createElement('i'), sleeve = document.createElement('u'), name = document.createElement('b'), who = document.createElement('small')
    name.textContent = n.title; who.textContent = `${n.artist}, ${n.year}`
    const { id = n.clip?.id, x = .5 } = n.art || {}
    sleeve.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/mqdefault.jpg)`
    sleeve.style.backgroundPositionX = x * 100 + '%'
    el.append(disc, sleeve, name, who); field.append(el)
    el.addEventListener('click', () => { if (!moved) pick(n) })
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pick(n) })
  })

  const cam = { yaw: -.9, pitch: .3, zoom: 1, x: 0, y: 0, z: 0, rise: 0 }, aim = { ...cam }
  let chosen, moved = false, tall = false

  function pick(n) {
    chosen = n
    look(n)
    const kin = near(n)
    // frame the record together with everything it is linked to
    const group = [n, ...kin.map(e => e.a === n ? e.b : e.a)].map(place)
    const [x, y] = [0, 1].map(k => { const v = group.map(p => p[k]); return [Math.min(...v), Math.max(...v)] })
    Object.assign(aim, {
      x: (x[0] + x[1]) / 2, y: (y[0] + y[1]) / 2, z: 0,
      rise: tall ? .1 : 0, // the panel is taller on phones once a record is picked
      zoom: Math.min(1.7, size[0] / (x[1] - x[0] + .16 * size[0]), size[1] * (tall ? .78 : 1) / (y[1] - y[0] + .2 * size[1]))
    })
    nodes.forEach(o => {
      o.el.classList.toggle('on', o === n)
      o.el.classList.toggle('near', kin.some(e => e.a === o || e.b === o))
    })
    edges.forEach(e => e.path.classList.toggle('on', kin.includes(e)))
    root.classList.add('picked')

    card.replaceChildren()
    const h = document.createElement('h2'), by = document.createElement('p')
    h.textContent = n.title; by.textContent = `${n.artist}, ${n.year}`
    card.append(h, by)
    if (n.song !== undefined) {
      const b = document.createElement('button')
      b.type = 'button'; b.className = 'go'; b.textContent = 'Play its line'
      b.addEventListener('click', () => onPlay(n.song))
      card.append(b)
    }
    const all = document.createElement('button')
    all.type = 'button'; all.className = 'all'; all.textContent = 'See the whole tree'
    all.addEventListener('click', wide)
    card.append(all)
    if (kin.length) {
      const ul = document.createElement('ul')
      for (const e of kin) {
        const li = document.createElement('li'), to = document.createElement('button'), src = document.createElement('a')
        const other = e.a === n ? e.b : e.a
        to.type = 'button'
        to.append(`${e.a === n ? e.verb : reverse[e.verb]} `, Object.assign(document.createElement('b'), { textContent: other.title }), ` ${other.artist}, ${other.year}`)
        to.addEventListener('click', () => pick(other))
        src.href = e.source; src.target = '_blank'; src.rel = 'noopener'; src.textContent = 'source'
        li.append(to, src); ul.append(li)
      }
      card.append(ul)
    } else card.append(Object.assign(document.createElement('p'), { textContent: 'Says the phrase, with no documented link to the others.' }))
    card.scrollTop = 0
  }

  function wide() {
    chosen = null
    Object.assign(aim, { x: 0, y: 0, z: 0, rise: 0, zoom: 1, yaw: tall ? 0 : -.1, pitch: tall ? 0 : .06 })
    root.classList.remove('picked')
    nodes.forEach(o => o.el.classList.remove('on', 'near'))
    edges.forEach(e => e.path.classList.remove('on'))
    card.replaceChildren(
      Object.assign(document.createElement('h2'), { textContent: 'The family tree' }),
      Object.assign(document.createElement('p'), { textContent: 'Every line is a documented sample, remake or quote. Records with no line just say the phrase. Pick one.' }))
  }

  // time runs across a wide screen and down a tall one
  let size = [1, 1]
  const place = n => {
    const lanes = tall ? LANES.tall : LANES.wide
    const lane = lanes[n.i % lanes.length] / (lanes.length - 1) - .5, z = ((n.i * 5) % 7 / 6 - .5) * .9
    return tall ? [lane * size[0] * .72, -n.rank * size[1] * .92, z * .5] : [n.rank * size[0] * .82, lane * size[1] * .74, z]
  }

  let W = 0, H = 0, unit = 1
  function frame(time) {
    if (root.hidden) return
    const k = still ? 1 : .09
    for (const p in cam) cam[p] += (aim[p] - cam[p]) * k
    const drift = still || drag ? 0 : Math.sin(time * .17) * (tall ? .05 : .09)
    const cy = Math.cos(cam.yaw + drift), sy = Math.sin(cam.yaw + drift), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch)
    const ox = tall ? W / 2 : W * .645, oy = H * ((tall ? .39 : .47) - cam.rise)
    for (const n of nodes) {
      const p = place(n)
      const x = p[0] - cam.x, y = p[1] - cam.y, z = p[2] - cam.z
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy
      const y1 = y * cp - z1 * sp, z2 = z1 * cp + y * sp
      const s = 5 / Math.max(.8, 5 + z2) * cam.zoom
      n.sx = ox + x1 * s * unit; n.sy = oy - y1 * s * unit; n.s = s
      n.el.style.transform = `translate(${n.sx}px, ${n.sy}px) translate(-50%, -50%) scale(${s * n.big})`
      n.el.style.zIndex = Math.round(500 - z2 * 100)
      n.el.style.setProperty('--fade', Math.max(.35, Math.min(1, 1.05 - z2 * .28)))
    }
    for (const { a, b, path } of edges) {
      const mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2, bend = .16
      path.setAttribute('d', `M${a.sx} ${a.sy} Q${mx + (b.sy - a.sy) * bend} ${my - (b.sx - a.sx) * bend} ${b.sx} ${b.sy}`)
    }
  }
  gsap.ticker.add(frame)

  // drag to turn, pinch or wheel to zoom
  const touch = new Map()
  let drag = false, gap = 0
  field.addEventListener('pointerdown', e => { touch.set(e.pointerId, [e.clientX, e.clientY]); moved = false; drag = true; gap = 0 })
  addEventListener('pointermove', e => {
    const was = touch.get(e.pointerId)
    if (!was) return
    const dx = e.clientX - was[0], dy = e.clientY - was[1]
    if (!moved && Math.hypot(dx, dy) < 6) return
    moved = true
    touch.set(e.pointerId, [e.clientX, e.clientY])
    if (touch.size > 1) {
      const [p, q] = [...touch.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1])
      if (gap) zoom(d / gap)
      gap = d
    } else {
      aim.yaw = clamp(aim.yaw - dx * .005, 1.2); aim.pitch = clamp(aim.pitch + dy * .004, .8)
    }
  })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { touch.delete(e.pointerId); gap = 0; drag = touch.size > 0 })
  const clamp = (v, m) => Math.max(-m, Math.min(m, v))
  const zoom = f => { aim.zoom = Math.max(.5, Math.min(3.2, aim.zoom * f)) }
  root.addEventListener('wheel', e => { if (card.contains(e.target)) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016)) }, { passive: false })

  function draw() {
    W = root.clientWidth; H = root.clientHeight; tall = innerWidth < 800
    // the part of the screen the panel leaves free, in world units
    unit = (tall ? W : H) / 4
    size = tall ? [4, H * .76 / unit] : [W * .67 / unit, 4]
    root.style.setProperty('--disc', (tall ? 27 : Math.max(38, H * .066)) + 'px')
    chosen ? pick(chosen) : wide()
  }
  return { draw, pick: id => byId[id] && pick(byId[id]), wide }
}
