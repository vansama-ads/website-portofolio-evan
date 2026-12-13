import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BrandPill } from '../components/BrandPill'
import { usePortfolio } from '../context/usePortfolio'
import { triggerDownload } from '../lib/download'
import { sortNewestFirst } from '../lib/sortByYear'
import type { CertificateItem } from '../types/portfolio'
import './CertificatesPage.css'

interface CertificatesPageProps {
  onNavigate: (to: string) => void
}

type DealPhase = 'hidden' | 'stack' | 'deal' | 'done'

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

const ZOOM_STEPS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5]

export function CertificatesPage({ onNavigate }: CertificatesPageProps) {
  const { data } = usePortfolio()
  const certificatesData = data.certificates

  const allItems = useMemo(
    () => sortNewestFirst(certificatesData.items),
    [certificatesData.items]
  )
  const seriesOptions = certificatesData.seriesOptions

  const [selectedSeries, setSelectedSeries] = useState<string>('ALL')
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1)
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [phase, setPhase] = useState<DealPhase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'done'
      : 'hidden'
  )
  const [zoomPct, setZoomPct] = useState(100)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }))
  const [introBounds, setIntroBounds] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 640
      ? { w: window.innerWidth, h: 310 }
      : { w: 490, h: 380 }
  )
  const [ratios, setRatios] = useState<Record<string, number>>({})

  const stageRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<number[]>([])

  // Pan/zoom inertia state in ref for smooth 60-120fps physics
  const panRef = useRef({
    x: 0,
    y: 0,
    z: 1,
    tx: 0,
    ty: 0,
    tz: 1,
    vx: 0,
    vy: 0,
    sv: 0,
    sw: 0,
    drag: false,
    moved: 0,
    lx: 0,
    ly: 0,
    lt: 0,
    raf: 0,
  })

  const filteredItems = useMemo(() => {
    if (selectedSeries === 'ALL') return allItems
    return allItems.filter(
      (item) => item.series.toUpperCase() === selectedSeries.toUpperCase()
    )
  }, [allItems, selectedSeries])

  // Track viewport size and intro exclusion zone via ResizeObserver
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })
    }
    window.addEventListener('resize', onResize)

    const introEl = introRef.current
    if (!introEl) {
      return () => window.removeEventListener('resize', onResize)
    }

    const measure = () => {
      setIntroBounds({
        w: Math.max(introEl.offsetWidth, introEl.scrollWidth) + 48,
        h: introEl.offsetHeight + 36,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(introEl)

    return () => {
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [])

  // Generous card sizes with clear spacing so cards never overlap
  const layoutCards = useMemo(() => {
    const { w, h } = viewport
    const isMobile = w < 640
    const baseW = isMobile
      ? clamp(w * 0.56, 185, 235)
      : clamp(w * 0.195, 225, 290)
    const maxRot = 5.5

    // Generate spaced grid slots avoiding the top-left intro area
    const colGap = baseW * 1.28
    const rowGap = (baseW / 1.38) * 1.32
    const slots: { x: number; y: number; dist: number }[] = []

    const centerX = isMobile ? w * 0.5 : w * 0.64
    const centerY = isMobile ? h * 0.66 : h * 0.5

    const startY = isMobile ? introBounds.h + rowGap * 0.52 : rowGap * 0.65
    for (let row = 0; row < 6; row++) {
      const y = startY + row * rowGap
      if (y > h * 1.55) break
      for (let col = 0; col < 6; col++) {
        const x = (row % 2 ? colGap * 0.28 : 0) + colGap * 0.52 + col * colGap
        if (x > w * 1.65) break
        if (
          !isMobile &&
          x - baseW * 0.56 < introBounds.w &&
          y - (baseW / 1.38) * 0.56 < introBounds.h
        ) {
          continue
        }
        const dist =
          Math.hypot((x - centerX) / w, (y - centerY) / h) +
          seeded(row * 19 + col * 31) * 0.05
        slots.push({ x, y, dist })
      }
    }

    slots.sort((a, b) => a.dist - b.dist)

    return filteredItems.map((item, idx) => {
      const slot = slots[idx] ?? slots[slots.length - 1] ?? { x: centerX, y: centerY }
      const seed = idx + 1
      const jitterX = (seeded(seed * 3.1) - 0.5) * colGap * 0.08
      const jitterY = (seeded(seed * 5.7) - 0.5) * rowGap * 0.08
      const width = baseW * (0.96 + seeded(seed * 9.3) * 0.1)
      const rot = (seeded(seed * 13.7) - 0.5) * 2 * maxRot
      return {
        item,
        idx,
        x: slot.x + jitterX,
        y: slot.y + jitterY,
        w: width,
        rot,
      }
    })
  }, [filteredItems, introBounds.h, introBounds.w, viewport])

  const tableBounds = useMemo(() => {
    if (layoutCards.length === 0) {
      return { x0: 0, x1: viewport.w, y0: 0, y1: viewport.h }
    }
    let x0 = Infinity
    let x1 = -Infinity
    let y0 = Infinity
    let y1 = -Infinity
    for (const c of layoutCards) {
      const ratio = ratios[c.item.previewImage] || 1.38
      const h = c.w / ratio
      x0 = Math.min(x0, c.x - c.w / 2)
      x1 = Math.max(x1, c.x + c.w / 2)
      y0 = Math.min(y0, c.y - h / 2)
      y1 = Math.max(y1, c.y + h / 2)
    }
    return { x0, x1, y0, y1 }
  }, [layoutCards, ratios, viewport.h, viewport.w])

  const clampPan = useCallback(() => {
    const p = panRef.current
    const { w, h } = viewport
    const r = p.tz
    const minX = Math.min(0, w - 160 - tableBounds.x1 * r)
    const maxX = Math.max(0, 160 - tableBounds.x0 * r)
    const minY = Math.min(0, h - 160 - tableBounds.y1 * r)
    const maxY = Math.max(0, 160 - tableBounds.y0 * r)
    p.tx = clamp(p.tx, minX, maxX)
    p.ty = clamp(p.ty, minY, maxY)
  }, [tableBounds, viewport])

  const applyTransform = useCallback(() => {
    const p = panRef.current
    const layer = layerRef.current
    if (!layer) return
    layer.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) scale(${p.z.toFixed(4)})`
    layer.style.setProperty('--sway', p.sw.toFixed(3))
  }, [])

  const startLoop = useCallback(() => {
    const p = panRef.current
    if (p.raf) return

    const tick = () => {
      if (!p.drag) {
        if (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05) {
          p.tx += p.vx
          p.ty += p.vy
          p.vx *= 0.92
          p.vy *= 0.92
          clampPan()
        } else {
          p.vx = 0
          p.vy = 0
        }
      }

      p.x += (p.tx - p.x) * 0.2
      p.y += (p.ty - p.y) * 0.2
      p.z += (p.tz - p.z) * 0.16
      p.sv *= 0.9
      p.sw += (clamp(p.sv * 0.2, -6, 6) - p.sw) * 0.16
      applyTransform()

      const settled =
        Math.abs(p.tx - p.x) < 0.1 &&
        Math.abs(p.ty - p.y) < 0.1 &&
        Math.abs(p.tz - p.z) < 0.0005 &&
        !p.vx &&
        !p.vy &&
        !p.drag &&
        Math.abs(p.sw) < 0.01 &&
        Math.abs(p.sv) < 0.05

      if (settled) {
        p.x = p.tx
        p.y = p.ty
        p.z = p.tz
        p.sw = 0
        p.sv = 0
        applyTransform()
        p.raf = 0
        return
      }
      p.raf = requestAnimationFrame(tick)
    }

    p.raf = requestAnimationFrame(tick)
  }, [applyTransform, clampPan])

  useEffect(() => {
    const pan = panRef.current
    return () => cancelAnimationFrame(pan.raf)
  }, [])

  // Stack-then-deal animation on initial load & filter change
  const triggerDeal = useCallback(
    (stackDelay: number, count: number) => {
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
      setHoveredIdx(-1)
      setPhase('stack')

      // Reset pan smoothly to origin on re-deal
      const p = panRef.current
      p.tx = 0
      p.ty = 0
      p.vx = 0
      p.vy = 0
      startLoop()

      const stepDelay = Math.min(55, 420 / Math.max(1, count))
      const t1 = window.setTimeout(() => setPhase('deal'), stackDelay)
      const t2 = window.setTimeout(
        () => setPhase('done'),
        stackDelay + 1050 + count * stepDelay
      )
      timersRef.current.push(t1, t2)
    },
    [startLoop]
  )

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const t = window.setTimeout(() => triggerDeal(520, allItems.length), 60)
    return () => {
      clearTimeout(t)
      timersRef.current.forEach(clearTimeout)
    }
  }, [allItems.length, triggerDeal])

  const setZoomTo = useCallback(
    (nextZoom: number, focalX = viewport.w / 2, focalY = viewport.h / 2) => {
      const p = panRef.current
      const clampedZ = clamp(Math.round(nextZoom * 100) / 100, 0.55, 1.5)
      p.tx = focalX - ((focalX - p.tx) / p.tz) * clampedZ
      p.ty = focalY - ((focalY - p.ty) / p.tz) * clampedZ
      p.tz = clampedZ
      clampPan()
      startLoop()
      setZoomPct(Math.round(clampedZ * 100))
    },
    [clampPan, startLoop, viewport.h, viewport.w]
  )

  const stepZoom = (dir: -1 | 1) => {
    const curr = panRef.current.tz
    const next =
      dir > 0
        ? ZOOM_STEPS.find((z) => z > curr + 0.01)
        : [...ZOOM_STEPS].reverse().find((z) => z < curr - 0.01)
    if (next) setZoomTo(next)
  }

  // Wheel pan & pinch/ctrl zoom
  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      if (selectedCert) return
      e.preventDefault()
      const p = panRef.current
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect()
        setZoomTo(
          p.tz * Math.exp(-e.deltaY * 0.008),
          e.clientX - rect.left,
          e.clientY - rect.top
        )
        return
      }
      p.tx -= e.deltaX
      p.ty -= e.deltaY
      p.sv += (-e.deltaX + e.deltaY * 0.4) * 0.1
      clampPan()
      startLoop()
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [clampPan, selectedCert, setZoomTo, startLoop])

  // Keyboard modal controls (Esc, Left/Right)
  useEffect(() => {
    if (!selectedCert) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCert(null)
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const idx = filteredItems.findIndex((c) => c.id === selectedCert.id)
        if (idx === -1) return
        const delta = e.key === 'ArrowRight' ? 1 : -1
        const next = filteredItems[(idx + delta + filteredItems.length) % filteredItems.length]
        setSelectedCert(next)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filteredItems, selectedCert])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || selectedCert) return
    const target = e.target as HTMLElement
    if (target.closest('[data-lt-ui]')) return
    const p = panRef.current
    p.drag = true
    p.moved = 0
    p.lx = e.clientX
    p.ly = e.clientY
    p.lt = performance.now()
    p.vx = 0
    p.vy = 0
    startLoop()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = panRef.current
    if (!p.drag) return
    const dx = e.clientX - p.lx
    const dy = e.clientY - p.ly
    const now = performance.now()
    const dt = Math.max(1, now - p.lt)
    p.lx = e.clientX
    p.ly = e.clientY
    p.lt = now
    p.moved += Math.abs(dx) + Math.abs(dy)
    if (p.moved > 6 && !isDragging) {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      setIsDragging(true)
      setHoveredIdx(-1)
    }
    p.tx += dx
    p.ty += dy
    p.x += dx
    p.y += dy
    p.vx = (dx / dt) * 16
    p.vy = (dy / dt) * 16
    p.sv = p.vx - p.vy * 0.4
    clampPan()
  }

  const endDrag = () => {
    const p = panRef.current
    if (!p.drag) return
    p.drag = false
    setTimeout(() => {
      setIsDragging(false)
    }, 30)
  }

  // Focal stack point on right-center of canvas
  const stackOrigin = {
    x: viewport.w < 640 ? viewport.w * 0.5 : viewport.w * 0.65,
    y: viewport.w < 640 ? viewport.h * 0.66 : viewport.h * 0.5,
  }

  const selectedIndex = selectedCert
    ? filteredItems.findIndex((c) => c.id === selectedCert.id)
    : -1

  return (
    <main
      ref={stageRef}
      className={`cert-stage${isDragging ? ' is-dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {/* Top-right floating frame count pill */}
      <div className="cert-top-right-pill" data-lt-ui="true">
        {String(filteredItems.length).padStart(2, '0')} Certificates
      </div>

      {/* Left Intro & Filter Chips */}
      <header ref={introRef} className="cert-intro-overlay">
        <BrandPill onNavigate={onNavigate} />

        <div className="cert-title-wrap">
          <h1 className="cert-display-title">CERTIFICATES</h1>
        </div>

        <div className="cert-rule" />
        <p className="cert-intro-text">
          {certificatesData.intro} Drag to explore the table, hover to lift a
          certificate, click to inspect and download PDF.
        </p>

        <div className="cert-drag-cue">
          <span className="cert-drag-cue-line" />
          <span>DRAG TO EXPLORE</span>
        </div>

        <div
          className="cert-filter-bar"
          role="toolbar"
          aria-label="Filter certificates"
          data-lt-ui="true"
        >
          {['ALL', ...seriesOptions].map((series) => {
            const active = selectedSeries === series
            const label =
              series === 'ALL' ? `ALL ${allItems.length}` : series
            return (
              <button
                key={series}
                type="button"
                aria-pressed={active}
                className={`cert-filter-chip${active ? ' active' : ''}`}
                onClick={() => {
                  const nextCount =
                    series === 'ALL'
                      ? allItems.length
                      : allItems.filter(
                          (item) =>
                            item.series.toUpperCase() === series.toUpperCase()
                        ).length
                  setSelectedSeries(series)
                  triggerDeal(340, nextCount)
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
      </header>

      {/* Light Table Cards */}
      <div ref={layerRef} className="cert-table-layer">
        {layoutCards.map((card) => {
          const ratio = ratios[card.item.previewImage] || 1.38
          const cardW = card.w
          const cardH = cardW / ratio
          const isHovered = hoveredIdx === card.idx && !isDragging && phase === 'done'

          const isStacked = phase === 'hidden' || phase === 'stack'
          const stackJitterX =
            stackOrigin.x + (seeded((card.idx + 1) * 2.3) - 0.5) * 18
          const stackJitterY =
            stackOrigin.y + (seeded((card.idx + 1) * 4.1) - 0.5) * 18
          const stackRot = (seeded((card.idx + 1) * 7.7) - 0.5) * 24

          const transform = isStacked
            ? `translate3d(${(stackJitterX - cardW / 2).toFixed(1)}px, ${(stackJitterY - cardH / 2).toFixed(1)}px, 0) rotate(${stackRot.toFixed(2)}deg) scale(${phase === 'hidden' ? 1.12 : 0.94})`
            : `translate3d(${(card.x - cardW / 2).toFixed(1)}px, ${(card.y - cardH / 2).toFixed(1)}px, 0) rotate(${isHovered ? 0 : card.rot.toFixed(2)}deg) scale(${isHovered ? 1.14 : 1})`

          const stepDelay = Math.min(0.055, 0.42 / Math.max(1, layoutCards.length))
          const transition =
            phase === 'hidden'
              ? 'none'
              : phase === 'stack'
                ? `transform 0.58s cubic-bezier(0.55, 0, 0.2, 1) ${((layoutCards.length - card.idx) * 0.015).toFixed(3)}s, opacity 0.4s var(--ease)`
                : phase === 'deal'
                  ? `transform 1.05s cubic-bezier(0.2, 0.85, 0.25, 1) ${(card.idx * stepDelay).toFixed(3)}s, opacity 0.4s var(--ease)`
                  : `transform ${isHovered ? '0.55s' : '0.9s'} var(--ease), opacity 0.5s var(--ease)`

          const swayMult = (0.55 + seeded((card.idx + 1) * 11.3) * 0.9).toFixed(2)
          const orderNo = String(card.idx + 1).padStart(2, '0')

          return (
            <div
              key={card.item.id}
              role="button"
              tabIndex={phase === 'done' ? 0 : -1}
              aria-label={`${card.item.title}, ${card.item.year}`}
              className={`cert-print-slot${isHovered ? ' is-hovered' : ''}`}
              style={{
                width: cardW,
                height: cardH,
                transform,
                opacity: phase === 'hidden' || selectedCert?.id === card.item.id ? 0 : 1,
                zIndex: phase === 'done' ? (isHovered ? 20 : 2) : 2 + layoutCards.length - card.idx,
                pointerEvents: phase === 'done' ? 'auto' : 'none',
                transition,
              }}
              onPointerEnter={() => {
                if (!panRef.current.drag && phase === 'done') {
                  setHoveredIdx(card.idx)
                }
              }}
              onPointerLeave={() => {
                setHoveredIdx((prev) => (prev === card.idx ? -1 : prev))
              }}
              onClick={() => {
                if (panRef.current.moved > 6) return
                setSelectedCert(card.item)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setSelectedCert(card.item)
                }
              }}
            >
              <div
                className="cert-print-frame"
                style={{ '--sway-mult': swayMult } as React.CSSProperties}
              >
                <img
                  src={card.item.previewImage}
                  alt={card.item.title}
                  draggable={false}
                  onLoad={(e) => {
                    const img = e.currentTarget
                    if (img.naturalWidth && img.naturalHeight) {
                      const nextRatio = clamp(
                        img.naturalWidth / img.naturalHeight,
                        0.72,
                        1.85
                      )
                      setRatios((prev) =>
                        Math.abs((prev[card.item.previewImage] || 0) - nextRatio) < 0.01
                          ? prev
                          : { ...prev, [card.item.previewImage]: nextRatio }
                      )
                    }
                  }}
                />
              </div>

              <span className="cert-print-hover-label">
                {orderNo} — {card.item.title} · {card.item.year}
              </span>
            </div>
          )
        })}
      </div>

      {/* Bottom-right Zoom Pill */}
      <div className="cert-zoom-bar" data-lt-ui="true">
        <button
          type="button"
          className="cert-zoom-btn"
          aria-label="Zoom out"
          onClick={() => stepZoom(-1)}
        >
          −
        </button>
        <span className="cert-zoom-val">{zoomPct}%</span>
        <button
          type="button"
          className="cert-zoom-btn"
          aria-label="Zoom in"
          onClick={() => stepZoom(1)}
        >
          +
        </button>
      </div>

      {/* Expanded Preview Modal on Click (Image + Info + Download PDF) */}
      {selectedCert && (
        <div
          className="cert-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="cert-modal-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cert-modal-stage">
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  className="fl-outline-pill cert-modal-side-btn cert-modal-side-prev"
                  aria-label="Previous certificate"
                  onClick={() => {
                    const prev =
                      filteredItems[
                        (selectedIndex - 1 + filteredItems.length) %
                          filteredItems.length
                      ]
                    setSelectedCert(prev)
                  }}
                >
                  ‹
                </button>
              )}

              <div className="cert-modal-plate">
                <img
                  src={selectedCert.previewImage}
                  alt={selectedCert.title}
                  draggable={false}
                />
              </div>

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  className="fl-outline-pill cert-modal-side-btn cert-modal-side-next"
                  aria-label="Next certificate"
                  onClick={() => {
                    const next =
                      filteredItems[(selectedIndex + 1) % filteredItems.length]
                    setSelectedCert(next)
                  }}
                >
                  ›
                </button>
              )}
            </div>

            <div className="cert-modal-footer">
              <div className="cert-modal-info">
                <h2>{selectedCert.title}</h2>
                <p className="cert-modal-subtitle">{selectedCert.subtitle}</p>
                <p className="cert-modal-issuer">
                  {String(selectedIndex + 1).padStart(2, '0')} · {selectedCert.series} ·{' '}
                  {selectedCert.issuer} · {selectedCert.year}
                </p>
              </div>

              <div className="cert-modal-actions">
                <button
                  type="button"
                  className="fl-outline-pill"
                  onClick={() => setSelectedCert(null)}
                >
                  Close
                </button>

                <button
                  type="button"
                  className="fl-solid-pill"
                  onClick={() =>
                    triggerDownload(
                      selectedCert.pdfFile,
                      selectedCert.downloadFileName
                    )
                  }
                >
                  <span>Download PDF</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
