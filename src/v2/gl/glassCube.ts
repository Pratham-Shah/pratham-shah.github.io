// A raymarched glass Rubik's cube that refracts a 2D backdrop texture.
// Plain WebGL2, no three.js. The cube spans [-1, 1] in its own space.

import type { CubeState } from '../../cube/state'

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uFocal;
uniform float uCamZ;
uniform mat3 uRot;
uniform sampler2D uBg;
uniform int uTwistAxis;
uniform float uTwistLayer;
uniform float uTwistAngle;
uniform vec3 uFaceCol[6];
uniform mat3 uOrient[27];
uniform float uDark;
uniform float uDepth;
out vec4 outColor;

const float S = 2.0 / 3.0;
const float G = 0.026;
const float R = 0.075;

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

mat3 axisRot(int a, float t) {
  float c = cos(t), s = sin(t);
  if (a == 0) return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
  if (a == 1) return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0);
}

float comp(vec3 p, int a) { return a == 0 ? p.x : (a == 1 ? p.y : p.z); }
bool inTwist(vec3 p) { return uTwistAxis >= 0 && abs(comp(p, uTwistAxis) - uTwistLayer * S) < S * 0.5; }
mat3 twistInv() { return axisRot(uTwistAxis, -uTwistAngle); }

float cubies(vec3 q) {
  vec3 c = clamp(floor(q / S + 0.5), -1.0, 1.0);
  return sdRoundBox(q - c * S, vec3(S * 0.5 - G), R);
}

float map(vec3 p) {
  if (inTwist(p)) p = twistInv() * p;
  return cubies(p);
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0009;
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

float outer(vec3 p) { return sdRoundBox(p, vec3(1.0 - G), R * 1.4); }
vec3 outerNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.001;
  return normalize(k.xyy * outer(p + k.xyy * e) + k.yyx * outer(p + k.yyx * e) + k.yxy * outer(p + k.yxy * e) + k.xxx * outer(p + k.xxx * e));
}

// Sticker colour and coverage at a surface point (cube space).
vec4 sticker(vec3 p, vec3 n) {
  vec3 q = p;
  vec3 nq = n;
  if (inTwist(p)) { mat3 m = twistInv(); q = m * p; nq = m * n; }
  vec3 c = clamp(floor(q / S + 0.5), -1.0, 1.0);
  int slot = int((c.x + 1.0) * 9.0 + (c.y + 1.0) * 3.0 + (c.z + 1.0));
  if (slot == 13) return vec4(0.0);
  vec3 l = q - c * S;
  vec3 an = abs(nq);
  int ax = (an.x > an.y && an.x > an.z) ? 0 : (an.y > an.z ? 1 : 2);
  float sg = sign(comp(nq, ax));
  if (comp(c, ax) != sg) return vec4(0.0);
  vec2 f = ax == 0 ? l.yz : (ax == 1 ? l.xz : l.xy);
  float half_ = S * 0.5 - G;
  vec2 d = abs(f) - vec2(half_ * 0.7 - 0.06);
  float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.06;
  float m = 1.0 - smoothstep(-0.006, 0.006, sd);
  vec3 fn = vec3(0.0);
  if (ax == 0) fn.x = sg; else if (ax == 1) fn.y = sg; else fn.z = sg;
  vec3 hn = uOrient[slot] * fn;
  vec3 ah = abs(hn);
  int hx = (ah.x > ah.y && ah.x > ah.z) ? 0 : (ah.y > ah.z ? 1 : 2);
  int hf = hx * 2 + (comp(hn, hx) < 0.0 ? 1 : 0);
  return vec4(uFaceCol[hf], m);
}

float box(vec3 d, vec3 c, vec3 u, vec2 size, float soft) {
  float k = dot(d, c);
  if (k <= 0.0) return 0.0;
  vec3 v = cross(c, u);
  vec2 pr = vec2(dot(d, u), dot(d, v)) / k;
  vec2 m = 1.0 - smoothstep(size - soft, size, abs(pr));
  return m.x * m.y;
}

