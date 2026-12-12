import type { GlassPlate } from './layout'
import { PERSP } from './layout'

const MAX = 8

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uBuf;
uniform vec2 uCss;
uniform vec2 uOrigin;
uniform float uDpr;
uniform float uPersp;
uniform float uDark;
uniform float uTime;
uniform vec3 uPaper;
uniform int uCount;
uniform mat4 uFwd[8];
uniform mat4 uInv[8];
uniform vec4 uSize[8];
uniform vec2 uCenter[8];
out vec4 outColor;

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdPlate(vec3 p, int i) {
  vec4 s = uSize[i];
  float w = s.x, h = s.y, th = s.z, tab = s.w;
  float rad = min(18.0, min(w, h) * 0.075);
  float tabH = tab > 0.5 ? 34.0 : 0.0;
  float bodyH = h - tabH;
  vec3 bc = vec3(w * 0.5, tabH + bodyH * 0.5, -th * 0.5);
  float body = sdRoundBox(p - bc, vec3(w * 0.5, bodyH * 0.5, th * 0.5), rad);
  if (tab < 0.5) return body;
  float tabW = w * 0.46;
  vec3 tc = vec3(16.0 + tabW * 0.5, tabH * 0.5, -th * 0.5);
  float tb = sdRoundBox(p - tc, vec3(tabW * 0.5, tabH * 0.5 + 6.0, th * 0.5), rad * 0.72);
  return smin(body, tb, 14.0);
}

vec3 grad(vec3 p, int i) {
  float e = 0.7;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * sdPlate(p + k.xyy * e, i) +
    k.yyx * sdPlate(p + k.yyx * e, i) +
    k.yxy * sdPlate(p + k.yxy * e, i) +
    k.xxx * sdPlate(p + k.xxx * e, i)
  );
}

float hitBox(vec3 ro, vec3 rd, int i) {
  vec4 s = uSize[i];
  vec3 bmin = vec3(-3.0, -3.0, -s.z - 4.0);
  vec3 bmax = vec3(s.x + 3.0, s.y + 3.0, 4.0);
  vec3 inv = 1.0 / rd;
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tsm = min(t0, t1);
  vec3 tbg = max(t0, t1);
  float tN = max(max(tsm.x, tsm.y), tsm.z);
  float tF = min(min(tbg.x, tbg.y), tbg.z);
  if (tF < 0.0 || tN > tF) return -1.0;
  return tN;
}

float tracePlate(vec3 ro, vec3 rd, int i) {
  float tb = hitBox(ro, rd, i);
  if (tb < 0.0) return -1.0;
  float t = max(tb, 0.0);
  float far = t + uSize[i].x + uSize[i].y + 40.0;
  for (int s = 0; s < 20; s++) {
    float d = sdPlate(ro + rd * t, i);
    if (d < 0.4) return t;
    t += d;
    if (t > far) return -1.0;
  }
  return -1.0;
}

vec3 toLocal(int i, vec3 p) { return (uInv[i] * vec4(p, 1.0)).xyz; }
vec3 toWorld(int i, vec3 p) { return (uFwd[i] * vec4(p, 1.0)).xyz; }

vec3 backdrop(vec2 px) {
  vec2 p = px / uCss;
  float drift = sin(uTime * 0.35) * 0.035;
  vec2 c = vec2(0.2 + drift, 0.26);
  vec2 q = (p - c) * vec2(1.25, 1.65);
  float win = exp(-dot(q, q) * 2.6);
  win *= smoothstep(0.0, 0.18, p.x) * smoothstep(1.0, 0.78, p.x);
  win *= smoothstep(0.0, 0.22, p.y) * smoothstep(1.0, 0.7, p.y);
  float gain = mix(0.08, 0.14, uDark);
  vec3 col = uPaper + vec3(1.0, 0.985, 0.94) * win * gain;
  float sh = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec2 d = (px - uCenter[i] - vec2(4.0, 18.0)) / max(uSize[i].xy * vec2(0.46, 0.36), vec2(24.0));
    sh += exp(-dot(d, d) * 1.45);
  }
  col *= 1.0 - min(sh, 1.25) * mix(0.11, 0.28, uDark);
  return col;
}

vec2 rayPlane(vec3 o, vec3 d) {
  float t = (-36.0 - o.z) / (abs(d.z) < 1e-3 ? 1e-3 : d.z);
  if (t < 0.0) t = 0.0;
  return (o + d * max(t, 0.0)).xy;
}

vec3 env(vec3 d) {
  vec3 n = normalize(d);
  float up = clamp(-n.y, 0.0, 1.0);
  vec3 hor = mix(vec3(0.90, 0.88, 0.84), vec3(0.11, 0.105, 0.10), uDark);
  vec3 sky = mix(vec3(0.98, 0.97, 0.95), vec3(0.22, 0.22, 0.24), uDark);
  vec3 col = mix(hor, sky, smoothstep(0.0, 0.65, up));
  vec3 win = normalize(vec3(-0.48, -0.66, 0.55));
  col += vec3(1.0, 0.985, 0.95) * pow(max(dot(n, win), 0.0), 7.0) * mix(1.55, 0.85, uDark);
  return col;
}

