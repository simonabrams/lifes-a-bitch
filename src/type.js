// Fits rows of Anybody to a box using its width axis first, then a little stretch.
const css = (w, d) => `"wght" ${w}, "wdth" ${d}`
let m

function metrics() {
  if (m) return m
  const g = document.createElement('canvas').getContext('2d')
  g.font = '900 200px "Anybody Variable"'
  const x = g.measureText('H')
  const asc = x.fontBoundingBoxAscent / 200, desc = x.fontBoundingBoxDescent / 200, cap = x.actualBoundingBoxAscent / 200
  // distance from the top of a line-height:1 box to the top of the capitals
  return (m = { cap, top: asc + (1 - asc - desc) / 2 - cap })
}

export function fitBlock(el, lines, W, H, { weight = 900, gap = .035, max = 1.9 } = {}) {
  const { cap, top } = metrics()
  const g = Math.min(W, H) * gap
  const h = (H - g * (lines.length - 1)) / lines.length
  el.replaceChildren()
  const rows = lines.map(text => {
    const row = document.createElement('div'), ln = document.createElement('div')
    row.className = 'row'; ln.className = 'ln'
    for (const c of text) {
      const s = document.createElement('span')
      s.className = 'ch'; s.textContent = c === ' ' ? '\u00a0' : c
      ln.append(s)
    }
    row.append(ln); el.append(row)
    const width = d => { ln.style.fontVariationSettings = css(weight, d); return ln.offsetWidth }
    ln.style.fontSize = '100px'
    const n = width(50) / 100, w = width(150) / 100
    const fs = Math.min(h / cap, W / n)
    const wdth = Math.max(50, Math.min(150, 50 + 100 * (W / fs - n) / (w - n)))
    ln.style.fontSize = fs + 'px'
    const sx = Math.min(max, W / width(wdth)), sy = Math.min(max, h / (fs * cap))
    ln.style.transform = `scale(${sx}, ${sy}) translateY(${-top * fs}px)`
    row.style.height = fs * cap * sy + 'px'
    row.style.marginBottom = g + 'px'
    return row
  })
  rows.at(-1).style.marginBottom = 0
  return rows
}

export { css }
