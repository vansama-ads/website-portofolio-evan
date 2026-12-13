import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface ParallaxFrameProps {
  children: ReactNode
  className?: string
  intensity?: number
  baseRotateY?: number
  baseRotateX?: number
  baseRotateZ?: number
  perspective?: number
}

/**
 * Interactive perspective + subtle idle float inspired by Farline's About frame.
 */
export function ParallaxFrame({
  children,
  className = '',
  intensity = 8,
  baseRotateY = -4,
  baseRotateX = 2,
  baseRotateZ = 0,
  perspective = 1100,
}: ParallaxFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId = 0
    const startTime = performance.now()

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1
      targetY = (e.clientY / window.innerHeight) * 2 - 1
    }

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick)
      if (document.hidden) return

      currentX += (targetX - currentX) * 0.06
      currentY += (targetY - currentY) * 0.06

      const elapsed = (now - startTime) / 1000
      const floatY = Math.sin(elapsed * 0.9) * 4
      const floatRot = Math.sin(elapsed * 0.6) * 0.45

      const el = frameRef.current
      if (el) {
        const rotY = baseRotateY + currentX * intensity + floatRot
        const rotX = baseRotateX - currentY * (intensity * 0.65)
        el.style.transform = `perspective(${perspective}px) translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${baseRotateZ.toFixed(2)}deg)`
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      cancelAnimationFrame(rafId)
    }
  }, [baseRotateX, baseRotateY, baseRotateZ, intensity, perspective])

  return (
    <div
      ref={frameRef}
      className={className}
      style={{
        willChange: 'transform',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  )
}
