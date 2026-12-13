import { useMemo, useState } from 'react'
import { BrandPill } from '../components/BrandPill'
import { usePortfolio } from '../context/usePortfolio'
import { sortNewestFirst } from '../lib/sortByYear'

interface WorksPageProps {
  onNavigate: (to: string) => void
}

export function WorksPage({ onNavigate }: WorksPageProps) {
  const { data } = usePortfolio()
  const worksData = data.works

  const allItems = useMemo(
    () => sortNewestFirst(worksData.items),
    [worksData.items]
  )
  const seriesOptions = worksData.seriesOptions

  const [selectedSeries, setSelectedSeries] = useState<string>('ALL')
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const filteredItems = useMemo(() => {
    if (selectedSeries === 'ALL') return allItems
    return allItems.filter(
      (item) => item.series.toUpperCase() === selectedSeries.toUpperCase()
    )
  }, [allItems, selectedSeries])

  const activePreview = useMemo(() => {
    if (hoveredId) {
      const found = filteredItems.find((item) => item.id === hoveredId)
      if (found) return found
    }
    return filteredItems[0] ?? allItems[0] ?? null
  }, [allItems, filteredItems, hoveredId])

  return (
    <main className="fl-page">
      <div className="fl-topbar">
        <BrandPill onNavigate={onNavigate} />
        <span className="fl-brand-pill" style={{ cursor: 'default', pointerEvents: 'none' }}>
          {String(filteredItems.length).padStart(2, '0')} Works
        </span>
      </div>

      <h1 className="fl-display-title">WORKS</h1>
      <p className="fl-page-intro">{worksData.intro}</p>

      <div className="fl-split-layout">
        {/* Left Live Preview (Image 7) */}
        <aside className="fl-preview-pane">
          {activePreview && (
            <>
              <a
                href={`/work/${activePreview.slug}`}
                className="fl-preview-frame fl-preview-link"
                aria-label={`View ${activePreview.title}`}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(`/work/${activePreview.slug}`)
                }}
              >
                <img
                  key={activePreview.id}
                  src={activePreview.coverImage}
                  alt={activePreview.title}
                  className="fl-preview-img"
                />
              </a>
              <p className="fl-preview-caption">
                {activePreview.coverCaption ||
                  `${activePreview.title} - ${activePreview.subtitle}`}
              </p>
            </>
          )}
        </aside>

        {/* Right Index Table + Dynamic Series Filter */}
        <section aria-label="Works Archive">
          <div className="fl-filter-row" role="tablist" aria-label="Filter works by series">
            {['ALL', ...seriesOptions].map((series) => {
              const active = selectedSeries === series
              return (
                <button
                  key={series}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`fl-filter-pill${active ? ' active' : ''}`}
                  onClick={() => {
                    setSelectedSeries(series)
                    setHoveredId(null)
                  }}
                >
                  {series}
                </button>
              )
            })}
          </div>

          <div className="fl-table-head fl-label-micro">
            <span />
            <span>NO.</span>
            <span>TITLE</span>
            <span>SERIES</span>
            <span>YEAR</span>
          </div>

          <div>
            {filteredItems.map((item, idx) => {
              const isHovered = hoveredId === item.id
              return (
                <a
                  key={item.id}
                  href={`/work/${item.slug}`}
                  className="fl-table-row fl-row-anim"
                  style={{ animationDelay: `${(0.14 + idx * 0.045).toFixed(3)}s` }}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigate(`/work/${item.slug}`)
                  }}
                >
                  <span className="fl-thumb-box">
                    <img src={item.coverImage} alt="" loading="lazy" />
                  </span>
                  <span className="fl-cell-no">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="fl-cell-title">
                    <span className="fl-mobile-title-line">
                      <span className="fl-mobile-no">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="fl-title-text">{item.title}</span>
                    </span>
                    <span className="fl-mobile-sub">
                      {[item.series, item.subtitle].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="fl-cell-series">{item.series}</span>
                  <span className="fl-cell-year">
                    {isHovered ? 'OPEN →' : item.year}
                  </span>
                </a>
              )
            })}

            {filteredItems.length === 0 && (
              <p
                className="fl-label-micro"
                style={{ color: 'var(--grey)', padding: '28px 0' }}
              >
                No projects in {selectedSeries} yet — add items in src/data/works.json.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
