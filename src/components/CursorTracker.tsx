import { useEffect, useRef, useState } from 'react'

type CursorVariant =
  | 'default'
  | 'text'
  | 'card'
  | 'view'
  | 'interactive'
  | 'hidden'

export function CursorTracker() {
  const dotRef = useRef<HTMLDivElement>(null)
  const [variant, setVariant] = useState<CursorVariant>('hidden')
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reduced.matches) return

    let targetX = -100
    let targetY = -100
    let currentX = -100
    let currentY = -100
    let rafId = 0
    let visible = false

    const detectVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default'
      if (target.closest('input, textarea, select')) return 'hidden'
      if (target.closest('.home-card, .cert-print-slot, .fl-preview-frame')) {
        return 'view'
      }
      if (
        target.closest(
          'a, button, [role="button"], .fl-table-row, .detail-plate-frame'
        ) ||
        window.getComputedStyle(target).cursor === 'pointer'
      ) {
        return 'interactive'
      }
      if (
        target.closest(
          '.home-focus-card, .about-photo-card, .contact-cv-glass, .about-tool-card'
        )
      ) {
        return 'card'
      }
      if (target.closest('h1, h2, h3, h4, p, span, figcaption')) {
        return 'text'
      }
      return 'default'
    }

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX + 12
      targetY = e.clientY + 32
      if (!visible) {
        currentX = targetX
        currentY = targetY
        visible = true
      }
      setVariant(detectVariant(e.target))
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => {
      visible = false
      setVariant('hidden')
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick)
      currentX += (targetX - currentX) * 0.2
      currentY += (targetY - currentY) * 0.2
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%)`
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`fl-cursor-tracker is-${variant}${pressed ? ' is-pressed' : ''}`}
    >
      <span className="fl-cursor-label">View</span>
    </div>
  )
}
