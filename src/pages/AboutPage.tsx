import { useEffect, useRef, useState } from 'react'
import profileImg from '../assets/profile.webp'
import signatureSvg from '../assets/signature.svg'
import { BrandPill } from '../components/BrandPill'
import { ParallaxFrame } from '../components/ParallaxFrame'
import { ToolLogo } from '../components/ToolLogo'
import { usePortfolio } from '../context/usePortfolio'
import { sortNewestFirst } from '../lib/sortByYear'
import './AboutPage.css'

interface AboutPageProps {
  onNavigate: (to: string) => void
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { data } = usePortfolio()
  const profile = data.profile
  const timelineData = data.timeline
  const toolsData = data.tools

  const timelineItems = sortNewestFirst(timelineData.items)
  const toolItems = toolsData.items

  const [historyExpanded, setHistoryExpanded] = useState(false)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const [cardHeights, setCardHeights] = useState<number[]>([])

  useEffect(() => {
    const measure = () => {
      setCardHeights(
        timelineItems.map((_, i) => cardRefs.current[i]?.offsetHeight ?? 94)
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    cardRefs.current.forEach((el) => {
      if (el) ro.observe(el)
    })
    return () => ro.disconnect()
  }, [timelineItems])

  return (
    <main className="fl-page">
      <div className="fl-topbar">
        <BrandPill onNavigate={onNavigate} />
      </div>

      <h1 className="fl-display-title">ABOUT</h1>

      <div className="about-layout">
        {/* Left Bio + Stacked Education & Experience Cards + Tools */}
        <section>
          <h2 className="about-name">{profile.fullName}</h2>
          <p className="about-role">{profile.role}</p>
          <p className="about-bio">{profile.aboutBio}</p>
          <p className="about-location">{profile.location}</p>

          <div className="about-timeline-section">
            <h3 className="about-timeline-heading">{timelineData.heading}</h3>

            <div
              className={`about-history-stack${historyExpanded ? ' is-expanded' : ''}`}
            >
              {timelineItems.map((item, idx) => {
                const currHeight = cardHeights[idx] ?? 80
                const isFirst = idx === 0
                const isVisibleInStack = idx <= 2

                const collapsedMargin = isFirst
                  ? 0
                  : isVisibleInStack
                    ? -(currHeight - 10)
                    : -currHeight

                const collapsedScale = Math.max(0.9, 1 - idx * 0.04)
                const collapsedOpacity = isVisibleInStack ? 1 : 0

                const style: React.CSSProperties = historyExpanded
                  ? {
                      marginTop: isFirst ? 0 : 12,
                      transform: 'scale(1)',
                      opacity: 1,
                      zIndex: timelineItems.length - idx,
                    }
                  : {
                      marginTop: collapsedMargin,
                      transform: `scale(${collapsedScale.toFixed(3)})`,
                      opacity: collapsedOpacity,
                      zIndex: timelineItems.length - idx,
                      pointerEvents: isFirst ? 'auto' : 'none',
                    }

                return (
                  <article
                    key={item.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el
                    }}
                    className={`about-history-card${isFirst && !historyExpanded ? ' is-clickable' : ''}`}
                    style={style}
                    onClick={() => {
                      if (!historyExpanded && timelineItems.length > 1) {
                        setHistoryExpanded(true)
                      }
                    }}
                  >
                    <div className="about-history-top">
                      <h4 className="about-history-title">{item.title}</h4>
                      <span className="about-history-type">
                        {item.type === 'WORK' ? 'Work' : 'Education'}
                      </span>
                    </div>
                    <div className="about-history-bottom">
                      <p className="about-history-desc">
                        {item.skillDescription}
                      </p>
                      <span className="about-history-year">{item.year}</span>
                    </div>
                  </article>
                )
              })}
            </div>

            {timelineItems.length > 1 && (
              <div className="about-history-toggle-wrap">
                <button
                  type="button"
                  className="about-history-toggle"
                  aria-expanded={historyExpanded}
                  onClick={() => setHistoryExpanded((v) => !v)}
                >
                  <span>{historyExpanded ? 'Hide' : 'Show all'}</span>
                  <span
                    className={`about-history-chevron${historyExpanded ? ' is-open' : ''}`}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 12 12" width="10" height="10">
                      <path
                        d="M2.5 4.5L6 8l3.5-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="about-tools-section">
            <h3 className="about-timeline-heading">{toolsData.heading}</h3>

            <div className="about-tools-groups">
              {(
                [
                  {
                    key: 'DESIGN_ART',
                    label: 'Design & Art',
                    items: toolItems.filter(
                      (t) => t.category !== 'DEVELOPMENT'
                    ),
                  },
                  {
                    key: 'DEVELOPMENT',
                    label: 'Development',
                    items: toolItems.filter(
                      (t) => t.category === 'DEVELOPMENT'
                    ),
                  },
                ] as const
              ).map((group) => (
                <div key={group.key} className="about-tools-group">
                  <div className="about-tools-group-label">{group.label}</div>
                  {group.items.length > 0 ? (
                    <div className="about-tools-grid">
                      {group.items.map((tool, idx) => (
                        <div
                          key={tool.id}
                          className="about-tool-card"
                          style={{
                            animationDelay: `${(0.18 + idx * 0.05).toFixed(2)}s`,
                          }}
                        >
                          <span className="about-tool-icon">
                            <ToolLogo icon={tool.icon} name={tool.name} />
                          </span>
                          <span className="about-tool-name">{tool.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="about-tools-empty">Belum ada tool.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Portrait with Farline Perspective Card */}
        <aside className="about-photo-col">
          <div style={{ width: 'min(640px, 100%)' }}>
            <ParallaxFrame
              intensity={7}
              baseRotateY={-20}
              baseRotateX={1.5}
              baseRotateZ={2}
              perspective={1050}
            >
              <div className="about-photo-card">
                <img
                  src={data.aboutImageUrl || profileImg}
                  alt={profile.fullName}
                  draggable={false}
                />
                <p className="about-photo-caption">{profile.aboutImageCaption}</p>
              </div>
            </ParallaxFrame>

            <div className="about-signature-wrap">
              <img
                src={signatureSvg}
                alt={`${profile.fullName} signature`}
                className="about-signature-img"
                draggable={false}
              />
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
