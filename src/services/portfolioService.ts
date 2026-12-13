import certificatesJson from '../data/certificates.json'
import contactJson from '../data/contact.json'
import profileJson from '../data/profile.json'
import timelineJson from '../data/timeline.json'
import toolsJson from '../data/tools.json'
import worksJson from '../data/works.json'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  CertificateItem,
  CertificatesDatabase,
  ContactChannel,
  ContactDatabase,
  CvFile,
  GalleryFrame,
  ProfileData,
  TimelineDatabase,
  TimelineItem,
  TimelineType,
  ToolCategory,
  ToolItem,
  ToolsDatabase,
  WorkItem,
  WorksDatabase,
} from '../types/portfolio'

export interface PortfolioSnapshot {
  source: 'supabase' | 'local'
  errorMessage?: string
  profile: ProfileData
  works: WorksDatabase
  certificates: CertificatesDatabase
  timeline: TimelineDatabase
  tools: ToolsDatabase
  contact: ContactDatabase
  aboutImageUrl: string
}

export function getLocalPortfolioSnapshot(): PortfolioSnapshot {
  return {
    source: 'local',
    profile: profileJson as ProfileData,
    works: worksJson as WorksDatabase,
    certificates: certificatesJson as CertificatesDatabase,
    timeline: timelineJson as TimelineDatabase,
    tools: toolsJson as ToolsDatabase,
    contact: contactJson as ContactDatabase,
    aboutImageUrl: '',
  }
}

