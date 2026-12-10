import type { Camera, Group, Mesh } from 'three'
import type { FaceId } from '../content/profile'

/**
 * Mutable bridge between the DOM and the WebGL scene. DOM components register
 * the elements the cube should sit inside ("stages"); the scene measures them
 * every frame and flies the cube between them.
 */
export const runtime = {
  /** The tall hero section; its scroll progress drives the solve. */
  heroEl: null as HTMLElement | null,
  heroStage: null as HTMLElement | null,
  /** Large navigator beside the content (wide screens). */
  railStage: null as HTMLElement | null,
  /** Small slot at the start of the bottom dock (narrow screens). */
  slotStage: null as HTMLElement | null,
  playStage: null as HTMLElement | null,
  wide: matchMedia('(min-width: 1180px)'),

  canvas: null as HTMLCanvasElement | null,
  camera: null as Camera | null,
  rig: null as Group | null,
  bodies: [] as Mesh[],
  /** Request a frame (the canvas renders on demand). */
  invalidate: () => {},
  /** Section whose face is under a screen point; set by the scene once loaded. */
  sectionAt: (_x: number, _y: number): FaceId | null => null,

  pointer: { x: 0, y: 0 },
  /** User orbit for the free-play cube, in radians. */
  orbit: { yaw: 0, pitch: 0 },
  /** 0 = cube in its hero/dock pose, 1 = fully in the play stage. */
  playFactor: 0,
}

/** Face index (see FACE_NORMALS order: +x, -x, +y, -y, +z, -z) -> section. */
export const FACE_SECTIONS: FaceId[] = ['projects', 'about', 'stack', 'contact', 'work', 'play']

export const FACE_COLORS: Record<FaceId, string> = {
  work: '#ff5a36',
  projects: '#3d7bff',
  stack: '#e2f53b',
  about: '#9b6bff',
  play: '#23d5a6',
  contact: '#ff4f9a',
}
