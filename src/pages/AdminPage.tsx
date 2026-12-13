import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { BrandPill } from '../components/BrandPill'
import { ToolLogo } from '../components/ToolLogo'
import { usePortfolio } from '../context/usePortfolio'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  addSeriesOption,
  deleteCertificate,
  deleteSeriesOption,
  deleteTimelineItem,
  deleteTool,
  deleteWork,
  reorderTools,
  saveCertificate,
  saveSiteSettings,
  saveTimelineItem,
  saveTool,
  saveWork,
  uploadPortfolioFile,
} from '../services/portfolioService'
import type {
  CertificateItem,
  TimelineItem,
  ToolCategory,
  ToolItem,
  WorkItem,
} from '../types/portfolio'
import './AdminPage.css'

interface AdminPageProps {
  onNavigate: (to: string) => void
}

type AdminTab = 'works' | 'certificates' | 'series' | 'about' | 'contact'

function emptyWork(): WorkItem {
  return {
    id: '',
    slug: '',
    no: '01',
    title: '',
    subtitle: '',
    fileLabel: '',
    series: 'UI/UX',
    role: '',
    year: String(new Date().getFullYear()),
    type: 'PERSONAL',
    team: 'INDIVIDUAL',
    status: 'FINISHED',
    tools: ['FIGMA'],
    shortDescription: '',
    description: '',
    background: '',
    result: '',
    demoUrl: '',
    featuredOnHome: true,
    coverImage: '',
    coverCaption: '',
    gallery: [],
  }
}

function emptyCert(): CertificateItem {
  return {
    id: '',
    no: '01',
    title: '',
    subtitle: '',
    series: 'COMPETITION',
    issuer: '',
    year: String(new Date().getFullYear()),
    previewImage: '',
    pdfFile: '',
    downloadFileName: 'certificate.pdf',
  }
}

function emptyTimeline(): TimelineItem {
  return {
    id: '',
    title: '',
    type: 'EDUCATION',
    skillDescription: '',
    year: String(new Date().getFullYear()),
  }
}

