// Blurred colour field seen through ribbed glass. Plain WebGL, one triangle.
import gsap from 'gsap'

const FRAG = `
precision highp float;
uniform vec2 res; uniform float t, kick, burst;
uniform vec3 c0, c1, c2, c3, ribs;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * res) / min(res.x, res.y);
  // ribbed glass: every rib is a small lens, so the field jumps at each edge
  vec2 ax = vec2(cos(ribs.z), sin(ribs.z));
  float u = dot(p, ax) * ribs.x * .6;
  float f = fract(u) - .5;
  float lens = f * f * f * 4. + f * .5;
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

  col *= 1. + f * .13 * ribs.y;
  col += (hash(gl_FragCoord.xy + fract(t) * 60.) - .5) * .085;
  gl_FragColor = vec4(col, 1.);
}`

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

export function createBackground(canvas, still) {
  const state = { kick: 0, burst: 0, ribs: [14, .5, 0], c: Array(12).fill(0) }
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  let loc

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
    loc = Object.fromEntries(['res', 't', 'kick', 'burst', 'c0', 'c1', 'c2', 'c3', 'ribs'].map(n => [n, gl.getUniformLocation(prog, n)]))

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
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    })
  }

  return {
    state,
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
