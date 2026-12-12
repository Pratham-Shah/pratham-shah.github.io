import { animate, type AnimationPlaybackControls } from 'motion'

/** Pointer lean. Velocity carries across frames, so it keeps up with the cursor. */
export function trackSpring(initial = 0) {
  let value = initial
  let vel = 0
  return {
    get value() {
      return value
    },
    step(target: number, dt: number, snap: boolean) {
      if (snap) {
        value = target
        vel = 0
        return
      }
      const a = (target - value) * 180 - vel * 22
      vel += a * dt
      value += vel * dt
    },
  }
}

/** Fan open and close. One spring per folder, started when the open id changes. */
export function tweenSpring(initial = 0) {
  let value = initial
  let ctrl: AnimationPlaybackControls | null = null
  let target = initial
  return {
    get value() {
      return value
    },
    to(next: number, snap: boolean) {
      if (!snap && next === target && ctrl) return
      target = next
      ctrl?.stop()
      ctrl = null
      if (snap || Math.abs(next - value) < 0.0008) {
        value = next
        return
      }
      ctrl = animate(value, next, {
        type: 'spring',
        stiffness: 180,
        damping: 22,
        mass: 1,
        onUpdate: (v) => {
          value = v
        },
      })
    },
  }
}