function emptyTool(): ToolItem {
  return {
    id: '',
    name: '',
    icon: 'default',
    category: 'DESIGN_ART',
  }
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const { data, refresh } = usePortfolio()
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState<AdminTab>('works')
  const [statusMsg, setStatusMsg] = useState('')
  const [busy, setBusy] = useState(false)

  // Forms
  const [workForm, setWorkForm] = useState<WorkItem>(emptyWork)
  const [toolsInput, setToolsInput] = useState('FIGMA')
  const [newWorkSeries, setNewWorkSeries] = useState('')

  const [certForm, setCertForm] = useState<CertificateItem>(emptyCert)
  const [newCertSeries, setNewCertSeries] = useState('')

  const [timelineForm, setTimelineForm] = useState<TimelineItem>(emptyTimeline)
  const [toolForm, setToolForm] = useState<ToolItem>(emptyTool)
  const [draggingToolId, setDraggingToolId] = useState<string | null>(null)
  const [dragOverToolId, setDragOverToolId] = useState<string | null>(null)
  const [toolsOrderOverride, setToolsOrderOverride] = useState<ToolItem[] | null>(
    null
  )

  const [settingsDraft, setSettingsDraft] = useState<typeof data | null>(null)
  const settingsForm = settingsDraft ?? data
  const setSettingsForm = setSettingsDraft

  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data: res }) => {
      setSession(res.session)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      setSession(s)
      if (s) {
        void refresh()
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [refresh])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setStatusMsg('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      setStatusMsg(`Login gagal: ${error.message}`)
    }
  }

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  const runAction = async (fn: () => Promise<void>, okMessage: string) => {
    setBusy(true)
    setStatusMsg('')
    try {
      await fn()
      await refresh()
      setStatusMsg(okMessage)
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Terjadi kesalahan.'
      setStatusMsg(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-shell">
      <div className="fl-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandPill onNavigate={onNavigate} />
          <span className="admin-badge-status">
            <span
              className={`admin-dot${data.source === 'local' ? ' local' : ''}`}
            />
            {data.source === 'supabase' ? 'Supabase Connected' : 'Local JSON Mode'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {session && (
            <button
              type="button"
              className="fl-outline-pill"
              onClick={handleLogout}
            >
              Logout
            </button>
          )}
          <a
            href="/"
            className="fl-outline-pill"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/')
            }}
          >
            ← Back to Site
          </a>
        </div>
      </div>

      <h1 className="fl-display-title">ADMIN</h1>

      {data.source === 'local' && data.errorMessage && (
        <div className="admin-notice">
          <strong>Info Koneksi Supabase:</strong> {data.errorMessage}
        </div>
      )}

      {!isSupabaseConfigured && (
        <div className="admin-notice">
          <strong>Supabase belum terhubung.</strong> Untuk mengaktifkan database
          PostgreSQL &amp; upload dari web:
          <ol style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            <li>
              Buat project di <strong>supabase.com</strong> lalu jalankan file{' '}
              <code>supabase/schema.sql</code> dan <code>supabase/seed.sql</code>{' '}
              di menu <strong>SQL Editor</strong>.
            </li>
            <li>
              Buat user admin di <strong>Authentication → Users</strong>.
            </li>
            <li>
              Copy <code>.env.example</code> menjadi <code>.env</code> lalu isi{' '}
              <code>VITE_SUPABASE_URL</code> dan{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>, kemudian restart{' '}
              <code>npm run dev</code>.
            </li>
          </ol>
        </div>
      )}

      {isSupabaseConfigured && !session && (
        <form className="admin-login-card" onSubmit={handleLogin}>
          <h2>Admin Sign In</h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-60)', marginBottom: 18 }}>
            Masuk dengan akun Supabase Auth untuk mengelola data &amp; upload file.
          </p>
          <div className="admin-field" style={{ marginBottom: 14 }}>
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="admin-pass">Password</label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="fl-solid-pill" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign In →'}
            </button>
          </div>
          {statusMsg && <p className="admin-toast">{statusMsg}</p>}
        </form>
      )}

      {isSupabaseConfigured && session && (
        <>
          <div className="admin-tabs">
            {(
              [
                ['works', 'Works'],
                ['certificates', 'Certificates'],
                ['series', 'Series'],
                ['about', 'About & Timeline'],
                ['contact', 'Contact & CV'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`fl-filter-pill${tab === key ? ' active' : ''}`}
                onClick={() => {
                  setTab(key)
                  setStatusMsg('')
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {statusMsg && <p className="admin-toast">{statusMsg}</p>}

          {/* WORKS TAB */}
          {tab === 'works' && (
            <div className="admin-grid">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong>Daftar Works ({data.works.items.length})</strong>
                  <button
                    type="button"
                    className="fl-outline-pill"
                    onClick={() => {
                      const next = emptyWork()
                      setWorkForm(next)
                      setToolsInput(next.tools.join(', '))
                    }}
                  >
                    + Baru
                  </button>
                </div>
                <div className="admin-list">
                  {data.works.items.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      className={`admin-list-item${workForm.id === w.id ? ' active' : ''}`}
                      onClick={() => {
                        setWorkForm(w)
                        setToolsInput(w.tools.join(', '))
                      }}
                    >
                      <div>
                        <div className="admin-list-title">{w.title}</div>
                        <div className="admin-list-sub">
                          {w.series} · {w.year}
                        </div>
                      </div>
                      <span className="fl-label-micro">Edit</span>
                    </button>
                  ))}
                </div>

                <div className="admin-form-card" style={{ marginTop: 18 }}>
                  <h3>Tambah Series Work</h3>
                  <div className="admin-upload-row">
                    <input
                      type="text"
                      placeholder="Contoh: 3D ART"
                      value={newWorkSeries}
                      onChange={(e) => setNewWorkSeries(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--line)',
                      }}
                    />
                    <button
                      type="button"
                      className="fl-outline-pill"
                      disabled={busy}
                      onClick={() =>
                        void runAction(async () => {
                          await addSeriesOption('work', newWorkSeries)
                          setNewWorkSeries('')
                        }, 'Series work ditambahkan.')
                      }
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              </div>

              <form
                className="admin-form-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  const parsedTools = toolsInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                  void runAction(
                    () =>
                      saveWork({
                        ...workForm,
                        slug:
                          workForm.slug ||
                          workForm.title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-'),
                        tools: parsedTools,
                      }),
                    'Work berhasil disimpan ke Supabase.'
                  )
                }}
              >
                <h3>{workForm.id ? `Edit: ${workForm.title}` : 'Tambah Work Baru'}</h3>
                <div className="admin-fields">
                  <div className="admin-field">
                    <label>Title</label>
                    <input
                      required
                      placeholder="Contoh: SATRIA"
                      value={workForm.title}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Slug (URL)</label>
                    <input
                      placeholder="otomatis-dari-title"
                      value={workForm.slug}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, slug: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Subtitle</label>
                    <input
                      placeholder="Contoh: MAGE 12 ITS"
                      value={workForm.subtitle}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, subtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Series</label>
                    <select
                      value={workForm.series}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, series: e.target.value })
                      }
                    >
                      {data.works.seriesOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Role</label>
                    <input
                      placeholder="Contoh: UI/UX DESIGNER"
                      value={workForm.role}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, role: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Year</label>
                    <input
                      required
                      placeholder="Contoh: 2026"
                      value={workForm.year}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, year: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Type</label>
                    <input
                      placeholder="PERSONAL / COMPETITION / CLIENT"
                      value={workForm.type}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, type: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Team</label>
                    <input
                      placeholder="SOLO / TEAM"
                      value={workForm.team}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, team: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Status</label>
                    <input
                      placeholder="FINISHED / IN PROGRESS"
                      value={workForm.status}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, status: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Tools (pisah koma)</label>
                    <input
                      placeholder="Contoh: FIGMA, REACT, TYPESCRIPT"
                      value={toolsInput}
                      onChange={(e) => setToolsInput(e.target.value)}
                    />
                  </div>
                  <div className="admin-field">
                    <label>File Label (Main Hover)</label>
                    <input
                      placeholder="Contoh: satria-cover.png"
                      value={workForm.fileLabel}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, fileLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Demo URL</label>
                    <input
                      placeholder="https://contoh-demo.vercel.app"
                      value={workForm.demoUrl}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, demoUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Short Description (Halaman Main)</label>
                    <textarea
                      placeholder="Ringkasan singkat 1-2 kalimat yang muncul di kartu halaman Main..."
                      value={workForm.shortDescription}
                      onChange={(e) =>
                        setWorkForm({
                          ...workForm,
                          shortDescription: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Description (Detail)</label>
                    <textarea
                      placeholder="Deskripsi lengkap project untuk halaman detail..."
                      value={workForm.description}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Background</label>
                    <textarea
                      placeholder="Latar belakang masalah dan tujuan project..."
                      value={workForm.background}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, background: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Result</label>
                    <textarea
                      placeholder="Hasil akhir, pencapaian, atau dampak project..."
                      value={workForm.result}
                      onChange={(e) =>
                        setWorkForm({ ...workForm, result: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Cover Image</label>
                    <div className="admin-upload-row">
                      {workForm.coverImage && (
                        <img
                          src={workForm.coverImage}
                          alt="Cover preview"
                          className="admin-preview-img"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (!f) return
                          void runAction(async () => {
                            const url = await uploadPortfolioFile(f, 'works')
                            setWorkForm((prev) => ({
                              ...prev,
                              coverImage: url,
                              fileLabel: prev.fileLabel || f.name,
                            }))
                          }, 'Cover image ter-upload ke Storage.')
                        }}
                      />
                    </div>
                  </div>
                  <div className="admin-field full">
                    <label>
                      <input
                        type="checkbox"
                        checked={workForm.featuredOnHome}
                        onChange={(e) =>
                          setWorkForm({
                            ...workForm,
                            featuredOnHome: e.target.checked,
                          })
                        }
                        style={{ width: 'auto', marginRight: 8 }}
                      />
                      Tampilkan di Halaman Main
                    </label>
                  </div>
                  <div className="admin-field full">
                    <label>Gallery Tambahan ({workForm.gallery.length} gambar)</label>
                    {workForm.gallery.length > 0 && (
                      <div className="admin-gallery-grid">
                        {workForm.gallery.map((g, gi) => (
                          <div key={`${g.image}-${gi}`} className="admin-gallery-thumb">
                            <img src={g.image} alt={g.caption} />
                            <button
                              type="button"
                              className="admin-gallery-remove"
                              aria-label="Hapus gambar"
                              onClick={() =>
                                setWorkForm((prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.filter((_, idx) => idx !== gi),
                                }))
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="admin-upload-row">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (!f) return
                          void runAction(async () => {
                            const url = await uploadPortfolioFile(f, 'works')
                            setWorkForm((prev) => ({
                              ...prev,
                              gallery: [
                                ...prev.gallery,
                                { image: url, caption: f.name.replace(/\.[^.]+$/, '') },
                              ],
                            }))
                          }, 'Gambar gallery ditambahkan.')
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="fl-solid-pill" disabled={busy}>
                    {busy ? 'Menyimpan...' : 'Simpan Work'}
                  </button>
                  {workForm.id && (
                    <button
                      type="button"
                      className="admin-danger-btn"
                      disabled={busy}
                      onClick={() =>
                        void runAction(async () => {
                          await deleteWork(workForm.id)
                          setWorkForm(emptyWork())
                        }, 'Work dihapus.')
                      }
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* CERTIFICATES TAB */}
          {tab === 'certificates' && (
            <div className="admin-grid">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong>
                    Daftar Certificates ({data.certificates.items.length})
                  </strong>
                  <button
                    type="button"
                    className="fl-outline-pill"
                    onClick={() => setCertForm(emptyCert())}
                  >
                    + Baru
                  </button>
                </div>
                <div className="admin-list">
                  {data.certificates.items.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`admin-list-item${certForm.id === c.id ? ' active' : ''}`}
                      onClick={() => setCertForm(c)}
                    >
                      <div>
                        <div className="admin-list-title">{c.title}</div>
                        <div className="admin-list-sub">
                          {c.series} · {c.year}
                        </div>
                      </div>
                      <span className="fl-label-micro">Edit</span>
                    </button>
                  ))}
                </div>

                <div className="admin-form-card" style={{ marginTop: 18 }}>
                  <h3>Tambah Series Certificate</h3>
                  <div className="admin-upload-row">
                    <input
                      type="text"
                      placeholder="Contoh: WORKSHOP"
                      value={newCertSeries}
                      onChange={(e) => setNewCertSeries(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--line)',
                      }}
                    />
                    <button
                      type="button"
                      className="fl-outline-pill"
                      disabled={busy}
                      onClick={() =>
                        void runAction(async () => {
                          await addSeriesOption('certificate', newCertSeries)
                          setNewCertSeries('')
                        }, 'Series certificate ditambahkan.')
                      }
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              </div>

              <form
                className="admin-form-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  void runAction(
                    () => saveCertificate(certForm),
                    'Certificate berhasil disimpan.'
                  )
                }}
              >
                <h3>
                  {certForm.id
                    ? `Edit: ${certForm.title}`
                    : 'Tambah Certificate Baru'}
                </h3>
                <div className="admin-fields">
                  <div className="admin-field">
                    <label>Title</label>
                    <input
                      required
                      value={certForm.title}
                      onChange={(e) =>
                        setCertForm({ ...certForm, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Subtitle</label>
                    <input
                      value={certForm.subtitle}
                      onChange={(e) =>
                        setCertForm({ ...certForm, subtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Series</label>
                    <select
                      value={certForm.series}
                      onChange={(e) =>
                        setCertForm({ ...certForm, series: e.target.value })
                      }
                    >
                      {data.certificates.seriesOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Issuer</label>
                    <input
                      value={certForm.issuer}
                      onChange={(e) =>
                        setCertForm({ ...certForm, issuer: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Year (contoh: MAY 2026)</label>
                    <input
                      required
                      value={certForm.year}
                      onChange={(e) =>
                        setCertForm({ ...certForm, year: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Nama File Download</label>
                    <input
                      value={certForm.downloadFileName}
                      onChange={(e) =>
                        setCertForm({
                          ...certForm,
                          downloadFileName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="admin-field full">
                    <label>Preview Image</label>
                    <div className="admin-upload-row">
                      {certForm.previewImage && (
                        <img
                          src={certForm.previewImage}
                          alt="Certificate preview"
                          className="admin-preview-img"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (!f) return
                          void runAction(async () => {
                            const url = await uploadPortfolioFile(
                              f,
                              'certificates'
                            )
                            setCertForm((prev) => ({
                              ...prev,
                              previewImage: url,
                            }))
                          }, 'Preview image ter-upload.')
                        }}
                      />
                    </div>
                  </div>
                  <div className="admin-field full">
                    <label>File PDF</label>
                    <div className="admin-upload-row">
                      {certForm.pdfFile ? (
                        <a
                          href={certForm.pdfFile}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-pdf-badge"
                        >
                          <span>PDF: {certForm.downloadFileName || 'Buka PDF'}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className="admin-pdf-badge">Belum ada PDF</span>
                      )}
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (!f) return
                          void runAction(async () => {
                            const url = await uploadPortfolioFile(
                              f,
                              'certificates'
                            )
                            setCertForm((prev) => ({
                              ...prev,
                              pdfFile: url,
                              downloadFileName: f.name,
                            }))
                          }, 'PDF sertifikat ter-upload.')
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="fl-solid-pill" disabled={busy}>
                    {busy ? 'Menyimpan...' : 'Simpan Certificate'}
                  </button>
                  {certForm.id && (
                    <button
                      type="button"
                      className="admin-danger-btn"
                      disabled={busy}
                      onClick={() =>
                        void runAction(async () => {
                          await deleteCertificate(certForm.id)
                          setCertForm(emptyCert())
                        }, 'Certificate dihapus.')
                      }
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* SERIES TAB */}
          {tab === 'series' && (
            <div className="admin-grid">
              <div className="admin-form-card">
                <h3>Series Works ({data.works.seriesOptions.length})</h3>
                <div className="admin-upload-row" style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Contoh: BRANDING"
                    value={newWorkSeries}
                    onChange={(e) => setNewWorkSeries(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                    }}
                  />
                  <button
                    type="button"
                    className="fl-outline-pill"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        await addSeriesOption('work', newWorkSeries)
                        setNewWorkSeries('')
                      }, 'Series work ditambahkan.')
                    }
                  >
                    Tambah
                  </button>
                </div>

                <div className="admin-list">
                  {data.works.seriesOptions.map((s) => {
                    const usageCount = data.works.items.filter(
                      (w) => w.series.toUpperCase() === s.toUpperCase()
                    ).length
                    return (
                      <div key={s} className="admin-list-item">
                        <div>
                          <div className="admin-list-title">{s}</div>
                          <div className="admin-list-sub">
                            {usageCount > 0
                              ? `Sedang dipakai oleh ${usageCount} work`
                              : 'Tidak dipakai'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="admin-danger-btn"
                          disabled={busy}
                          onClick={() =>
                            void runAction(
                              () => deleteSeriesOption('work', s),
                              `Series "${s}" dihapus.`
                            )
                          }
                        >
                          Hapus
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="admin-form-card">
                <h3>
                  Series Certificates ({data.certificates.seriesOptions.length})
                </h3>
                <div className="admin-upload-row" style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Contoh: WORKSHOP"
                    value={newCertSeries}
                    onChange={(e) => setNewCertSeries(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                    }}
                  />
                  <button
                    type="button"
                    className="fl-outline-pill"
                    disabled={busy}
                    onClick={() =>
                      void runAction(async () => {
                        await addSeriesOption('certificate', newCertSeries)
                        setNewCertSeries('')
                      }, 'Series certificate ditambahkan.')
                    }
                  >
                    Tambah
                  </button>
                </div>

                <div className="admin-list">
                  {data.certificates.seriesOptions.map((s) => {
                    const usageCount = data.certificates.items.filter(
                      (c) => c.series.toUpperCase() === s.toUpperCase()
                    ).length
                    return (
                      <div key={s} className="admin-list-item">
                        <div>
                          <div className="admin-list-title">{s}</div>
                          <div className="admin-list-sub">
                            {usageCount > 0
                              ? `Sedang dipakai oleh ${usageCount} sertifikat`
                              : 'Tidak dipakai'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="admin-danger-btn"
                          disabled={busy}
                          onClick={() =>
                            void runAction(
                              () => deleteSeriesOption('certificate', s),
                              `Series "${s}" dihapus.`
                            )
                          }
                        >
                          Hapus
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ABOUT & TIMELINE TAB */}
          {tab === 'about' && (
            <div className="admin-grid">
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong>Timeline ({data.timeline.items.length})</strong>
                  <button
                    type="button"
                    className="fl-outline-pill"
                    onClick={() => setTimelineForm(emptyTimeline())}
                  >
                    + Baru
                  </button>
                </div>
                <div className="admin-list">
                  {data.timeline.items.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`admin-list-item${timelineForm.id === t.id ? ' active' : ''}`}
                      onClick={() => setTimelineForm(t)}
                    >
                      <div>
                        <div className="admin-list-title">{t.title}</div>
                        <div className="admin-list-sub">
                          {t.type} · {t.year}
                        </div>
                      </div>
                      <span className="fl-label-micro">Edit</span>
                    </button>
                  ))}
                </div>

                <div style={{ marginTop: 24, marginBottom: 12 }}>
                  <strong>Tools ({data.tools.items.length})</strong>
                </div>
                <div className="admin-list">
                  {(toolsOrderOverride ?? data.tools.items).map((tl) => (
                    <div
                      key={tl.id}
                      draggable
                      className={`admin-list-item admin-tool-draggable${
                        draggingToolId === tl.id ? ' is-dragging' : ''
                      }${dragOverToolId === tl.id ? ' is-drag-over' : ''}`}
                      onDragStart={(e) => {
                        setDraggingToolId(tl.id)
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('text/plain', tl.id)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.dataTransfer.dropEffect = 'move'
                        if (dragOverToolId !== tl.id) {
                          setDragOverToolId(tl.id)
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverToolId === tl.id) {
                          setDragOverToolId(null)
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        const sourceId =
                          draggingToolId || e.dataTransfer.getData('text/plain')
                        setDraggingToolId(null)
                        setDragOverToolId(null)
                        if (!sourceId || sourceId === tl.id) return
                        const base = [...(toolsOrderOverride ?? data.tools.items)]
                        const fromIdx = base.findIndex((x) => x.id === sourceId)
                        const toIdx = base.findIndex((x) => x.id === tl.id)
                        if (fromIdx < 0 || toIdx < 0) return
                        const [moved] = base.splice(fromIdx, 1)
                        base.splice(toIdx, 0, moved)
                        setToolsOrderOverride(base)
                        void runAction(async () => {
                          try {
                            await reorderTools(base.map((x) => x.id))
                          } finally {
                            setToolsOrderOverride(null)
                          }
                        }, 'Urutan tools diperbarui.')
                      }}
                      onDragEnd={() => {
                        setDraggingToolId(null)
                        setDragOverToolId(null)
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                        }}
                      >
                        <span
                          className="admin-drag-handle"
                          aria-hidden="true"
                          title="Geser untuk mengubah urutan"
                        >
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 10 10"
                            fill="currentColor"
                          >
                            <circle cx="2.5" cy="2.5" r="1.35" />
                            <circle cx="7.5" cy="2.5" r="1.35" />
                            <circle cx="2.5" cy="7.5" r="1.35" />
                            <circle cx="7.5" cy="7.5" r="1.35" />
                          </svg>
                        </span>
                        <span className="about-tool-icon">
                          <ToolLogo icon={tl.icon} name={tl.name} />
                        </span>
                        <div>
                          <div className="admin-list-title">{tl.name}</div>
                          <div className="admin-list-sub">
                            {tl.category === 'DEVELOPMENT'
                              ? 'Development'
                              : 'Design & Art'}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="fl-outline-pill"
                          onClick={() => setToolForm({ ...tl })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-danger-btn"
                          onClick={() =>
                            void runAction(async () => {
                              await deleteTool(tl.id)
                              if (toolForm.id === tl.id) {
                                setToolForm(emptyTool())
                              }
                            }, 'Tool dihapus.')
                          }
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <form
                  className="admin-form-card"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void runAction(
                      () =>
                        saveTimelineItem(
                          timelineForm,
                          data.timeline.items.length
                        ),
                      'Timeline disimpan.'
                    )
                  }}
                >
                  <h3>
                    {timelineForm.id
                      ? `Edit Timeline: ${timelineForm.title}`
                      : 'Tambah Timeline'}
                  </h3>
                  <div className="admin-fields">
                    <div className="admin-field">
                      <label>Title</label>
                      <input
                        required
                        value={timelineForm.title}
                        onChange={(e) =>
                          setTimelineForm({
                            ...timelineForm,
                            title: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Type</label>
                      <select
                        value={timelineForm.type}
                        onChange={(e) =>
                          setTimelineForm({
                            ...timelineForm,
                            type: e.target.value as 'EDUCATION' | 'WORK',
                          })
                        }
                      >
                        <option value="EDUCATION">EDUCATION</option>
                        <option value="WORK">WORK</option>
                      </select>
                    </div>
                    <div className="admin-field">
                      <label>Year</label>
                      <input
                        required
                        value={timelineForm.year}
                        onChange={(e) =>
                          setTimelineForm({
                            ...timelineForm,
                            year: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="admin-field full">
                      <label>Skill / Description</label>
                      <textarea
                        value={timelineForm.skillDescription}
                        onChange={(e) =>
                          setTimelineForm({
                            ...timelineForm,
                            skillDescription: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="admin-form-actions">
                    <button type="submit" className="fl-solid-pill" disabled={busy}>
                      Simpan Timeline
                    </button>
                    {timelineForm.id && (
                      <button
                        type="button"
                        className="admin-danger-btn"
                        onClick={() =>
                          void runAction(async () => {
                            await deleteTimelineItem(timelineForm.id)
                            setTimelineForm(emptyTimeline())
                          }, 'Timeline dihapus.')
                        }
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </form>

                <form
                  className="admin-form-card"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const existingIdx = data.tools.items.findIndex(
                      (t) => t.id === toolForm.id
                    )
                    const sortOrder =
                      existingIdx >= 0 ? existingIdx : data.tools.items.length
                    void runAction(async () => {
                      await saveTool(toolForm, sortOrder)
                      setToolForm(emptyTool())
                    }, toolForm.id ? 'Tool diperbarui.' : 'Tool ditambahkan.')
                  }}
                >
                  <h3>
                    {toolForm.id
                      ? `Edit Tool: ${toolForm.name}`
                      : 'Tambah Tool'}
                  </h3>
                  <div className="admin-fields">
                    <div className="admin-field">
                      <label>Nama Tool</label>
                      <input
                        required
                        value={toolForm.name}
                        onChange={(e) =>
                          setToolForm({ ...toolForm, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label>Kategori</label>
                      <select
                        value={toolForm.category}
                        onChange={(e) =>
                          setToolForm({
                            ...toolForm,
                            category: e.target.value as ToolCategory,
                          })
                        }
                      >
                        <option value="DESIGN_ART">Design &amp; Art</option>
                        <option value="DEVELOPMENT">Development</option>
                      </select>
                    </div>
                    <div className="admin-field full">
                      <label>Logo Tool (SVG / PNG)</label>
                      <div className="admin-upload-row">
                        {toolForm.icon && toolForm.icon !== 'default' && (
                          <span
                            className="about-tool-icon"
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 8,
                              border: '1px solid var(--line)',
                              background: '#fff',
                              display: 'grid',
                              placeItems: 'center',
                            }}
                          >
                            <ToolLogo icon={toolForm.icon} name={toolForm.name} />
                          </span>
                        )}
                        <input
                          type="file"
                          accept=".svg,.png,image/svg+xml,image/png,image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            e.target.value = ''
                            if (!f) return
                            const existingIdx = data.tools.items.findIndex(
                              (t) => t.id === toolForm.id
                            )
                            const sortOrder =
                              existingIdx >= 0
                                ? existingIdx
                                : data.tools.items.length
                            void runAction(async () => {
                              const url = await uploadPortfolioFile(f, 'tools')
                              const updated = { ...toolForm, icon: url }
                              setToolForm(updated)
                              if (updated.id) {
                                await saveTool(updated, sortOrder)
                              }
                            }, toolForm.id
                              ? 'Logo tool ter-upload & langsung tersimpan.'
                              : 'Logo tool ter-upload. Klik Tambah Tool untuk menyimpan.')
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="admin-form-actions">
                    <button type="submit" className="fl-solid-pill" disabled={busy}>
                      {toolForm.id ? 'Simpan Tool' : 'Tambah Tool'}
                    </button>
                    {toolForm.id && (
                      <button
                        type="button"
                        className="fl-outline-pill"
                        onClick={() => setToolForm(emptyTool())}
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* CONTACT & CV TAB */}
          {tab === 'contact' && (
            <form
              className="admin-form-card"
              style={{ marginTop: 28 }}
              onSubmit={(e) => {
                e.preventDefault()
                void runAction(
                  () => saveSiteSettings(settingsForm),
                  'Profile, Contact & CV disimpan.'
                )
              }}
            >
              <h3>Profile, Contact &amp; CV Settings</h3>
              <div className="admin-fields">
                <div className="admin-field">
                  <label>Brand Badge</label>
                  <input
                    value={settingsForm.profile.brandBadge}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: {
                          ...settingsForm.profile,
                          brandBadge: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Full Name</label>
                  <input
                    value={settingsForm.profile.fullName}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: {
                          ...settingsForm.profile,
                          fullName: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Email</label>
                  <input
                    value={settingsForm.contact.email}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: {
                          ...settingsForm.contact,
                          email: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Phone Display</label>
                  <input
                    value={settingsForm.contact.phoneDisplay}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: {
                          ...settingsForm.contact,
                          phoneDisplay: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field full">
                  <label>WhatsApp URL</label>
                  <input
                    value={settingsForm.contact.whatsappUrl}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: {
                          ...settingsForm.contact,
                          whatsappUrl: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field full">
                  <label>About Bio</label>
                  <textarea
                    value={settingsForm.profile.aboutBio}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: {
                          ...settingsForm.profile,
                          aboutBio: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                {settingsForm.contact.cv.files.map((cvFile, idx) => (
                  <div key={cvFile.label} className="admin-field full">
                    <label>CV {cvFile.label} PDF</label>
                    <div className="admin-upload-row">
                      {cvFile.url ? (
                        <a
                          href={cvFile.url}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-pdf-badge"
                        >
                          <span>{cvFile.fileName || `CV ${cvFile.label}.pdf`}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className="admin-pdf-badge">Belum ada PDF</span>
                      )}
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          if (!f) return
                          void runAction(async () => {
                            const url = await uploadPortfolioFile(f, 'cv')
                            const nextFiles = [...settingsForm.contact.cv.files]
                            nextFiles[idx] = {
                              ...cvFile,
                              url,
                              fileName: f.name,
                            }
                            const updated = {
                              ...settingsForm,
                              contact: {
                                ...settingsForm.contact,
                                cv: {
                                  ...settingsForm.contact.cv,
                                  files: nextFiles,
                                },
                              },
                            }
                            setSettingsForm(updated)
                            await saveSiteSettings(updated)
                          }, `CV ${cvFile.label} ter-upload & tersimpan.`)
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="admin-form-actions">
                <button type="submit" className="fl-solid-pill" disabled={busy}>
                  {busy ? 'Menyimpan...' : 'Simpan Settings'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </main>
  )
}