export async function fetchPortfolioData(): Promise<PortfolioSnapshot> {
  const fallback = getLocalPortfolioSnapshot()
  if (!isSupabaseConfigured || !supabase) {
    return fallback
  }

  try {
    const [
      settingsRes,
      seriesRes,
      worksRes,
      galleryRes,
      certsRes,
      timelineRes,
      toolsRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('series_options')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('works')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('work_gallery')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('timeline')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('tools')
        .select('*')
        .order('sort_order', { ascending: true }),
    ])

    if (
      settingsRes.error &&
      worksRes.error &&
      certsRes.error &&
      timelineRes.error
    ) {
      return {
        ...fallback,
        errorMessage:
          worksRes.error.message ||
          settingsRes.error.message ||
          'Gagal membaca tabel Supabase.',
      }
    }

    const s = settingsRes.data
    const seriesRows = seriesRes.data ?? []
    const workSeries = seriesRows
      .filter((r) => r.scope === 'work')
      .map((r) => String(r.name))
    const certSeries = seriesRows
      .filter((r) => r.scope === 'certificate')
      .map((r) => String(r.name))

    const galleryByWork = new Map<string, GalleryFrame[]>()
    for (const g of galleryRes.data ?? []) {
      const list = galleryByWork.get(g.work_id) ?? []
      list.push({ image: g.image, caption: g.caption ?? '' })
      galleryByWork.set(g.work_id, list)
    }

    const workItems: WorkItem[] = (worksRes.data ?? []).map((w) => ({
      id: w.id,
      slug: w.slug,
      no: w.no ?? '01',
      title: w.title,
      subtitle: w.subtitle ?? '',
      fileLabel: w.file_label ?? '',
      series: w.series,
      role: w.role ?? '',
      year: w.year,
      type: w.type ?? '',
      team: w.team ?? '',
      status: w.status ?? '',
      tools: Array.isArray(w.tools) ? w.tools : [],
      shortDescription: w.short_description ?? '',
      description: w.description ?? '',
      background: w.background ?? '',
      result: w.result ?? '',
      demoUrl: w.demo_url ?? '',
      featuredOnHome: Boolean(w.featured_on_home),
      coverImage: w.cover_image ?? '',
      coverCaption: w.cover_caption ?? '',
      gallery: galleryByWork.get(w.id) ?? [],
    }))

    const certItems: CertificateItem[] = (certsRes.data ?? []).map((c) => ({
      id: c.id,
      no: c.no ?? '01',
      title: c.title,
      subtitle: c.subtitle ?? '',
      series: c.series,
      issuer: c.issuer ?? '',
      year: c.year,
      previewImage: c.preview_image ?? '',
      pdfFile: c.pdf_file ?? '',
      downloadFileName: c.download_file_name ?? 'certificate.pdf',
    }))

    const timelineItems: TimelineItem[] = (timelineRes.data ?? []).map((t) => ({
      id: t.id,
      title: t.title,
      type: (t.type === 'WORK' ? 'WORK' : 'EDUCATION') as TimelineType,
      skillDescription: t.skill_description ?? '',
      year: t.year,
    }))

    const toolItems: ToolItem[] = (toolsRes.data ?? []).map((tl) => ({
      id: tl.id,
      name: tl.name,
      icon: tl.icon ?? 'default',
      category: (tl.category === 'DEVELOPMENT'
        ? 'DEVELOPMENT'
        : 'DESIGN_ART') as ToolCategory,
    }))

    const profile: ProfileData = s
      ? {
          brandBadge: s.brand_badge || fallback.profile.brandBadge,
          displayName: s.display_name || fallback.profile.displayName,
          fullName: s.full_name || fallback.profile.fullName,
          role: s.role || fallback.profile.role,
          tagline: s.tagline || fallback.profile.tagline,
          aboutBio: s.about_bio || fallback.profile.aboutBio,
          location: s.location || fallback.profile.location,
          aboutImageCaption:
            s.about_image_caption || fallback.profile.aboutImageCaption,
        }
      : fallback.profile

    const contact: ContactDatabase = s
      ? {
          intro: s.contact_intro || fallback.contact.intro,
          location: s.location || fallback.contact.location,
          email: s.email || fallback.contact.email,
          phoneDisplay: s.phone_display || fallback.contact.phoneDisplay,
          whatsappUrl: s.whatsapp_url || fallback.contact.whatsappUrl,
          channels: Array.isArray(s.channels)
            ? (s.channels as ContactChannel[])
            : fallback.contact.channels,
          cv: {
            title: s.cv_title || fallback.contact.cv.title,
            description: s.cv_description || fallback.contact.cv.description,
            backdropImage:
              s.cv_backdrop_image || fallback.contact.cv.backdropImage,
            files: Array.isArray(s.cv_files)
              ? (s.cv_files as CvFile[])
              : fallback.contact.cv.files,
          },
        }
      : fallback.contact

    return {
      source: 'supabase',
      profile,
      works: {
        intro: s?.works_intro || fallback.works.intro,
        seriesOptions:
          !seriesRes.error && workSeries.length > 0
            ? workSeries
            : fallback.works.seriesOptions,
        items: !worksRes.error ? workItems : fallback.works.items,
      },
      certificates: {
        intro: s?.certificates_intro || fallback.certificates.intro,
        seriesOptions:
          !seriesRes.error && certSeries.length > 0
            ? certSeries
            : fallback.certificates.seriesOptions,
        items: !certsRes.error ? certItems : fallback.certificates.items,
      },
      timeline: {
        heading: s?.timeline_heading || fallback.timeline.heading,
        items: !timelineRes.error ? timelineItems : fallback.timeline.items,
      },
      tools: {
        heading: s?.tools_heading || fallback.tools.heading,
        items: !toolsRes.error ? toolItems : fallback.tools.items,
      },
      contact,
      aboutImageUrl: s?.about_image_url || '',
    }
  } catch (err) {
    return {
      ...fallback,
      errorMessage:
        err instanceof Error ? err.message : 'Koneksi Supabase gagal.',
    }
  }
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isValidUuid(id?: string): id is string {
  return Boolean(id && UUID_REGEX.test(id))
}

export async function uploadPortfolioFile(
  file: File,
  folder: 'works' | 'certificates' | 'cv' | 'profile' | 'tools'
): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase()
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-|-$/g, '')
  const path = `${folder}/${Date.now()}-${safeBase || 'file'}.${ext}`

  const contentType =
    ext === 'svg'
      ? 'image/svg+xml'
      : ext === 'png'
        ? 'image/png'
        : file.type || undefined

  const { error } = await supabase.storage
    .from('portfolio-assets')
    .upload(path, file, { upsert: true, contentType })

  if (error) throw error

  const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(path)
  return data.publicUrl
}

