// Blurred colour field seen through ribbed glass. Plain WebGL, one triangle.
import gsap from 'gsap'

const FRAG = `
precision highp float;
uniform vec2 res; uniform float t, kick, burst;
uniform vec3 c0, c1, c2, c3, ribs;
uniform sampler2D art; uniform float wall, count;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// The wall of covers: rows sliding past each other. The 7 and 13 keep repeats of a
// sleeve far apart when there are 24.
vec3 covers(vec2 p){
  p = mat2(.985, .174, -.174, .985) * p / .27;
  float row = floor(p.y);
  p.x += t * (mod(row, 2.) < .5 ? .07 : -.05) + row * .37;
  vec2 cell = vec2(floor(p.x), row), uv = p - cell;
  float n = mod(cell.x * 7. + row * 13., count);
  vec2 at = vec2(mod(n, 5.), floor(n / 5.));
  vec3 c = texture2D(art, (at + clamp(vec2(uv.x, 1. - uv.y), .008, .992)) / 5.).rgb;
  // now and then one lights up
  float lit = pow(.5 + .5 * sin(t * .6 + hash(cell + 7.) * 6.28), 10.);
  return c * (.78 + .3 * lit);
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * res) / min(res.x, res.y);
  // ribbed glass: every rib is a small lens, so the field jumps at each edge
  vec2 ax = vec2(cos(ribs.z), sin(ribs.z));
  float u = dot(p, ax) * ribs.x * .6;
  float f = fract(u) - .5;
  float lens = f * f * f * 4. + f * .5;
  vec2 seen = p + ax * lens * (.035 + burst * .5);
  p += ax * lens * (ribs.y + burst * 1.6) * .55;
  p *= 1. - kick * .07;

  // slow liquid warp
  vec2 q = p * 1.15;
  for (float i = 1.; i < 4.; i++) {
    q.x += .55 / i * sin(i * 1.5 * q.y + t * .55 + i * 1.7);
    q.y += .50 / i * cos(i * 1.3 * q.x + t * .43 + i * 2.9);
  }
  float a = .5 + .5 * sin(q.x * 1.4 + q.y * .6);
  float b = .5 + .5 * sin(q.y * 1.7 - q.x * .5 + 1.2);
  vec3 col = mix(c0, c1, smoothstep(.1, .75, a));
  col = mix(col, c2, smoothstep(.45, 1., b) * (.55 + .45 * a));

  // eclipse: one large soft body with a hot rim
  vec2 o = vec2(.42 * sin(t * .21), .26 * cos(t * .27));
  float d = length(p - o);
  float r = .46 + kick * .06;
  float rim = exp(-pow((d - r) / (d < r ? .10 : .30), 2.));
  col = mix(col, c0, smoothstep(r, r - .4, d) * .55);
  col = mix(col, c3, rim * (.35 + .65 * b) * (.75 + kick * .3));

  if (wall > .001) {
    vec3 c = covers(seen);
    float l = dot(c, vec3(.3, .59, .11));
    // keep the art's own colour, but light it with the gradient behind it
    c = mix(c, mix(c0, c2, l * 1.5), .14) * (.8 + .45 * dot(col, vec3(.3, .59, .11)));
    // sink into the gradient's dark end behind the title
    float low = smoothstep(.76, .42, gl_FragCoord.y / res.y);
    c = mix(c, c0 + (c1 - c0) * l * .8 + c * .2, low * .88);
    col = mix(col, c, wall);
  }
  col *= 1. + f * .13 * ribs.y;
  col += (hash(gl_FragCoord.xy + fract(t) * 60.) - .5) * .085;
  gl_FragColor = vec4(col, 1.);
}`

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

export function createBackground(canvas, still) {
  const state = { kick: 0, burst: 0, ribs: [14, .5, 0], wall: 0, c: Array(12).fill(0) }
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  let loc, ready = false, want = false
  const show = time => gsap.to(state, { wall: ready && want ? 1 : 0, duration: still ? 0 : time, ease: 'power2.out', overwrite: 'auto' })

  if (gl) {
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog); gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    loc = Object.fromEntries(['res', 't', 'kick', 'burst', 'c0', 'c1', 'c2', 'c3', 'ribs', 'wall', 'count'].map(n => [n, gl.getUniformLocation(prog, n)]))

    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 1.5)
      canvas.width = innerWidth * k; canvas.height = innerHeight * k
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    addEventListener('resize', size); size()
    gsap.ticker.add(time => {
      gl.uniform2f(loc.res, canvas.width, canvas.height)
      gl.uniform1f(loc.t, still ? 4 : time + 4)
      gl.uniform1f(loc.kick, state.kick); gl.uniform1f(loc.burst, state.burst)
      for (let i = 0; i < 4; i++) gl.uniform3fv(loc['c' + i], state.c.slice(i * 3, i * 3 + 3))
      gl.uniform3fv(loc.ribs, state.ribs)
      gl.uniform1f(loc.wall, state.wall)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    })
  }

  // Packs the covers into one 5 by 5 texture. A cover that will not load is drawn
  // as its song's colours; if none load, the wall never appears.
  function hang(songs) {
    if (!gl) return
    const N = 256, sheet = document.createElement('canvas'), c = sheet.getContext('2d')
    sheet.width = sheet.height = N * 5
    const list = songs.slice(0, 25)
    Promise.all(list.map((s, i) => new Promise(done => {
      const x = i % 5 * N, y = Math.floor(i / 5) * N, g = c.createLinearGradient(x, y, x + N, y + N)
      s.colors.forEach((k, n) => g.addColorStop(n / 3, k))
      c.fillStyle = g; c.fillRect(x, y, N, N)
      const img = new Image()
      img.crossOrigin = 'anonymous'
      // YouTube's 4:3 thumbnails letterbox a 16:9 picture; covers sit in its centre
      const { id = s.clip.id, x: along = .5 } = s.art || {}
      const from = size => { img.src = `https://i.ytimg.com/vi/${id}/${size}default.jpg` }
      img.onload = () => {
        const w = img.naturalWidth, side = w * .5625
        c.drawImage(img, (w - side) * along, img.naturalHeight * .125, side, side, x, y, N, N); done(true)
      }
      img.onerror = () => { img.onerror = () => done(false); from('hq') }
      from('sd')
      setTimeout(done, 8000, false)
    }))).then(got => {
      if (!got.some(Boolean)) return
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet)
      for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v])
      gl.uniform1f(loc.count, list.length)
      ready = true; show(1.6)
    })
  }

  return {
    state, hang,
    wall(on) { if (on !== want) { want = on; show(on ? 1.2 : .35) } },
    look(song, time = .5) {
      const flat = song.colors.flatMap(rgb)
      gsap.to(state.c, { ...flat, duration: time, ease: 'power2.out', overwrite: true })
      gsap.to(state.ribs, { 0: song.ribs[0], 1: song.ribs[1], 2: song.ribs[2], duration: time * 1.6, ease: 'power3.out', overwrite: true })
      document.documentElement.style.setProperty('--ink', song.ink)
      document.documentElement.style.setProperty('--ground', song.colors[song.ink < '#8' ? 3 : 0])
      document.body.style.background = song.colors[1] // seen only if WebGL is missing
    }
  }
}
