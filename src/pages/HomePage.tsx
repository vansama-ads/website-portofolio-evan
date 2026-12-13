import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { BrandPill } from '../components/BrandPill'
import { usePortfolio } from '../context/usePortfolio'
import { sortNewestFirst } from '../lib/sortByYear'
import type { WorkItem } from '../types/portfolio'
import './HomePage.css'

interface HomePageProps {
  onNavigate: (to: string) => void
}

function positiveMod(n: number, m: number): number {
  return ((n % m) + m) % m
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { data } = usePortfolio()
  const profile = data.profile

  const featuredItems = useMemo<WorkItem[]>(() => {
    const sorted = sortNewestFirst(data.works.items)
    const items = sorted.filter((w) => w.featuredOnHome)
    return items.length > 0 ? items : sorted
  }, [data.works.items])

  const [hoveredWork, setHoveredWork] = useState<WorkItem | null>(null)
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  const deckRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const focusCardRef = useRef<HTMLDivElement>(null)
  const originRectRef = useRef<DOMRect | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  // Virtual scroll state kept in refs for 60-120fps physics
  const scrollTargetRef = useRef(0)
  const scrollCurrentRef = useRef(0)
  const pointerXRef = useRef(0)
  const pointerYRef = useRef(0)
  const dragStateRef = useRef<{
    active: boolean
    moved: boolean
    startX: number
    startScroll: number
  }>({ active: false, moved: false, startX: 0, startScroll: 0 })

  const closeWorkCard = useCallback(() => {
    if (!selectedWork || isClosing) return
    const el = focusCardRef.current
    const origin = originRectRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced || !el || !origin) {
      setSelectedWork(null)
      return
    }

    const current = el.getBoundingClientRect()
    if (!current.width) {
      setSelectedWork(null)
      return
    }

    setIsClosing(true)
    const dx =
      origin.left + origin.width / 2 - (current.left + current.width / 2)
    const dy =
      origin.top + origin.height / 2 - (current.top + current.height / 2)
    const scale = origin.width / current.width

    el.style.transition =
      'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.52s cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
    el.style.opacity = '1'

    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      setSelectedWork(null)
      setIsClosing(false)
    }, 520)
  }, [isClosing, selectedWork])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [])

  // Keyboard navigation + Escape to close focus view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedWork) {
        closeWorkCard()
        return
      }
      if (selectedWork) return

      const step = Math.min(440, Math.max(290, window.innerWidth * 0.28))
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        setHasInteracted(true)
        scrollTargetRef.current += step * 0.85
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        setHasInteracted(true)
        scrollTargetRef.current -= step * 0.85
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeWorkCard, selectedWork])

  // Continuous RAF scroll + diagonal wave layout
  useEffect(() => {
    const count = featuredItems.length
    if (count === 0) return

    let rafId = 0
    const startTime = performance.now()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const onPointerMove = (e: PointerEvent) => {
      pointerXRef.current = (e.clientX / window.innerWidth) * 2 - 1
      pointerYRef.current = (e.clientY / window.innerHeight) * 2 - 1
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      if (document.hidden) return

      const vw = window.innerWidth
      const vh = window.innerHeight

      const cardW = vw < 640 ? Math.min(280, vw * 0.72) : Math.min(410, Math.max(290, vw * 0.275))
      const cardH = cardW / 1.38
      const step = cardW + (vw < 640 ? 22 : 34)
      const total = count * step

      // Smooth inertial damping
      scrollCurrentRef.current += (scrollTargetRef.current - scrollCurrentRef.current) * 0.085
      const scrollPos = scrollCurrentRef.current
      const elapsed = (now - startTime) / 1000

      // Right-to-left entrance glide on initial load so visitors notice cards are scrollable
      const introDuration = 1.45
      const introT = reducedMotion ? 1 : Math.min(1, elapsed / introDuration)
      const introEase = 1 - Math.pow(2, -10 * introT)
      const introOffset = (1 - introEase) * Math.min(860, vw * 0.68)
      const introOpacity = reducedMotion ? 1 : Math.min(1, elapsed / 0.35)

      // Anchor diagonal path so cards match mockup Images 1 & 5:
      // Bottom-left lower, stepping gently upward toward middle-right
      const centerX = vw < 640 ? vw * 0.5 : vw * 0.54
      const baseTop = vw < 640 ? vh * 0.56 : vh * 0.49
      const slope = vw < 640 ? 0.12 : 0.23

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i]
        if (!el) continue

        // Wrapped relative offset around viewport center
        const raw = i * step - scrollPos
        const rel = positiveMod(raw + total * 0.5, total) - total * 0.5 + introOffset

        const x = centerX + rel - cardW * 0.5
        const waveY = baseTop - rel * slope - cardH * 0.24
        const idleY = reducedMotion ? 0 : Math.sin(elapsed * 0.85 + i * 1.1) * 3.5
        const parallaxX = reducedMotion ? 0 : pointerXRef.current * -7
        const parallaxY = reducedMotion ? 0 : pointerYRef.current * -5

        const inView = x + cardW > -180 && x < vw + 180
        el.style.width = `${cardW}px`
        el.style.height = `${cardH}px`
        el.style.visibility = inView ? 'visible' : 'hidden'
        el.style.opacity = String(introOpacity)
        el.style.transform = `translate3d(${(x + parallaxX).toFixed(2)}px, ${(waveY + idleY + parallaxY).toFixed(2)}px, 0)`
        el.style.zIndex = String(20 + Math.round((rel + total) * 0.01))
      }
    }

    rafId = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [featuredItems])

  // Mouse wheel / trackpad scroll moves cards horizontally along the diagonal track
  useEffect(() => {
    const stage = deckRef.current
    if (!stage) return

    const onWheel = (e: WheelEvent) => {
      if (selectedWork) return
      e.preventDefault()
      setHasInteracted(true)
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      scrollTargetRef.current += delta * 1.05
    }

    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [selectedWork])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedWork) return
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: scrollTargetRef.current,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag.active || selectedWork) return
    const dx = e.clientX - drag.startX
    if (Math.abs(dx) > 6 && !drag.moved) {
      drag.moved = true
      setIsDragging(true)
      setHasInteracted(true)
    }
    if (drag.moved) {
      scrollTargetRef.current = drag.startScroll - dx * 1.25
    }
  }

  const endDrag = () => {
    dragStateRef.current.active = false
    setTimeout(() => {
      dragStateRef.current.moved = false
      setIsDragging(false)
    }, 30)
  }

  const openWorkCard = (item: WorkItem, idx: number) => {
    const slotEl = cardRefs.current[idx]
    const cardEl = slotEl?.querySelector('.home-card') as HTMLElement | null
    originRectRef.current = (cardEl ?? slotEl)?.getBoundingClientRect() ?? null
    setSelectedWork(item)
  }

  // FLIP animation: expand smoothly from the exact clicked card's position & size
  useLayoutEffect(() => {
    const el = focusCardRef.current
    const origin = originRectRef.current
    if (!selectedWork || !el || !origin) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const target = el.getBoundingClientRect()
    if (!target.width) return

    const dx =
      origin.left + origin.width / 2 - (target.left + target.width / 2)
    const dy =
      origin.top + origin.height / 2 - (target.top + target.height / 2)
    const scale = origin.width / target.width

    el.style.transition = 'none'
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
    el.getBoundingClientRect()

    el.style.transition =
      'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.62s cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = 'translate3d(0, 0, 0) scale(1)'
  }, [selectedWork])

  const activeInfo = selectedWork ?? hoveredWork

  return (
    <main className="home-stage">
      <header className="home-header">
        <BrandPill onNavigate={onNavigate} />

        <div className="home-title-wrap">
          <h1 className="fl-display-title">{profile.displayName}</h1>
        </div>

        {/* Left Header Info: swaps smoothly between default bio and hovered card info */}
        {!selectedWork && (
          <div className="home-info-area">
            {activeInfo ? (
              <div key={activeInfo.id} className="home-swap-block">
                <h2 className="home-sub-heading">{activeInfo.title.toUpperCase()}</h2>
                <p className="home-meta-line">
                  {activeInfo.role} - {activeInfo.year}
                </p>
                <p className="home-desc-line">{activeInfo.shortDescription}</p>
              </div>
            ) : (
              <div key="default-bio" className="home-swap-block">
                <h2 className="home-sub-heading">{profile.role}</h2>
                <p className="home-desc-line">{profile.tagline}</p>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Scroll-driven Floating Cards (Images 1 & 5) */}
      <div
        ref={deckRef}
        className={`home-deck${isDragging ? ' dragging' : ''}${selectedWork && !isClosing ? ' is-hidden' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {featuredItems.map((item, idx) => {
          const isSelectedCard = selectedWork?.id === item.id
          return (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el
              }}
              className="home-card-slot"
            >
              <div
                role="button"
                tabIndex={selectedWork ? -1 : 0}
                aria-label={`Preview ${item.title}`}
                className={`home-card${hoveredWork?.id === item.id ? ' hovered' : ''}`}
                style={
                  isSelectedCard
                    ? { opacity: 0, transition: 'none', pointerEvents: 'none' }
                    : undefined
                }
                onMouseEnter={() => setHoveredWork(item)}
                onMouseLeave={() =>
                  setHoveredWork((prev) => (prev?.id === item.id ? null : prev))
                }
                onFocus={() => setHoveredWork(item)}
                onClick={() => {
                  if (dragStateRef.current.moved) return
                  openWorkCard(item, idx)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openWorkCard(item, idx)
                  }
                }}
              >
                <img src={item.coverImage} alt={item.title} draggable={false} />
                <span className="home-card-file">{item.fileLabel}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Subtle scroll cue */}
      {!selectedWork && (
        <div
          className="home-scroll-hint"
          style={{ opacity: hasInteracted ? 0 : 1 }}
        >
          <span>Scroll or drag</span>
          <span aria-hidden="true">→</span>
        </div>
      )}

      {/* Selected Info Card State (Image 3) */}
      {selectedWork && (
        <section
          className={`home-focus-overlay${isClosing ? ' is-closing' : ''}`}
          aria-label={selectedWork.title}
        >
          <div className="home-focus-left">
            <div>
              <h2 className="home-sub-heading">{selectedWork.title.toUpperCase()}</h2>
              <p className="home-meta-line">
                {selectedWork.role} - {selectedWork.year}
              </p>
              <p className="home-desc-line">{selectedWork.shortDescription}</p>
            </div>

            <div className="home-focus-actions">
              <button
                type="button"
                className="fl-outline-pill"
                onClick={closeWorkCard}
              >
                Close
              </button>
              <button
                type="button"
                className="fl-solid-pill"
                onClick={() => onNavigate(`/work/${selectedWork.slug}`)}
              >
                <span>View Print</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <div className="home-focus-right">
            <div ref={focusCardRef} className="home-focus-card">
              <img
                src={selectedWork.coverImage}
                alt={selectedWork.title}
                draggable={false}
              />
              <span className="home-card-file">{selectedWork.fileLabel}</span>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
