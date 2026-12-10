import * as THREE from 'three'
import type { FaceId } from '../content/profile'
import { parseMove } from '../cube/moves'
import { playCube } from '../cube/player'
import type { Axis, Layer } from '../cube/state'
import { ui } from '../lib/store'
import { FACE_SECTIONS, runtime } from './runtime'

const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]

interface Hit {
  cubie: number
  /** Outward face normal in cube-local space, as axis index and sign. */
  axis: Axis
  sign: 1 | -1
  point: THREE.Vector3
}

export function pick(clientX: number, clientY: number): Hit | null {
  const { camera, rig, canvas } = runtime
  if (!camera || !rig || !canvas) return null
  const r = canvas.getBoundingClientRect()
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1)
  raycaster.setFromCamera(ndc, camera)
  rig.updateMatrixWorld()
  const hit = raycaster.intersectObjects(rig.children, true)[0]
  if (!hit?.face) return null
  const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
  n.applyQuaternion(rig.quaternion.clone().invert())
  const abs = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]
  const axis = abs.indexOf(Math.max(...abs)) as Axis
  return {
    cubie: hit.object.userData.cubie as number,
    axis,
    sign: n.getComponent(axis) >= 0 ? 1 : -1,
    point: hit.point.clone(),
  }
}

/** Section whose face was clicked on the docked cube. */
export function sectionAt(clientX: number, clientY: number): FaceId | null {
  const hit = pick(clientX, clientY)
  if (!hit) return null
  return FACE_SECTIONS[hit.axis * 2 + (hit.sign === 1 ? 0 : 1)]
}

function toScreen(v: THREE.Vector3) {
  const { camera, canvas } = runtime
  const p = v.clone().project(camera!)
  const r = canvas!.getBoundingClientRect()
  return new THREE.Vector2(((p.x + 1) / 2) * r.width, ((1 - p.y) / 2) * r.height)
}

type DragState =
  | { kind: 'none' }
  | { kind: 'orbit'; x: number; y: number }
  | { kind: 'pending'; hit: Hit; x0: number; y0: number }
  | { kind: 'layer'; x0: number; y0: number; dir: THREE.Vector2; pxPerUnit: number }

/** Wire drag-to-turn and drag-to-orbit onto the play stage element. */
export function attachPlayControls(el: HTMLElement) {
  let drag: DragState = { kind: 'none' }

  const down = (e: PointerEvent) => {
    if (runtime.playFactor < 0.85 || e.button > 0) return
    el.setPointerCapture(e.pointerId)
    const hit = pick(e.clientX, e.clientY)
    drag = hit && !playCube.busy ? { kind: 'pending', hit, x0: e.clientX, y0: e.clientY } : { kind: 'orbit', x: e.clientX, y: e.clientY }
  }

  const move = (e: PointerEvent) => {
    if (drag.kind === 'none') return
    if (drag.kind === 'orbit') {
      runtime.orbit.yaw += (e.clientX - drag.x) * 0.008
      runtime.orbit.pitch = Math.max(-1, Math.min(1, runtime.orbit.pitch + (e.clientY - drag.y) * 0.006))
      drag.x = e.clientX
      drag.y = e.clientY
      runtime.invalidate()
      return
    }
    const d = new THREE.Vector2(e.clientX - drag.x0, e.clientY - drag.y0)
    if (drag.kind === 'pending') {
      if (d.length() < 8) return
      const { hit } = drag
      const rig = runtime.rig!
      const normal = AXES[hit.axis].clone().multiplyScalar(hit.sign)
      const unit = rig.scale.x // world size of one cubie
      let best: { axis: Axis; dir: THREE.Vector2; px: number; score: number } | null = null
      for (const a of [0, 1, 2] as Axis[]) {
        if (a === hit.axis) continue
        // Rotating about +a moves a point on this face along a × n.
        const t = AXES[a].clone().cross(normal).applyQuaternion(rig.quaternion).multiplyScalar(unit)
        const sv = toScreen(hit.point.clone().add(t)).sub(toScreen(hit.point))
        const px = sv.length()
        if (px < 1) continue
        const dir = sv.divideScalar(px)
        const score = Math.abs(dir.dot(d))
        if (!best || score > best.score) best = { axis: a, dir, px, score }
      }
      if (!best) return
      const layer = playCube.state[hit.cubie].pos[best.axis] as Layer
      if (!playCube.beginDrag(best.axis, layer)) {
        drag = { kind: 'orbit', x: e.clientX, y: e.clientY }
        return
      }
      drag = { kind: 'layer', x0: drag.x0, y0: drag.y0, dir: best.dir, pxPerUnit: best.px }
    }
    if (drag.kind === 'layer') {
      // Arc length / radius: a sticker sits about 1.5 cubies from the axis.
      playCube.setDragAngle(d.dot(drag.dir) / drag.pxPerUnit / 1.5)
      runtime.invalidate()
    }
  }

  const up = () => {
    if (drag.kind === 'layer') playCube.endDrag()
    drag = { kind: 'none' }
    runtime.invalidate()
  }

  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  return () => {
    el.removeEventListener('pointerdown', down)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up)
    el.removeEventListener('pointercancel', up)
  }
}

/** Cube notation on the keyboard while the play cube is in view. */
export function attachPlayKeys() {
  const onKey = (e: KeyboardEvent) => {
    if (runtime.playFactor < 0.85 || e.metaKey || e.ctrlKey || e.altKey) return
    const { paletteOpen, chessOpen } = ui.get()
    if (paletteOpen || chessOpen) return
    const t = e.target as HTMLElement
    if (t.closest('input, textarea, [contenteditable]')) return
    const face = e.key.toUpperCase()
    if (!'RLUDFBMES'.includes(face) || face.length !== 1) return
    e.preventDefault()
    playCube.enqueue(parseMove(e.shiftKey ? `${face}'` : face))
    runtime.invalidate()
  }
  addEventListener('keydown', onKey)
  return () => removeEventListener('keydown', onKey)
}
