import { BrandPill } from '../components/BrandPill'
import { ParallaxFrame } from '../components/ParallaxFrame'
import { usePortfolio } from '../context/usePortfolio'
import { triggerDownload } from '../lib/download'
import './ContactPage.css'

interface ContactPageProps {
  onNavigate: (to: string) => void
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const { data } = usePortfolio()
  const contactData = data.contact
  return (
    <main className="fl-page">
      <div className="fl-topbar">
        <BrandPill onNavigate={onNavigate} />
      </div>

      <h1 className="fl-display-title">CONTACT</h1>

      <div className="contact-layout">
        {/* Left Direct Contact Links (Image 8) */}
        <section>
          <p className="contact-intro">{contactData.intro}</p>
          <p className="contact-location">{contactData.location}</p>

          <a href={`mailto:${contactData.email}`} className="contact-email-link">
            <span>{contactData.email}</span>
            <span className="arrow" aria-hidden="true">
              ↗
            </span>
          </a>

          <div className="contact-rows">
            <div className="contact-row">
              <span className="contact-row-label">PHONE</span>
              <div className="contact-row-links">
                <a
                  href={contactData.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-direct-link"
                >
                  <span>{contactData.phoneDisplay}</span>
                  <span className="arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <a
                  href={contactData.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-direct-link"
                >
                  <span>WhatsApp</span>
                  <span className="arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
            </div>

            <div className="contact-row">
              <span className="contact-row-label">CHANNEL</span>
              <div className="contact-row-links">
                {contactData.channels.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-direct-link"
                  >
                    <span>{ch.label}</span>
                    <span className="arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right Parallax Backdrop + Frosted Glass CV Card (Image 8) */}
        <aside className="contact-visual-stage">
          <div className="contact-backdrop-wrap">
            <ParallaxFrame intensity={7} baseRotateY={-5} baseRotateX={2}>
              <div className="contact-backdrop-card">
                <img
                  src={contactData.cv.backdropImage}
                  alt=""
                  draggable={false}
                />
              </div>
            </ParallaxFrame>
          </div>

          <div className="contact-cv-glass">
            <h2>{contactData.cv.title}</h2>
            <p>{contactData.cv.description}</p>

            <div className="contact-cv-links">
              {contactData.cv.files.map((file) => (
                <button
                  key={file.label}
                  type="button"
                  className="contact-cv-btn"
                  onClick={() => triggerDownload(file.url, file.fileName)}
                >
                  <span>{file.label}</span>
                  <span className="arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
