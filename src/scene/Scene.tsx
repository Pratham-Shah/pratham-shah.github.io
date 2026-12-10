import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { playCube } from '../cube/player'
import { heroSequence } from '../cube/sequence'
import { FACE_NORMALS, type CubeState } from '../cube/state'
import { playSolved, playTurn } from '../extras/sound'
import { onScroll, pinProgress } from '../lib/scroll'
import { reducedMotion, ui } from '../lib/store'
import { attachPlayControls, attachPlayKeys, sectionAt } from './interaction'
import { FACE_COLORS, FACE_SECTIONS, runtime } from './runtime'

export type Quality = 'high' | 'low'

const FOV = 30
const CAM_Z = 12
/** Approximate on-screen extent of the cube in world units at scale 1, in a 3/4 view. */
const CUBE_EXTENT = 4.9
const SPACING = 1.0
const HALF_PI = Math.PI / 2

const hero = heroSequence()

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOutBack = (x: number) => {
  const c1 = 1.4
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt))

/** Rotation that brings each section's face toward the camera. */
const FACE_VIEW: Record<string, THREE.Quaternion> = (() => {
  const e = (x: number, y: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, 'XYZ'))
  return {
    work: e(0, 0),
    projects: e(0, -HALF_PI),
    stack: e(HALF_PI, 0),
    about: e(0, HALF_PI),
    play: e(0, Math.PI),
    contact: e(-HALF_PI, 0),
  }
})()

const TILT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, -0.52, 0, 'XYZ'))

interface Look {
  body: THREE.Color
  transmission: number
  roughness: number
  envIntensity: number
  emissive: number
  key: number
  ambient: number
  rim: number
}

const LOOKS: Record<'night' | 'day', Look> = {
  night: {
    body: new THREE.Color('#1a1d24'),
    transmission: 0.55,
    roughness: 0.14,
    envIntensity: 0.9,
    emissive: 0.42,
    key: 1.6,
    ambient: 0.25,
    rim: 60,
  },
  day: {
    body: new THREE.Color('#ffffff'),
    transmission: 0.9,
    roughness: 0.32,
    envIntensity: 1.25,
    emissive: 0.04,
    key: 2.2,
    ambient: 0.9,
    rim: 18,
  },
}

function roundedSquare(size: number, radius: number) {
  const s = size / 2
  const shape = new THREE.Shape()
  shape.moveTo(-s + radius, -s)
  shape.lineTo(s - radius, -s)
  shape.quadraticCurveTo(s, -s, s, -s + radius)
  shape.lineTo(s, s - radius)
  shape.quadraticCurveTo(s, s, s - radius, s)
  shape.lineTo(-s + radius, s)
  shape.quadraticCurveTo(-s, s, -s, s - radius)
  shape.lineTo(-s, -s + radius)
  shape.quadraticCurveTo(-s, -s, -s + radius, -s)
  return new THREE.ShapeGeometry(shape, 6)
}

/**
 * Studio reflections without downloading an HDR: a few emissive panels
 * rendered once into a prefiltered environment map.
 */
function buildEnvironment(gl: THREE.WebGLRenderer) {
  const env = new THREE.Scene()
  const panel = (w: number, h: number, color: string, intensity: number, pos: [number, number, number], look = new THREE.Vector3()) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(look)
    env.add(m)
  }
  env.background = new THREE.Color('#0a0b0e')
  panel(10, 3, '#ffffff', 1.3, [0, 7, -5]) // softbox overhead, behind so tops do not wash out
  panel(5, 3, '#ffffff', 1.6, [-7, 1, 2]) // left strip
  panel(7, 2, '#ffffff', 1.1, [7, -1, 2]) // right strip
  panel(3, 3, '#ffffff', 1.3, [2, 2, 9]) // front fill
  panel(5, 5, '#9b6bff', 1.2, [-5, -4, -5]) // coloured bounce
  panel(5, 5, '#3d7bff', 1.2, [6, -3, -6])
  panel(4, 4, '#ff5a36', 0.6, [0, -7, 3])
  const pmrem = new THREE.PMREMGenerator(gl)
  const tex = pmrem.fromScene(env, 0.03).texture
  pmrem.dispose()
  env.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      ;(o.material as THREE.Material).dispose()
    }
  })
  return tex
}

