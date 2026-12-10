import type { Quality } from '../scene/Scene'

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** High tier gets real glass transmission; low tier gets glossy acrylic. */
export function quality(): Quality {
  const coarse = matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  return !coarse && cores >= 4 && memory >= 4 ? 'high' : 'low'
}

/** backdrop-filter: url(#svg) only renders in Chromium. */
export function supportsLiquidGlass(): boolean {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
  return !!brands?.some((b) => b.brand === 'Chromium')
}
