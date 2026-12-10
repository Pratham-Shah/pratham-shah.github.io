import { useEffect, useState } from 'react'

/**
 * Builds an SVG displacement filter that bends the backdrop near an element's
 * rounded edges, like a thick glass lens. Chromium-only (backdrop-filter: url()).
 * Returns the CSS value to use for backdrop-filter, or null while measuring.
 */
export function useLiquidFilter(el: HTMLElement | null, id: string, enabled: boolean) {
  const [map, setMap] = useState<{ url: string; w: number; h: number } | null>(null)

  useEffect(() => {
    if (!enabled || !el) return
    let last = ''
    const build = () => {
      const w = Math.round(el.offsetWidth)
      const h = Math.round(el.offsetHeight)
      const key = `${w}x${h}`
      if (!w || !h || key === last) return
      last = key
      setMap({ url: displacementMap(w, h, h / 2, Math.min(22, h * 0.42)), w, h })
    }
    build()
    const ro = new ResizeObserver(build)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el, enabled])

  const svg =
    enabled && map ? (
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="soft" />
          <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="map" preserveAspectRatio="none" />
          <feDisplacementMap in="soft" in2="map" scale="38" xChannelSelector="R" yChannelSelector="G" result="bent" />
          <feColorMatrix in="bent" type="saturate" values="1.7" />
        </filter>
      </svg>
    ) : null

  return { svg, value: enabled && map ? `url(#${id})` : null }
}

/** Encodes, per pixel, an inward-pointing offset that grows toward the bezel. */
function displacementMap(w: number, h: number, radius: number, bezel: number): string {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const r = Math.min(radius, w / 2, h / 2)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Signed distance to a rounded rectangle and its gradient.
      const px = x + 0.5 - w / 2
      const py = y + 0.5 - h / 2
      const qx = Math.abs(px) - (w / 2 - r)
      const qy = Math.abs(py) - (h / 2 - r)
      let nx = 0
      let ny = 0
      let dist: number
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy)
        dist = r - l
        nx = (qx / l) * Math.sign(px)
        ny = (qy / l) * Math.sign(py)
      } else if (qx > qy) {
        dist = r - qx
        nx = Math.sign(px)
      } else {
        dist = r - qy
        ny = Math.sign(py)
      }
      const t = Math.max(0, 1 - dist / bezel)
      const m = t * t * (3 - 2 * t) // smooth ramp into the edge
      const i = (y * w + x) * 4
      // Sample inward (toward the centre): negative of the outward normal.
      img.data[i] = 128 - nx * m * 127
      img.data[i + 1] = 128 - ny * m * 127
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL()
}