export async function saveWork(
  work: Omit<WorkItem, 'id'> & { id?: string }
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const payload = {
    slug: work.slug,
    no: work.no,
    title: work.title,
    subtitle: work.subtitle,
    file_label: work.fileLabel,
    series: work.series,
    role: work.role,
    year: work.year,
    type: work.type,
    team: work.team,
    status: work.status,
    tools: work.tools,
    short_description: work.shortDescription,
    description: work.description,
    background: work.background,
    result: work.result,
    demo_url: work.demoUrl,
    featured_on_home: work.featuredOnHome,
    cover_image: work.coverImage,
    cover_caption: work.coverCaption,
  }

  let workId = work.id
  const isUuid =
    workId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      workId
    )

  if (isUuid) {
    const { error } = await supabase
      .from('works')
      .update(payload)
      .eq('id', workId)
    if (error) throw error
  } else {
    const { data, error } = await supabase
      .from('works')
      .insert(payload)
      .select('id')
      .single()
    if (error) throw error
    workId = data.id
  }

  if (workId) {
    await supabase.from('work_gallery').delete().eq('work_id', workId)
    if (work.gallery.length > 0) {
      const { error: galErr } = await supabase.from('work_gallery').insert(
        work.gallery.map((g, idx) => ({
          work_id: workId,
          image: g.image,
          caption: g.caption,
          sort_order: idx,
        }))
      )
      if (galErr) throw galErr
    }
  }
}

export async function deleteWork(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  if (!isValidUuid(id)) {
    throw new Error(
      'Item ini masih berasal dari data JSON lokal (belum tersimpan di Supabase). Simpan terlebih dahulu atau jalankan seed.sql.'
    )
  }
  const { error } = await supabase.from('works').delete().eq('id', id)
  if (error) throw error
}

export async function saveCertificate(
  cert: Omit<CertificateItem, 'id'> & { id?: string }
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const payload = {
    no: cert.no,
    title: cert.title,
    subtitle: cert.subtitle,
    series: cert.series,
    issuer: cert.issuer,
    year: cert.year,
    preview_image: cert.previewImage,
    pdf_file: cert.pdfFile,
    download_file_name: cert.downloadFileName,
  }
  const isUuid =
    cert.id &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      cert.id
    )

  if (isUuid) {
    const { error } = await supabase
      .from('certificates')
      .update(payload)
      .eq('id', cert.id)
    if (error) throw error
  } else {
    const { error } = await supabase.from('certificates').insert(payload)
    if (error) throw error
  }
}

export async function deleteCertificate(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  if (!isValidUuid(id)) {
    throw new Error(
      'Sertifikat ini masih berasal dari data JSON lokal (belum tersimpan di Supabase).'
    )
  }
  const { error } = await supabase.from('certificates').delete().eq('id', id)
  if (error) throw error
}

export async function saveTimelineItem(
  item: Omit<TimelineItem, 'id'> & { id?: string },
  sortOrder = 0
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const payload = {
    title: item.title,
    type: item.type,
    skill_description: item.skillDescription,
    year: item.year,
    sort_order: sortOrder,
  }
  const isUuid =
    item.id &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      item.id
    )

  if (isUuid) {
    const { error } = await supabase
      .from('timeline')
      .update(payload)
      .eq('id', item.id)
    if (error) throw error
  } else {
    const { error } = await supabase.from('timeline').insert(payload)
    if (error) throw error
  }
}

export async function deleteTimelineItem(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  if (!isValidUuid(id)) {
    throw new Error(
      'Item timeline ini masih berasal dari data JSON lokal (belum tersimpan di Supabase).'
    )
  }
  const { error } = await supabase.from('timeline').delete().eq('id', id)
  if (error) throw error
}

