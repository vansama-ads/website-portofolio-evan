export interface ProfileData {
  brandBadge: string
  displayName: string
  fullName: string
  role: string
  tagline: string
  aboutBio: string
  location: string
  aboutImageCaption: string
}

export interface GalleryFrame {
  image: string
  caption: string
}

export interface WorkItem {
  id: string
  slug: string
  no: string
  title: string
  subtitle: string
  fileLabel: string
  series: string
  role: string
  year: string
  type: string
  team: string
  status: string
  tools: string[]
  shortDescription: string
  description: string
  background: string
  result: string
  demoUrl: string
  featuredOnHome: boolean
  coverImage: string
  coverCaption: string
  gallery: GalleryFrame[]
}

export interface WorksDatabase {
  intro: string
  seriesOptions: string[]
  items: WorkItem[]
}

export interface CertificateItem {
  id: string
  no: string
  title: string
  subtitle: string
  series: string
  issuer: string
  year: string
  previewImage: string
  pdfFile: string
  downloadFileName: string
}

export interface CertificatesDatabase {
  intro: string
  seriesOptions: string[]
  items: CertificateItem[]
}

export type TimelineType = 'EDUCATION' | 'WORK'

export interface TimelineItem {
  id: string
  title: string
  type: TimelineType
  skillDescription: string
  year: string
}

export interface TimelineDatabase {
  heading: string
  items: TimelineItem[]
}

export type ToolCategory = 'DESIGN_ART' | 'DEVELOPMENT'

export interface ToolItem {
  id: string
  name: string
  icon: string
  category: ToolCategory
}

export interface ToolsDatabase {
  heading: string
  items: ToolItem[]
}

export interface ContactChannel {
  label: string
  url: string
}

export interface CvFile {
  label: string
  url: string
  fileName: string
}

export interface ContactDatabase {
  intro: string
  location: string
  email: string
  phoneDisplay: string
  whatsappUrl: string
  channels: ContactChannel[]
  cv: {
    title: string
    description: string
    backdropImage: string
    files: CvFile[]
  }
}