vec3 env(vec3 d) {
  float y = d.y;
  vec3 skyL = vec3(1.0, 1.0, 0.99), horL = vec3(0.86, 0.86, 0.85), grdL = vec3(0.5, 0.49, 0.47);
  vec3 skyD = vec3(0.16, 0.16, 0.18), horD = vec3(0.06, 0.06, 0.07), grdD = vec3(0.01);
  vec3 sky = mix(skyL, skyD, uDark), hor = mix(horL, horD, uDark), grd = mix(grdL, grdD, uDark);
  vec3 col = y > 0.0 ? mix(hor, sky, smoothstep(0.0, 0.6, y)) : mix(hor, grd, smoothstep(0.0, 0.4, -y));
  float b1 = box(d, normalize(vec3(-0.55, 0.75, 0.45)), normalize(vec3(0.8, 0.55, 0.0)), vec2(0.55, 0.28), 0.12);
  float b2 = box(d, normalize(vec3(0.9, 0.15, 0.5)), normalize(vec3(0.0, 1.0, 0.0)), vec2(0.9, 0.07), 0.05);
  float b3 = box(d, normalize(vec3(0.1, 0.35, 1.0)), normalize(vec3(1.0, 0.0, 0.0)), vec2(0.25, 0.04), 0.03);
  col += vec3(1.0) * (b1 * 2.2 + b2 * 1.6 + b3 * 0.9) * mix(1.0, 1.35, uDark);
  return col;
}

vec2 project(vec3 pw) {
  return uCenter + pw.xy * (uFocal / (uCamZ - pw.z));
}

vec3 bgAt(vec2 px) {
  return texture(uBg, clamp(px / uRes, vec2(0.0), vec2(1.0))).rgb;
}

vec3 background(vec2 px) {
  vec3 col = bgAt(px);
  float unit = uFocal / uCamZ;
  vec2 sp = (px - (uCenter + vec2(0.18, -1.55) * unit)) / (vec2(1.35, 0.32) * unit);
  float r2 = dot(sp, sp);
  float shade = exp(-r2 * 1.4);
  col *= 1.0 - shade * mix(0.2, 0.0, uDark);
  float ang = atan(sp.y, sp.x);
  vec3 rainbow = 0.5 + 0.5 * cos(ang * 1.0 + vec3(0.0, 2.1, 4.2) + 1.2);
  float ring = exp(-pow((sqrt(r2) - 0.45) * 3.2, 2.0)) * exp(-r2 * 0.6);
  col += rainbow * ring * mix(0.12, 0.10, uDark);
  return col;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 dpx = px - uCenter;
  vec3 ro = vec3(0.0, 0.0, uCamZ);
  vec3 rd = normalize(vec3(dpx / uFocal, -1.0));
  mat3 inv = transpose(uRot);
  vec3 roC = inv * ro;
  vec3 rdC = inv * rd;

  float bR = 1.78;
  float b = dot(roC, rdC);
  float c = dot(roC, roC) - bR * bR;
  float h = b * b - c;
  if (h < 0.0) { outColor = vec4(background(px), 1.0); return; }
  h = sqrt(h);
  float t = -b - h;
  float tEnd = -b + h;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    float d = map(roC + rdC * t);
    if (d < 0.0006) { hit = true; break; }
    t += d * 0.85;
    if (t > tEnd) break;
  }
  if (!hit) { outColor = vec4(background(px), 1.0); return; }

  vec3 p = roC + rdC * t;
  vec3 n = calcNormal(p);
  float cosi = clamp(dot(-rdC, n), 0.0, 1.0);
  float F = 0.04 + 0.96 * pow(1.0 - cosi, 5.0);
  vec3 refl = env(uRot * reflect(rdC, n));

  vec3 rIn = refract(rdC, n, 1.0 / 1.5);
  vec3 pi = p - n * 0.004;
  float ti = 0.0;
  for (int i = 0; i < 40; i++) {
    float d = -outer(pi + rIn * ti);
    if (d < 0.0015) break;
    ti += max(d, 0.012);
  }
  vec3 pe = pi + rIn * ti;
  vec3 ne = outerNormal(pe);
  vec2 sp = project(uRot * pe);
  vec3 trans;
  float iors[3] = float[3](1.465, 1.5, 1.535);
  for (int k = 0; k < 3; k++) {
    vec3 ro2 = refract(rIn, -ne, iors[k]);
    if (dot(ro2, ro2) < 0.001) ro2 = reflect(rIn, -ne);
    vec3 w = uRot * ro2;
    vec2 off = w.xy / max(-w.z, 0.3) * uDepth;
    vec3 s = bgAt(sp + off);
    trans[k] = s[k];
  }
  trans *= mix(vec3(0.975, 0.985, 1.0), vec3(0.93, 0.95, 1.0), uDark);

  vec4 st = sticker(p, n);
  vec4 se = sticker(pe, ne);
  trans *= mix(vec3(1.0), se.rgb, se.a * mix(0.3, 0.15, uDark));
  trans *= mix(vec3(1.0), st.rgb, st.a * mix(0.5, 0.3, uDark));
  trans += st.rgb * st.a * mix(0.03, 0.34, uDark) + se.rgb * se.a * mix(0.0, 0.12, uDark);

  float rim = pow(1.0 - cosi, 3.0);
  vec3 col = mix(trans, refl, F) + rim * mix(0.06, 0.12, uDark);
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

