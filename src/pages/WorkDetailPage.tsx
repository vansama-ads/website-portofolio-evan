import { useEffect, useMemo, useState } from 'react'
import { BrandPill } from '../components/BrandPill'
import { usePortfolio } from '../context/usePortfolio'
import { sortNewestFirst } from '../lib/sortByYear'
import type { GalleryFrame } from '../types/portfolio'
import './WorkDetailPage.css'

interface WorkDetailPageProps {
  slug: string
  onNavigate: (to: string) => void
}

export function WorkDetailPage({ slug, onNavigate }: WorkDetailPageProps) {
  const { data } = usePortfolio()
  const items = useMemo(
    () => sortNewestFirst(data.works.items),
    [data.works.items]
  )

  const currentIndex = useMemo(() => {
    const idx = items.findIndex((item) => item.slug === slug)
    return idx >= 0 ? idx : 0
  }, [items, slug])

  const work = items[currentIndex]
  const nextWork = items[(currentIndex + 1) % items.length]

  const [lightboxFrame, setLightboxFrame] = useState<GalleryFrame | null>(null)
  const [activeMobileIdx, setActiveMobileIdx] = useState(0)

  const safeMobileIdx =
    work && work.gallery.length > 0
      ? Math.min(activeMobileIdx, work.gallery.length - 1)
      : 0

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxFrame(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (!work) return null

  const frames: GalleryFrame[] =
    work.gallery.length > 0
      ? work.gallery
      : [{ image: work.coverImage, caption: work.coverCaption || work.title }]

  const totalStr = String(frames.length).padStart(2, '0')

  const metaRows = [
    { key: 'TYPE', value: work.type },
    { key: 'YEAR', value: work.year },
    { key: 'ROLE', value: work.role },
    { key: 'TEAM', value: work.team },
    { key: 'STATUS', value: work.status },
    { key: 'TOOLS', value: work.tools.join(', ') },
  ]

  const currentNo = String(currentIndex + 1).padStart(2, '0')
  const totalWorksStr = String(items.length).padStart(2, '0')
  const activeMobileFrame = frames[safeMobileIdx] ?? frames[0]

  return (
    <main className="fl-page">
      <div className="fl-topbar">
        <BrandPill onNavigate={onNavigate} />
        <div className="detail-top-right">
          <a
            href="/work"
            className="fl-outline-pill"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/work')
            }}
          >
            <span aria-hidden="true">←</span>
            <span>ALL WORKS</span>
          </a>
          <span className="fl-brand-pill detail-count-pill">
            {currentNo} — {totalWorksStr}
          </span>
        </div>
      </div>

      <div className="detail-layout">
        {/* Mobile-only Top Plate Viewer with Thumbnail Switcher */}
        <section className="detail-mobile-viewer" aria-label="Project Gallery">
          <div
            role="button"
            tabIndex={0}
            className="detail-plate-frame"
            aria-label={`Zoom ${activeMobileFrame.caption}`}
            onClick={() => setLightboxFrame(activeMobileFrame)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setLightboxFrame(activeMobileFrame)
              }
            }}
          >
            <img
              key={activeMobileFrame.image}
              src={activeMobileFrame.image}
              alt={activeMobileFrame.caption}
              className="fl-preview-img"
            />
          </div>
          <div className="detail-plate-caption">
            <span className="caption-text">{activeMobileFrame.caption}</span>
            <span className="caption-counter">
              {String(safeMobileIdx + 1).padStart(2, '0')} / {totalStr}
            </span>
          </div>

          {frames.length > 1 && (
            <div className="detail-mobile-thumbs" role="tablist" aria-label="Select image">
              {frames.map((frame, idx) => (
                <button
                  key={`${work.id}-mthumb-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeMobileIdx}
                  className={`detail-mobile-thumb${idx === safeMobileIdx ? ' active' : ''}`}
                  onClick={() => setActiveMobileIdx(idx)}
                >
                  <img src={frame.image} alt={frame.caption} />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Left Project Specification Column (Image 6) */}
        <section className="detail-info-col">
          <div className="detail-mobile-num" aria-hidden="true">
            {currentNo}
          </div>
          <div className="detail-mobile-rule" />
          <h1 className="fl-display-title">{work.title.toUpperCase()}</h1>
          <p className="detail-desc">{work.description}</p>

          <div className="detail-meta-table">
            {metaRows.map((row) => (
              <div key={row.key} className="detail-meta-row">
                <span className="detail-meta-key">{row.key}</span>
                <span className="detail-meta-val">{row.value}</span>
              </div>
            ))}
          </div>

          <div className="detail-section">
            <h2>Background</h2>
            <p>{work.background}</p>
          </div>

          <div className="detail-section">
            <h2>Result</h2>
            <p>{work.result}</p>
          </div>

          <div className="detail-actions">
            {work.demoUrl ? (
              <a
                href={work.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="fl-solid-pill detail-action-btn"
              >
                <span>DEMO</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span
                className="fl-solid-pill detail-action-btn"
                style={{ opacity: 0.45, cursor: 'default' }}
                title="Add demoUrl in src/data/works.json to enable live link"
              >
                <span>DEMO</span>
                <span aria-hidden="true">↗</span>
              </span>
            )}

            {nextWork && nextWork.id !== work.id && (
              <a
                href={`/work/${nextWork.slug}`}
                className="fl-outline-pill detail-next-pill"
                onClick={(e) => {
                  e.preventDefault()
                  setActiveMobileIdx(0)
                  onNavigate(`/work/${nextWork.slug}`)
                }}
              >
                <span>NEXT — {nextWork.title.toUpperCase()}</span>
                <span aria-hidden="true">›</span>
              </a>
            )}
          </div>
        </section>

        {/* Right Showcase Plates Column (Image 6) */}
        <section className="detail-gallery-col" aria-label="Project Gallery">
          {frames.map((frame, idx) => {
            const idxStr = String(idx + 1).padStart(2, '0')
            return (
              <figure
                key={`${work.id}-frame-${idx}`}
                className="detail-plate"
                style={{ animationDelay: `${(0.1 + idx * 0.08).toFixed(2)}s` }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className="detail-plate-frame"
                  aria-label={`Zoom ${frame.caption}`}
                  onClick={() => setLightboxFrame(frame)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setLightboxFrame(frame)
                    }
                  }}
                >
                  <img src={frame.image} alt={frame.caption} loading="lazy" />
                </div>
                <figcaption className="detail-plate-caption">
                  <span className="caption-text">{frame.caption}</span>
                  <span className="caption-counter">
                    {idxStr} / {totalStr}
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </section>
      </div>

      {lightboxFrame && (
        <div
          className="detail-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxFrame(null)}
        >
          <img
            src={lightboxFrame.image}
            alt={lightboxFrame.caption}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="detail-lightbox-bar">
            <span>{lightboxFrame.caption}</span>
            <button
              type="button"
              className="fl-outline-pill"
              onClick={() => setLightboxFrame(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