function Cube({ quality }: { quality: Quality }) {
  const { camera, invalidate, size, scene, gl } = useThree()
  const rig = useRef<THREE.Group>(null!)
  const cubies = useRef<THREE.Group[]>([])
  const key = useRef<THREE.DirectionalLight>(null!)
  const ambient = useRef<THREE.AmbientLight>(null!)
  const rim = useRef<THREE.PointLight>(null!)

  const { bodyGeo, stickerGeo, bodyMat, stickerMats, layout } = useMemo(() => {
    const bodyGeo = new RoundedBoxGeometry(0.94, 0.94, 0.94, 4, 0.13)
    const stickerGeo = roundedSquare(0.78, 0.13)
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: LOOKS.night.body,
      metalness: 0,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      ior: 1.5,
      thickness: 0.9,
      transmission: quality === 'high' ? 0.55 : 0,
      specularIntensity: 1,
    })
    const stickerMats = FACE_SECTIONS.map(
      (id) =>
        new THREE.MeshPhysicalMaterial({
          color: FACE_COLORS[id],
          emissive: FACE_COLORS[id],
          emissiveIntensity: 0.4,
          roughness: 0.4,
          clearcoat: 0.55,
          clearcoatRoughness: 0.25,
          envMapIntensity: 0.55,
        }),
    )
    // Which stickers each cubie carries, from its home position.
    const layout = hero.keyframes[0].map((c) => {
      const stickers: { face: number; quat: THREE.Quaternion; pos: THREE.Vector3 }[] = []
      FACE_NORMALS.forEach((n, f) => {
        const axis = Math.floor(f / 2)
        if (c.home[axis] !== n[axis]) return
        const normal = new THREE.Vector3(...n)
        stickers.push({
          face: f,
          quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal),
          pos: normal.clone().multiplyScalar(0.472),
        })
      })
      return { id: c.id, stickers }
    })
    return { bodyGeo, stickerGeo, bodyMat, stickerMats, layout }
  }, [quality])

  useEffect(() => {
    // Build reflections in a separate task so startup is not one long block.
    let envMap: THREE.Texture | null = null
    const envTimer = setTimeout(() => {
      envMap = buildEnvironment(gl)
      scene.environment = envMap
      invalidate()
    }, 120)
    runtime.camera = camera
    runtime.canvas = gl.domElement
    runtime.rig = rig.current
    runtime.invalidate = invalidate
    const unsubScroll = onScroll(invalidate)
    const unsubUi = ui.subscribe(invalidate)
    const onPointer = (e: PointerEvent) => {
      runtime.pointer.x = (e.clientX / innerWidth) * 2 - 1
      runtime.pointer.y = (e.clientY / innerHeight) * 2 - 1
      invalidate()
    }
    addEventListener('pointermove', onPointer, { passive: true })
    const onVisible = () => invalidate()
    document.addEventListener('visibilitychange', onVisible)
    playCube.onTurn = (human) => playTurn(human ? 1 : 0.45)
    runtime.sectionAt = sectionAt
    const detachPlay = runtime.playStage ? attachPlayControls(runtime.playStage) : () => {}
    const detachKeys = attachPlayKeys()
    ui.set({ cubeReady: true })
    return () => {
      clearTimeout(envTimer)
      scene.environment = null
      envMap?.dispose()
      detachPlay()
      detachKeys()
      unsubScroll()
      unsubUi()
      removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [camera, invalidate, gl, scene])

  useEffect(() => {
    runtime.bodies = cubies.current.map((g) => g.children[0] as THREE.Mesh)
  }, [layout])

  // Per-frame state that does not need React.
  const anim = useRef({
    intro: reducedMotion ? 1 : 0,
    pop: 1,
    lastSolveT: 0,
    lastIndex: -1,
    pointer: new THREE.Vector2(),
    dockQ: FACE_VIEW.work.clone().premultiply(TILT),
    rect: { cx: 0, cy: 0, s: 0 },
    rectInit: false,
    look: { ...LOOKS[ui.get().theme], body: LOOKS[ui.get().theme].body.clone() },
    rimColor: new THREE.Color(FACE_COLORS.work),
  })

  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      r: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      q2: new THREE.Quaternion(),
      spin: new THREE.Quaternion(),
      e: new THREE.Euler(),
      axes: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)],
      target: new THREE.Quaternion(),
      color: new THREE.Color(),
    }),
    [],
  )

  useFrame((_, rawDt) => {
    const a = anim.current
    const dt = Math.min(rawDt, 1 / 20)
    let moving = false
    const vh = size.height
    const vw = size.width
    const wpp = (2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / vh

    // ── Scroll-derived progress ──────────────────────────────
    let solveT: number
    let dockT: number
    if (reducedMotion) {
      const r = runtime.heroEl?.getBoundingClientRect()
      solveT = 1
      dockT = r && r.bottom < vh * 0.4 ? 1 : 0
    } else {
      const p = pinProgress(runtime.heroEl)
      solveT = clamp01(p / 0.74)
      dockT = smoothstep(0.8, 1, p)
    }

    let playF = 0
    const playEl = runtime.playStage
    if (playEl) {
      const r = playEl.getBoundingClientRect()
      const d = Math.abs(r.top + r.height / 2 - vh / 2)
      playF = 1 - smoothstep(vh * 0.18, vh * 0.62, d)
      if (reducedMotion) playF = playF > 0.5 ? 1 : 0
    }
    runtime.playFactor = playF

    // ── Which cube state to draw ─────────────────────────────
    if (playCube.update(dt)) moving = true
    const usePlay = playF > 0.001 || !playCube.solved || playCube.busy || playCube.dragging
    if (playF < 0.3 && !playCube.solved && !playCube.busy && !playCube.dragging) playCube.solve()

    let state: CubeState
    let active: { axis: number; layer: number; angle: number } | null = null
    if (usePlay) {
      state = playCube.state
      active = playCube.active()
    } else {
      const pose = hero.poseAt(solveT)
      state = pose.state
      if (pose.active) active = { ...pose.active.move, angle: pose.active.angle }
      if (pose.index !== a.lastIndex) {
        if (a.lastIndex !== -1 && dockT < 0.01) playTurn(0.5)
        a.lastIndex = pose.index
      }
      if (solveT >= 1 && a.lastSolveT < 1 && a.lastSolveT > 0) {
        a.pop = 0
        playSolved()
      }
      a.lastSolveT = solveT
    }

    for (let i = 0; i < state.length; i++) {
      const c = state[i]
      const g = cubies.current[c.id]
      if (!g) continue
      const r = c.rot
      tmp.m.set(r[0], r[1], r[2], c.pos[0] * SPACING, r[3], r[4], r[5], c.pos[1] * SPACING, r[6], r[7], r[8], c.pos[2] * SPACING, 0, 0, 0, 1)
      if (active && c.pos[active.axis] === active.layer) {
        tmp.r.makeRotationAxis(tmp.axes[active.axis], active.angle)
        tmp.m.premultiply(tmp.r)
      }
      g.matrix.copy(tmp.m)
      g.matrixWorldNeedsUpdate = true
    }

    // ── Where the cube sits: blend between DOM stages ────────
    const wide = runtime.wide.matches
    const rectOf = (el: HTMLElement | null, fill: number) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, s: Math.min(r.width, r.height) * fill }
    }
    const heroR = rectOf(runtime.heroStage, 0.8) ?? { cx: vw * 0.72, cy: vh / 2, s: Math.min(vw, vh) * 0.5 }
    const dockR = rectOf(wide ? runtime.railStage : runtime.slotStage, wide ? 0.78 : 0.92) ?? heroR
    const playR = rectOf(playEl, 0.62)

    const e = easeInOut(dockT)
    let cx = heroR.cx + (dockR.cx - heroR.cx) * e
    let cy = heroR.cy + (dockR.cy - heroR.cy) * e
    let s = heroR.s + (dockR.s - heroR.s) * e
    if (playR && playF > 0) {
      const f = easeInOut(playF)
      cx += (playR.cx - cx) * f
      cy += (playR.cy - cy) * f
      s += (playR.s - s) * f
    }

    // ── Orientation ──────────────────────────────────────────
    a.pointer.x = damp(a.pointer.x, runtime.pointer.x, 4, dt)
    a.pointer.y = damp(a.pointer.y, runtime.pointer.y, 4, dt)
    if (Math.abs(a.pointer.x - runtime.pointer.x) + Math.abs(a.pointer.y - runtime.pointer.y) > 0.002) moving = true
    const px = reducedMotion ? 0 : a.pointer.x
    const py = reducedMotion ? 0 : a.pointer.y

    const heroQ = tmp.q.setFromEuler(tmp.e.set(0.48 + py * 0.14, -0.62 - solveT * 0.5 + px * 0.24, 0, 'XYZ'))

    const activeFace = ui.get().active ?? 'work'
    tmp.target.copy(FACE_VIEW[activeFace]).premultiply(TILT)
    // A touch of pointer parallax on the docked navigator too.
    tmp.q2.setFromEuler(tmp.e.set(py * 0.12, px * 0.16, 0, 'XYZ'))
    tmp.target.premultiply(tmp.q2)
    if (a.dockQ.angleTo(tmp.target) > 0.002) {
      a.dockQ.slerp(tmp.target, 1 - Math.exp(-7 * dt))
      moving = true
    }

    const q = rig.current.quaternion
    q.copy(heroQ).slerp(a.dockQ, e)
    if (!reducedMotion && dockT > 0 && dockT < 1) {
      tmp.spin.setFromAxisAngle(tmp.axes[1], Math.PI * 2 * e)
      q.premultiply(tmp.spin)
    }
    if (playF > 0) {
      tmp.q2.setFromEuler(tmp.e.set(0.48 + runtime.orbit.pitch, -0.7 + runtime.orbit.yaw, 0, 'XYZ'))
      q.slerp(tmp.q2, easeInOut(playF))
    }

    // Intro spin and solve pop.
    if (a.intro < 1) {
      a.intro = Math.min(a.intro + dt / 1.5, 1)
      moving = true
      tmp.spin.setFromAxisAngle(tmp.axes[1], (1 - easeOutBack(a.intro)) * -1.6)
      q.premultiply(tmp.spin)
    }
    let scaleMul = 0.55 + 0.45 * easeOutBack(a.intro)
    if (a.pop < 1) {
      a.pop = Math.min(a.pop + dt / 0.7, 1)
      scaleMul *= 1 + 0.09 * Math.sin(Math.PI * a.pop) * (1 - a.pop * 0.5)
      moving = true
    }

    rig.current.position.set((cx - vw / 2) * wpp, -(cy - vh / 2) * wpp, 0)
    rig.current.scale.setScalar(Math.max((s * wpp) / CUBE_EXTENT, 0.0001) * scaleMul)

    // ── Theme and accent ─────────────────────────────────────
    const target = LOOKS[ui.get().theme]
    const L = a.look
    const k = 1 - Math.exp(-5 * dt)
    const before = L.body.r + L.transmission + L.emissive + L.key
    L.body.lerp(target.body, k)
    L.transmission += (target.transmission - L.transmission) * k
    L.roughness += (target.roughness - L.roughness) * k
    L.envIntensity += (target.envIntensity - L.envIntensity) * k
    L.emissive += (target.emissive - L.emissive) * k
    L.key += (target.key - L.key) * k
    L.ambient += (target.ambient - L.ambient) * k
    L.rim += (target.rim - L.rim) * k
    if (Math.abs(before - (L.body.r + L.transmission + L.emissive + L.key)) > 1e-4) moving = true

    bodyMat.color.copy(L.body)
    bodyMat.roughness = L.roughness
    if (quality === 'high') bodyMat.transmission = L.transmission
    scene.environmentIntensity = L.envIntensity
    for (const m of stickerMats) m.emissiveIntensity = L.emissive
    key.current.intensity = L.key
    ambient.current.intensity = L.ambient
    rim.current.intensity = L.rim

    const rimTarget = tmp.color.set(FACE_COLORS[playF > 0.5 ? 'play' : activeFace])
    const dr = Math.abs(a.rimColor.r - rimTarget.r) + Math.abs(a.rimColor.g - rimTarget.g) + Math.abs(a.rimColor.b - rimTarget.b)
    if (dr > 0.003) {
      a.rimColor.lerp(rimTarget, k)
      moving = true
    }
    rim.current.color.copy(a.rimColor)
    rim.current.position.set(rig.current.position.x - 2.5, rig.current.position.y + 2, -3)
    rim.current.distance = 0

    if (moving && document.visibilityState === 'visible') invalidate()
  })

  return (
    <>
      <ambientLight ref={ambient} intensity={0.3} />
      <directionalLight ref={key} position={[4, 6, 8]} intensity={1.6} />
      <pointLight ref={rim} position={[-3, 2, -3]} intensity={60} decay={1.6} />
      <group ref={rig}>
        {layout.map((c) => (
          <group
            key={c.id}
            matrixAutoUpdate={false}
            ref={(g) => {
              if (g) cubies.current[c.id] = g
            }}
          >
            <mesh geometry={bodyGeo} material={bodyMat} userData={{ cubie: c.id }} />
            {c.stickers.map((st) => (
              <mesh
                key={st.face}
                geometry={stickerGeo}
                material={stickerMats[st.face]}
                position={st.pos}
                quaternion={st.quat}
                userData={{ cubie: c.id, face: st.face }}
              />
            ))}
          </group>
        ))}
      </group>
    </>
  )
}

export default function Scene({ quality }: { quality: Quality }) {
  return (
    <Canvas
      aria-hidden
      frameloop="demand"
      dpr={[1, quality === 'high' ? 1.75 : 1.25]}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0, zIndex: 55, pointerEvents: 'none' }}
    >
      <Cube quality={quality} />
    </Canvas>
  )
}