export interface CubeFrame {
  /** Cube centre in CSS px from the canvas's top-left. */
  cx: number
  cy: number
  /** Half the cube's on-screen width at rest, CSS px. */
  half: number
  /** Row-major cube-to-world rotation. */
  rot: number[]
  twistAxis: number
  twistLayer: number
  twistAngle: number
  dark: boolean
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
  return s
}

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export class GlassCube {
  private gl: WebGL2RenderingContext
  private tex: WebGLTexture
  private u: Record<string, WebGLUniformLocation | null> = {}
  private dpr = 1

  constructor(private canvas: HTMLCanvasElement, faceColors: string[]) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false })
    if (!gl) throw new Error('no webgl2')
    this.gl = gl
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    for (const name of ['uRes', 'uCenter', 'uFocal', 'uCamZ', 'uRot', 'uBg', 'uTwistAxis', 'uTwistLayer', 'uTwistAngle', 'uFaceCol', 'uOrient', 'uDark', 'uDepth'])
      this.u[name] = gl.getUniformLocation(prog, name)
    gl.uniform3fv(this.u.uFaceCol, new Float32Array(faceColors.flatMap(hex)))
    this.tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(this.u.uBg, 0)
  }

  resize(width: number, height: number, dpr: number) {
    this.dpr = dpr
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  setBackdrop(source: HTMLCanvasElement) {
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }

  setState(state: CubeState) {
    const data = new Float32Array(27 * 9)
    for (let i = 0; i < 27; i++) data.set([1, 0, 0, 0, 1, 0, 0, 0, 1], i * 9)
    for (const c of state) {
      const slot = (c.pos[0] + 1) * 9 + (c.pos[1] + 1) * 3 + (c.pos[2] + 1)
      // Row-major upload reads as the transpose in GLSL: home-from-current.
      data.set(c.rot as unknown as number[], slot * 9)
    }
    this.gl.uniformMatrix3fv(this.u.uOrient, false, data)
  }

  render(f: CubeFrame) {
    const gl = this.gl
    const d = this.dpr
    const camZ = 7
    gl.uniform2f(this.u.uRes, this.canvas.width, this.canvas.height)
    gl.uniform2f(this.u.uCenter, f.cx * d, this.canvas.height - f.cy * d)
    gl.uniform1f(this.u.uFocal, f.half * d * camZ)
    gl.uniform1f(this.u.uCamZ, camZ)
    // Row-major rotation uploaded with transpose=false is its transpose; flip it back.
    const r = f.rot
    gl.uniformMatrix3fv(this.u.uRot, false, new Float32Array([r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]))
    gl.uniform1i(this.u.uTwistAxis, f.twistAxis)
    gl.uniform1f(this.u.uTwistLayer, f.twistLayer)
    gl.uniform1f(this.u.uTwistAngle, f.twistAngle)
    gl.uniform1f(this.u.uDark, f.dark ? 1 : 0)
    gl.uniform1f(this.u.uDepth, f.half * d * 0.28)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    // Free GPU objects but keep the context: React may mount again on the same canvas.
    this.gl.deleteTexture(this.tex)
  }
}
