// The branching sentence: one trunk, and a branch for every way it is finished.
// Songs that share an ending share a branch.
import { fitBlock, css } from './type.js'

export function createTree(root, songs, { onHover, onPick }) {
  const [trunk, wires, ends] = ['#trunk', '#wires', '#ends'].map(s => root.querySelector(s))
  const groups = [...songs.reduce((m, s, i) => m.set(s.ending, [...(m.get(s.ending) || []), i]), new Map())]
  const items = groups.map(([ending, ids], k) => {
    const li = document.createElement('li'), btn = document.createElement('button'), text = document.createElement('span'), who = document.createElement('div')
    btn.type = 'button'; text.textContent = ending; btn.append(text)
    btn.addEventListener('pointerenter', () => activate(k))
    btn.addEventListener('focus', () => activate(k))
    btn.addEventListener('click', () => onPick(ids[0]))
    ids.forEach(i => {
      const b = document.createElement('button'), s = songs[i]
      b.type = 'button'; b.textContent = `${s.title}, ${s.short || s.artist}, ${s.year}`
      b.addEventListener('pointerenter', () => activate(k, i))
      b.addEventListener('focus', () => activate(k, i))
      b.addEventListener('click', () => onPick(i))
      who.append(b)
    })
    li.append(btn, who); ends.append(li)
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    wires.append(path)
    return { btn, text, path, ids }
  })
  let active = 0

  function activate(k, i = items[k].ids[0]) {
    active = k
    items.forEach((it, n) => {
      it.btn.classList.toggle('on', n === k); it.path.classList.toggle('on', n === k)
      it.text.style.fontVariationSettings = n === k ? css(900, it.wide) : css(480, it.slim)
    })
    onHover(i)
  }

  function draw() {
    if (root.hidden) return
    const tall = innerWidth < 800
    fitBlock(trunk, ["LIFE'S", 'A BITCH'], trunk.clientWidth, trunk.clientHeight, { max: 2.4 })
    const W = ends.clientWidth
    // measured with transitions off, or widths would be read mid-animation
    ends.classList.add('measure')
    const w = (it, g, d) => { it.text.style.fontVariationSettings = css(g, d); return it.text.offsetWidth }
    ends.style.setProperty('--fs', '100px')
    const n = items.map(it => [w(it, 900, 50), w(it, 900, 150)])
    const room = root.clientHeight - (tall ? trunk.clientHeight + 40 : 0)
    const base = Math.max(tall ? 24 : 21, Math.min(tall ? 36 : 84, tall ? 36 : (room / items.length - 25) * .95))
    ends.style.setProperty('--fs', base + 'px')
    items.forEach((it, k) => {
      const fs = Math.min(base, 100 * W / n[k][0]) // a very long ending gets smaller type
      it.text.style.fontSize = fs + 'px'
      const [a, b] = n[k].map(x => x * fs / 100)
      it.wide = Math.max(50, Math.min(150, 50 + 100 * (W - a) / (b - a)))
      it.slim = 60 > it.wide ? 50 : 60
    })
    const box = root.getBoundingClientRect(), tr = trunk.getBoundingClientRect(), top = root.scrollTop - box.top
    wires.style.height = root.scrollHeight + 'px'
    items.forEach(it => {
      const r = it.text.getBoundingClientRect()
      const x2 = r.left - box.left - 14, y2 = r.top + r.height / 2 + top
      const x1 = tall ? tr.left - box.left + 6 : tr.right - box.left + 14
      const y1 = tall ? tr.bottom + top + 10 : tr.top + tr.height / 2 + top
      it.path.setAttribute('d', tall
        ? `M${x1} ${y1} V${y2 - 16} Q${x1} ${y2} ${x1 + 16} ${y2} H${x2}`
        : `M${x1} ${y1} C${x1 + (x2 - x1) * .6} ${y1} ${x1 + (x2 - x1) * .4} ${y2} ${x2} ${y2}`)
    })
    activate(active)
    void ends.offsetWidth
    ends.classList.remove('measure')
  }
  return { draw, show: i => activate(Math.max(0, items.findIndex(it => it.ids.includes(i))), i) }
}
