// Paints the hero's DOM text and boxes onto a 2D canvas, at the same place,
// so the WebGL glass can refract an exact copy of the page behind it.

export function paintBackdrop(target: HTMLCanvasElement, root: HTMLElement, dpr: number, background: string) {
  const box = root.getBoundingClientRect()
  const w = Math.round(box.width * dpr)
  const h = Math.round(box.height * dpr)
  if (target.width !== w) target.width = w
  if (target.height !== h) target.height = h
  const ctx = target.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = background
  ctx.fillRect(0, 0, box.width, box.height)

  for (const el of root.querySelectorAll<HTMLElement>('[data-paint]')) {
    const cs = getComputedStyle(el)
    if (el.dataset.paint === 'box') {
      const r = el.getBoundingClientRect()
      ctx.fillStyle = cs.backgroundColor
      ctx.beginPath()
      ctx.roundRect(r.left - box.left, r.top - box.top, r.width, r.height, parseFloat(cs.borderTopLeftRadius) || 0)
      ctx.fill()
      continue
    }
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
    ctx.fillStyle = cs.color
    ctx.textBaseline = 'alphabetic'
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let node: Node | null
    while ((node = walker.nextNode())) {
      const text = node.textContent ?? ''
      const re = /\S+/g
      let m: RegExpExecArray | null
      while ((m = re.exec(text))) {
        range.setStart(node, m.index)
        range.setEnd(node, m.index + m[0].length)
        const rects = range.getClientRects()
        if (!rects.length) continue
        const r = rects[0]
        const metrics = ctx.measureText(m[0])
        const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent
        ctx.fillText(m[0], r.left - box.left, r.top - box.top + ascent)
      }
    }
  }
}
