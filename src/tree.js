// The branching sentence: one trunk, one wire and one ending per song.
import { fitBlock, css } from './type.js'

export function createTree(root, songs, { onHover, onPick }) {
  const [trunk, wires, ends] = ['#trunk', '#wires', '#ends'].map(s => root.querySelector(s))
  const items = songs.map((song, i) => {
    const li = document.createElement('li'), btn = document.createElement('button')
    const text = document.createElement('span'), meta = document.createElement('small')
    btn.type = 'button'; text.textContent = song.ending
    meta.textContent = `${song.title}, ${song.artist}, ${song.year}`
    btn.append(text, meta); li.append(btn); ends.append(li)
    btn.addEventListener('pointerenter', () => activate(i))
    btn.addEventListener('focus', () => activate(i))
    btn.addEventListener('click', () => onPick(i))
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    if (song.repeat) path.setAttribute('stroke-dasharray', '3 12')
    wires.append(path)
    return { btn, text, path }
  })
  let active = 0

  function activate(i) {
    active = i
    items.forEach((it, k) => {
      it.btn.classList.toggle('on', k === i); it.path.classList.toggle('on', k === i)
      it.text.style.fontVariationSettings = k === i ? css(900, it.wide) : css(480, it.slim)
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
    const fs = Math.min(tall ? 40 : 84, ends.clientHeight / songs.length * .52, 100 * W / Math.max(...n.map(x => x[0])) * (tall ? 1 : 1.0))
    ends.style.setProperty('--fs', fs + 'px')
    items.forEach((it, k) => {
      const [a, b] = n[k].map(x => x * fs / 100)
      it.wide = Math.max(50, Math.min(150, 50 + 100 * (W - a) / (b - a)))
      it.slim = 60 > it.wide ? 50 : 60
    })
    const box = root.getBoundingClientRect(), tr = trunk.getBoundingClientRect()
    wires.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
    items.forEach(it => {
      const r = it.text.getBoundingClientRect()
      const x2 = r.left - box.left - 14, y2 = r.top + r.height / 2 - box.top
      const x1 = tall ? tr.left - box.left + 6 : tr.right - box.left + 14
      const y1 = tall ? tr.bottom - box.top + 10 : tr.top + tr.height / 2 - box.top
      it.path.setAttribute('d', tall
        ? `M${x1} ${y1} V${y2 - 16} Q${x1} ${y2} ${x1 + 16} ${y2} H${x2}`
        : `M${x1} ${y1} C${x1 + (x2 - x1) * .6} ${y1} ${x1 + (x2 - x1) * .4} ${y2} ${x2} ${y2}`)
    })
    activate(active)
    void ends.offsetWidth
    ends.classList.remove('measure')
  }
  return { draw, activate }
}