vec3 shade(vec3 ro, vec3 rd, vec2 css) {
  int id = -1;
  float tBest = 1e9;
  for (int i = 0; i < 8; i++) {
    if (i >= uCount) break;
    vec3 roL = toLocal(i, ro);
    vec3 rdL = normalize(mat3(uInv[i]) * rd);
    float t = tracePlate(roL, rdL, i);
    if (t > 0.0 && t < tBest) { tBest = t; id = i; }
  }
  vec3 bg = backdrop(css);
  if (id < 0) return bg;

  vec3 roL = toLocal(id, ro);
  vec3 rdL = normalize(mat3(uInv[id]) * rd);
  vec3 pL = roL + rdL * tBest;
  vec3 nL = grad(pL, id);
  if (dot(nL, rdL) > 0.0) nL = -nL;
  vec3 nW = normalize(mat3(uFwd[id]) * nL);
  vec3 pW = toWorld(id, pL);

  vec3 rIn = refract(normalize(rd), nW, 1.0 / 1.48);
  if (dot(rIn, rIn) < 1e-5) rIn = reflect(normalize(rd), nW);
  vec3 rInL = normalize(mat3(uInv[id]) * rIn);
  float ti = 0.6;
  for (int s = 0; s < 16; s++) {
    float d = -sdPlate(pL + rInL * ti, id);
    if (d < 0.45) break;
    ti += max(d, 0.45);
  }
  vec3 exitL = pL + rInL * ti;
  vec3 nExitL = grad(exitL, id);
  if (dot(nExitL, rInL) > 0.0) nExitL = -nExitL;
  vec3 nExitW = normalize(mat3(uFwd[id]) * nExitL);
  vec3 exitW = toWorld(id, exitL);

  vec3 rOut = refract(normalize(rIn), nExitW, 1.50);
  if (dot(rOut, rOut) < 1e-5) rOut = reflect(normalize(rIn), nExitW);
  vec2 base = rayPlane(exitW, rOut);
  vec2 taps[5] = vec2[5](vec2(0.0), vec2(7.0, 2.0), vec2(-5.0, 6.0), vec2(3.0, -7.0), vec2(-6.0, -3.0));
  vec3 frost = vec3(0.0);
  for (int t = 0; t < 5; t++) frost += backdrop(base + taps[t]);
  frost /= 5.0;

  vec2 chroma = nW.xy * 4.2;
  vec3 col = vec3(backdrop(base + chroma).r, frost.g, backdrop(base - chroma).b);
  col = mix(col, frost, 0.72);

  int behind = -1;
  float bT = 1e9;
  vec3 bN = vec3(0.0);
  for (int j = 0; j < 8; j++) {
    if (j >= uCount || j == id) continue;
    vec3 oL = toLocal(j, exitW);
    vec3 dL = normalize(mat3(uInv[j]) * rOut);
    float t = tracePlate(oL, dL, j);
    if (t > 0.5 && t < bT) {
      bT = t;
      behind = j;
      vec3 n = grad(oL + dL * t, j);
      if (dot(n, dL) > 0.0) n = -n;
      bN = normalize(mat3(uFwd[j]) * n);
    }
  }
  if (behind >= 0) {
    float f = pow(1.0 - clamp(dot(bN, -rOut), 0.0, 1.0), 3.0);
    vec3 milkB = mix(uPaper, vec3(1.0), mix(0.5, 0.16, uDark));
    vec3 slab = mix(milkB, vec3(1.0), f * 0.4);
    vec2 shift = bN.xy * 5.0;
    vec3 bent = vec3(backdrop(base + chroma + shift).r, slab.g, backdrop(base - chroma + shift).b);
    col = mix(bent, slab, 0.78);
  }

  vec3 milk = mix(uPaper, vec3(0.99, 0.985, 0.97), mix(0.62, 0.42, uDark));
  col = mix(col, milk, mix(0.4, 0.3, uDark));
  float path = length(exitW - pW);
  col *= exp(-path * 0.0038 * mix(vec3(1.0, 1.04, 1.12), vec3(0.9, 0.95, 1.05), uDark));

  vec3 V = normalize(-rd);
  float cosi = clamp(dot(nW, V), 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - cosi, 5.0);
  col = mix(col, env(reflect(normalize(rd), nW)), F * 0.82);

  vec3 L = normalize(vec3(-0.42, -0.62, 0.66));
  vec3 H = normalize(L + V);
  float ndh = max(dot(nW, H), 0.0);
  float spec = pow(ndh, 96.0) * 0.55 + pow(ndh, 12.0) * 0.1;
  col += vec3(1.0, 0.985, 0.95) * spec * mix(1.0, 0.75, uDark);
  col += vec3(1.0) * pow(1.0 - cosi, 3.0) * mix(0.06, 0.18, uDark);
  return clamp(col, 0.0, 1.0);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x / uDpr, (uBuf.y - gl_FragCoord.y) / uDpr);
  vec3 ro = vec3(uOrigin, uPersp);
  vec3 rd = normalize(vec3(css, 0.0) - ro);
  outColor = vec4(shade(ro, rd, css), 1.0);
}
`

export interface Glass {
  resize(cssW: number, cssH: number, dpr: number): void
  draw(plates: GlassPlate[], dark: boolean, time: number, origin: [number, number]): void
  dispose(): void
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) throw new Error(`no shader ${type}`)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s) || 'empty log'
    throw new Error(`${type === gl.FRAGMENT_SHADER ? 'frag' : 'vert'}: ${log}`)
  }
  return s
}

function paperColor() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
  const hex = raw.startsWith('#') ? raw.slice(1) : 'f3f0e7'
  const n = parseInt(hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex, 16)
  if (Number.isNaN(n)) return [0.95, 0.94, 0.91]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function createGlass(canvas: HTMLCanvasElement): Glass | null {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  try {
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(message)
    canvas.dataset.err = message
    return null
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(prog) ?? 'link'
    console.error(message)
    canvas.dataset.err = message
    return null
  }
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const u: Record<string, WebGLUniformLocation | null> = {}
  for (const name of ['uBuf', 'uCss', 'uOrigin', 'uDpr', 'uPersp', 'uDark', 'uTime', 'uPaper', 'uCount', 'uSize', 'uCenter']) {
    u[name] = gl.getUniformLocation(prog, name)
  }
  u.uFwd = gl.getUniformLocation(prog, 'uFwd[0]')
  u.uInv = gl.getUniformLocation(prog, 'uInv[0]')

  const fwd = new Float32Array(MAX * 16)
  const inv = new Float32Array(MAX * 16)
  const size = new Float32Array(MAX * 4)
  const center = new Float32Array(MAX * 2)
  let dpr = 1
  let cssW = 1
  let cssH = 1

  return {
    resize(w, h, next) {
      dpr = next
      cssW = Math.max(1, w)
      cssH = Math.max(1, h)
      const bw = Math.round(cssW * dpr)
      const bh = Math.round(cssH * dpr)
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(plates, dark, time, origin) {
      gl.useProgram(prog)
      const count = Math.min(MAX, plates.length)
      fwd.fill(0)
      inv.fill(0)
      size.fill(0)
      center.fill(0)
      for (let i = 0; i < count; i++) {
        const p = plates[i]
        fwd.set(p.fwd, i * 16)
        inv.set(p.inv, i * 16)
        size.set([p.w, p.h, p.thick, p.tab], i * 4)
        center.set([p.cx, p.cy], i * 2)
      }
      // Identity leftovers so a missed ray doesn't explode on an empty slot.
      for (let i = count; i < MAX; i++) {
        fwd.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16)
        inv.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16)
      }
      gl.uniform2f(u.uBuf, canvas.width, canvas.height)
      gl.uniform2f(u.uCss, cssW, cssH)
      gl.uniform2f(u.uOrigin, origin[0], origin[1])
      gl.uniform1f(u.uDpr, dpr)
      gl.uniform1f(u.uPersp, PERSP)
      gl.uniform1f(u.uDark, dark ? 1 : 0)
      gl.uniform1f(u.uTime, time)
      const paper = paperColor()
      gl.uniform3f(u.uPaper, paper[0], paper[1], paper[2])
      gl.uniform1i(u.uCount, count)
      gl.uniformMatrix4fv(u.uFwd, false, fwd)
      gl.uniformMatrix4fv(u.uInv, false, inv)
      gl.uniform4fv(u.uSize, size)
      gl.uniform2fv(u.uCenter, center)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {},
  }
}

export function mountGlass(canvas: HTMLCanvasElement, draw: (glass: Glass | null, dt: number) => void) {
  const glass = createGlass(canvas)
  canvas.dataset.gl = glass ? 'on' : 'off'
  let raf = 0
  let running = true
  let last = performance.now()
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.034, (now - last) / 1000)
    last = now
    if (!running) return
    draw(glass, dt)
  }
  const parent = canvas.parentElement
  const resize = () => {
    if (!glass || !parent) return
    const r = parent.getBoundingClientRect()
    glass.resize(r.width, r.height, Math.min(2, devicePixelRatio || 1))
  }
  resize()
  const ro = new ResizeObserver(resize)
  if (parent) ro.observe(parent)
  const io = new IntersectionObserver(([e]) => {
    running = e.isIntersecting
  })
  io.observe(canvas)
  raf = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    glass?.dispose()
  }
}