export async function saveTool(
  tool: Omit<ToolItem, 'id'> & { id?: string },
  sortOrder = 0
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const payload = {
    name: tool.name,
    icon: tool.icon,
    category: tool.category,
    sort_order: sortOrder,
  }
  const isUuid =
    tool.id &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      tool.id
    )
  if (isUuid) {
    const { error } = await supabase
      .from('tools')
      .update(payload)
      .eq('id', tool.id)
    if (error) {
      if (error.message?.toLowerCase().includes('category')) {
        throw new Error(
          "Kolom 'category' belum ada di tabel tools Supabase. Jalankan SQL ALTER TABLE di Supabase SQL Editor."
        )
      }
      throw error
    }
  } else {
    const { error } = await supabase.from('tools').insert(payload)
    if (error) {
      if (error.message?.toLowerCase().includes('category')) {
        throw new Error(
          "Kolom 'category' belum ada di tabel tools Supabase. Jalankan SQL ALTER TABLE di Supabase SQL Editor."
        )
      }
      throw error
    }
  }
}

export async function deleteTool(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  if (!isValidUuid(id)) {
    throw new Error(
      'Tool ini masih berasal dari data JSON lokal (belum tersimpan di Supabase).'
    )
  }
  const { error } = await supabase.from('tools').delete().eq('id', id)
  if (error) throw error
}

export async function reorderTools(orderedIds: string[]): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const client = supabase
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  const updates = orderedIds
    .map((id, index) => ({ id, index }))
    .filter(({ id }) => uuidRegex.test(id))
  const results = await Promise.all(
    updates.map(({ id, index }) =>
      client.from('tools').update({ sort_order: index }).eq('id', id)
    )
  )
  const failed = results.find((r) => r.error)
  if (failed?.error) throw failed.error
}

export async function saveSiteSettings(
  snapshot: PortfolioSnapshot
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const { error } = await supabase.from('site_settings').upsert({
    id: 1,
    brand_badge: snapshot.profile.brandBadge,
    display_name: snapshot.profile.displayName,
    full_name: snapshot.profile.fullName,
    role: snapshot.profile.role,
    tagline: snapshot.profile.tagline,
    about_bio: snapshot.profile.aboutBio,
    location: snapshot.profile.location,
    about_image_caption: snapshot.profile.aboutImageCaption,
    about_image_url: snapshot.aboutImageUrl,
    works_intro: snapshot.works.intro,
    certificates_intro: snapshot.certificates.intro,
    timeline_heading: snapshot.timeline.heading,
    tools_heading: snapshot.tools.heading,
    contact_intro: snapshot.contact.intro,
    email: snapshot.contact.email,
    phone_display: snapshot.contact.phoneDisplay,
    whatsapp_url: snapshot.contact.whatsappUrl,
    channels: snapshot.contact.channels,
    cv_title: snapshot.contact.cv.title,
    cv_description: snapshot.contact.cv.description,
    cv_backdrop_image: snapshot.contact.cv.backdropImage,
    cv_files: snapshot.contact.cv.files,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function addSeriesOption(
  scope: 'work' | 'certificate',
  name: string
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const trimmed = name.trim().toUpperCase()
  if (!trimmed) return
  const { error } = await supabase
    .from('series_options')
    .upsert({ scope, name: trimmed, sort_order: 99 }, { onConflict: 'scope,name' })
  if (error) throw error
}

export async function deleteSeriesOption(
  scope: 'work' | 'certificate',
  name: string
): Promise<void> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
  const targetTable = scope === 'work' ? 'works' : 'certificates'
  const { count, error: countErr } = await supabase
    .from(targetTable)
    .select('id', { count: 'exact', head: true })
    .eq('series', name)
  if (countErr) throw countErr

  if ((count ?? 0) > 0) {
    throw new Error(
      `Series "${name}" sedang dipakai oleh ${count} ${
        scope === 'work' ? 'work' : 'sertifikat'
      }. Ubah atau hapus item tersebut terlebih dahulu.`
    )
  }

  const { error } = await supabase
    .from('series_options')
    .delete()
    .eq('scope', scope)
    .eq('name', name)
  if (error) throw error
}
