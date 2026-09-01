import { useEffect, useState } from 'react'
import profile from './assets/profile.webp'
import './App.css'

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Competitions', href: '#competitions' },
]

const devSkills = [
  'PHP',
  'Laravel',
  'JavaScript',
  'TypeScript',
  'React',
  'Python',
  'MySQL',
  'Blade',
]

const designSkills = [
  'Figma',
  'UI/UX Design',
  'CorelDRAW',
  'IbisPaint',
  'Canva',
  'CapCut',
  'Aseprite',
  'Graphic Design',
]

const hardwareSkills = ['ESP32', 'MicroPython', 'IoT', 'Sensor Integration']

const toolSkills = [
  'Visual Studio Code',
  'Git',
  'GitHub',
  'XAMPP',
  'phpMyAdmin',
  'Thunder Client',
  'Jupyter Notebook',
  'Godot',
]

const stripItems = [
  'Web Development',
  'Backend',
  'UI/UX Design',
  'Laravel',
  'React',
  'Figma',
  'Graphic Design',
  'ESP32',
  'Illustration',
  'Game Dev',
  'TypeScript',
  'Python',
  'Blade',
  'Branding',
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            ro.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    els.forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [])

  return (
    <>
      <nav className="nav">
        <div className="container nav-inner">
          <a href="#top" className="nav-logo">
            evan<span className="dot">.</span>dev
          </a>
          <button
            className="nav-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
          </button>
          <ul className={`nav-links${menuOpen ? ' open' : ''}`}>
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
            <li>
              <a href="#contact" className="nav-cta">
                Contact
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow">
                <span className="pulse" />
                Sidoarjo, Indonesia
              </div>
              <h1 className="hero-title">
                Evan
                <br />
                <span className="grad">Mahardika</span>{' '}
                <span className="hand-note">@kitsuto_design</span>
              </h1>
              <p className="hero-sub">
                Developer &amp; designer — building web applications, crafting
                interfaces, and exploring creative digital experiences.
              </p>
              <div className="hero-ctas">
                <a href="#projects" className="btn btn-solid">
                  View Projects
                </a>
                <a href="#contact" className="btn btn-outline">
                  Let&apos;s Talk
                </a>
              </div>
            </div>

            <div className="hero-card">
              <h4>What I Do</h4>
              <div className="role-pills">
                <span className="role-pill acc">Web Developer</span>
                <span className="role-pill">UI/UX Designer</span>
                <span className="role-pill">Graphic Designer</span>
                <span className="role-pill">Illustrator</span>
                <span className="role-pill">Game Developer</span>
              </div>
              <span className="hand">code + canvas</span>
            </div>
          </div>
        </div>
      </header>

      <div className="strip">
        <div className="strip-track">
          {[...stripItems, ...stripItems].map((s, i) => (
            <span key={i}>
              {s} <b>•</b>
            </span>
          ))}
        </div>
      </div>

      <section className="section" id="about">
        <div className="container">
          <div className="section-head">
            <span className="section-label">About</span>
            <h2>Mixing development with visual design</h2>
          </div>
          <div className="about-grid">
            <div className="about-text reveal">
              <p>
                I am a student at SMK Telkom Sidoarjo majoring in Sistem
                Informasi Jaringan dan Aplikasi (SIJA). My interests cover
                both technology and creative work — on the technical side I
                enjoy web development, particularly backend development and
                building web-based applications. On the creative side I enjoy
                UI/UX design, graphic design, illustration, and exploring
                game development.
              </p>
              <p>
                I like working on projects where design and technology can be
                combined. Through school projects, personal projects, and
                competitions, I have explored web applications, educational
                platforms, safety systems, game development, and digital
                interfaces.
              </p>
              <span className="about-note">let&apos;s build &amp; design ✦</span>
            </div>
            <div className="about-side reveal">
              <div className="about-portrait">
                <img
                  src={profile}
                  alt="Portrait of Evan Mahardika"
                  loading="lazy"
                />
                <span className="portrait-sticker">hello, I&apos;m Evan ✦</span>
              </div>
              <div className="skill-tags">
                <span className="skill-tag design">UI/UX Design</span>
                <span className="skill-tag dev">Backend Dev</span>
                <span className="skill-tag design">Graphic Design</span>
                <span className="skill-tag dev">Web App</span>
                <span className="skill-tag hardware">Embedded</span>
                <span className="skill-tag misc">Game Dev</span>
                <span className="skill-tag misc">Illustration</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section projects" id="projects">
        <div className="container">
          <div className="section-head">
            <span className="section-label">Projects</span>
            <h2>Selected work</h2>
            <p>
              A mix of school, personal, and competition projects across web
              development and design.
            </p>
          </div>

          <div className="project-grid">
            {/* Deenia */}
            <div className="project-card wide">
              <span className="project-num">01</span>
              <div className="project-meta">
                <span className="project-badge">Web Development</span>
                <span className="project-badge">Education</span>
                <span className="project-badge status">2026</span>
              </div>
              <h3 className="project-title">Deenia</h3>
              <p className="project-full">
                Educational website focused on the history of Islam, built
                around an interactive timeline and gamification concept
                inspired by language-learning platforms.
              </p>
              <div className="project-grid-feat">
                <div>
                  <h5>Problem</h5>
                  <p>
                    Traditional material is hard to explore as static text —
                    Deenia makes history interactive through structured
                    lessons, quizzes, and gamification.
                  </p>
                </div>
                <div>
                  <h5>Solution</h5>
                  <p>
                    Organizes Islamic history into eras, chapters, acts,
                    lessons, and quizzes with progress and score tracking.
                  </p>
                </div>
                <div>
                  <h5>Role</h5>
                  <p>
                    UI/UX Designer &amp; Developer — interface, landing page,
                    Laravel backend, CRUD, API, and authentication.
                  </p>
                </div>
              </div>
              <div className="project-feat">
                <span>Timeline</span>
                <span>Interactive lessons</span>
                <span>Quiz system</span>
                <span>Matching-pair quiz</span>
                <span>Progress tracking</span>
                <span>Score system</span>
                <span>Leaderboard</span>
                <span>Auth</span>
                <span>Admin dashboard</span>
              </div>
              <div className="project-footer">
                <div className="project-links">
                  {['Laravel', 'PHP', 'Blade', 'MySQL', 'React', 'TypeScript', 'Figma'].map(
                    (t) => (
                      <span key={t} className="link-chip">
                        {t}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* SATRIA */}
            <div className="project-card">
              <span className="project-num">02</span>
              <div className="project-meta">
                <span className="project-badge">Smart City</span>
                <span className="project-badge">Safety</span>
                <span className="project-badge status">2026</span>
              </div>
              <h3 className="project-title">SATRIA</h3>
              <p className="project-desc">
                Safety &amp; Traffic Risk Intelligence Assistant — a concept
                helping users understand and assess traffic-related risks
                through a web-based interface with Live and Simulation modes.
              </p>
              <div className="project-feat">
                <span>Live Mode</span>
                <span>Simulation Mode</span>
                <span>Risk-oriented UI</span>
                <span>Interactive interface</span>
              </div>
              <div className="project-footer">
                <span className="link-chip">Figma</span>
                <span className="link-chip">UI/UX</span>
              </div>
            </div>

            {/* Flank */}
            <div className="project-card">
              <span className="project-num">03</span>
              <div className="project-meta">
                <span className="project-badge">Game Development</span>
                <span className="project-badge status">2026</span>
              </div>
              <h3 className="project-title">Flank</h3>
              <p className="project-desc">
                Indie game project with a pixel-art visual direction — exploring
                2D development, character design, environment design, and game
                assets.
              </p>
              <div className="project-feat">
                <span>Pixel-art style</span>
                <span>2D characters</span>
                <span>Game assets</span>
                <span>Visual direction</span>
              </div>
              <div className="project-footer">
                <span className="link-chip">Godot</span>
                <span className="link-chip">LibreSprite</span>
              </div>
            </div>

            {/* BSA */}
            <div className="project-card">
              <span className="project-num">04</span>
              <div className="project-meta">
                <span className="project-badge">Web Development</span>
                <span className="project-badge status">School / PKL</span>
              </div>
              <h3 className="project-title">BSA Internal Management System</h3>
              <p className="project-desc">
                An internal management system developed for Toko BSA as part of
                a school practical work (PKL) project.
              </p>
              <div className="project-footer">
                <span className="link-chip">Laravel</span>
                <span className="link-chip">PHP</span>
                <span className="link-chip">MySQL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="skills">
        <div className="container">
          <div className="section-head">
            <span className="section-label">Skills</span>
            <h2>Tools I work with</h2>
            <p>Development, design, and embedded — across the full stack of building products.</p>
          </div>
          <div className="skill-cols">
            <div className="skill-card dev">
              <h4>
                <span className="ic">⌘</span> Development
              </h4>
              <p>Backend and frontend systems for web-based applications.</p>
              <div className="skill-chips">
                {devSkills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="skill-card design">
              <h4>
                <span className="ic">✦</span> Design
              </h4>
              <p>Interfaces, graphics, illustration, and visual communication.</p>
              <div className="skill-chips">
                {designSkills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="skill-card hardware">
              <h4>
                <span className="ic">⚡</span> Hardware / Embedded
              </h4>
              <p>IoT and embedded experiments with microcontrollers.</p>
              <div className="skill-chips">
                {hardwareSkills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="skill-card misc">
              <h4>
                <span className="ic">🧰</span> Other Tools
              </h4>
              <p>Everyday tooling for development and game creation.</p>
              <div className="skill-chips">
                {toolSkills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="competitions">
        <div className="container">
          <div className="section-head">
            <span className="section-label">Competitions</span>
            <h2>Lomba &amp; kompetisi</h2>
            <p>Competition projects and achievements.</p>
          </div>
          <div className="competition-list">
            <div className="competition-card">
              <div className="info">
                <h3>FITCOM 3.0</h3>
                <p className="sub">
                  <b>Universitas Dinamika</b> • Web Development • Team
                </p>
                <div className="competition-tags">
                  <span>Project: Farm.ing</span>
                  <span>UI/UX Designer</span>
                  <span>CRUD Developer</span>
                </div>
              </div>
              <div className="result-badge finalis">Finalis</div>
            </div>

            <div className="competition-card">
              <div className="info">
                <h3>Mage 12 ITS</h3>
                <p className="sub">
                  <b>Institut Teknologi Sepuluh Nopember</b> • App Development •
                  Team
                </p>
                <div className="competition-tags">
                  <span>Project: SATRIA</span>
                  <span>Mobile Application</span>
                  <span>UI/UX Designer</span>
                </div>
              </div>
              <div className="result-badge progress">On-going</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="container">
          <div className="contact-inner">
            <div>
              <div className="section-head">
                <span className="section-label">Contact</span>
                <h2>Let&apos;s work together</h2>
                <p>Reach out for collaborations, projects, or just to say hi.</p>
              </div>
              <div className="contact-links">
                <a href="mailto:illustration.ofevan@gmail.com" className="contact-link">
                  <span className="ic">✉</span>
                  <span className="tt">
                    illustration.ofevan@gmail.com
                    <small>Email</small>
                  </span>
                </a>
                <a
                  href="https://instagram.com/kitsuto_design"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-link"
                >
                  <span className="ic">◎</span>
                  <span className="tt">
                    @kitsuto_design
                    <small>Illustration &amp; creative work</small>
                  </span>
                </a>
              </div>
            </div>
            <div className="contact-card">
              <h3>Creative work</h3>
              <p>
                Explore my illustrations and artwork on Instagram at{' '}
                <b>@kitsuto_design</b>.
              </p>
              <span className="hand">see you there ✦</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© 2026 Evan Mahardika</span>
          <span className="hand">dev + design</span>
        </div>
      </footer>
    </>
  )
}

export default App
