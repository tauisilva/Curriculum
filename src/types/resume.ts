export interface PersonalInfo {
  fullName: string
  roleTitle?: string
  location: string
  phone: string
  email: string
  linkedinUrl: string
  linkedinLabel: string
  githubUrl: string
  githubLabel: string
  portfolioUrl?: string
  portfolioLabel?: string
  /** Foto de perfil como data URL (JPEG redimensionado no navegador) */
  photo?: string
}

export interface SkillCategory {
  id: string
  name: string
  skills: string
}

export interface BulletItem {
  id: string
  text: string
}

export interface ExperienceItem {
  id: string
  role: string
  company: string
  period: string
  bullets: BulletItem[]
}

export interface EducationItem {
  id: string
  degree: string
  institution: string
  period: string
}

export interface CustomSectionItem {
  id: string
  title: string
  content: string
  hidden?: boolean
  asList?: boolean
}

/** Seções fixas do currículo (as seções extras têm configuração própria). */
export type SectionKey = 'summary' | 'skills' | 'experience' | 'education'

/** Seções de conteúdo do currículo que podem ser reordenadas (exceto Contato & Foto). */
export type OrderableSectionKey = SectionKey | 'custom'

export interface SectionSettings {
  /** Título personalizado. Vazio = usa o título padrão do idioma. */
  title: string
  hidden: boolean
}

export type ResumeLanguage = 'pt' | 'en'

export type LayoutTemplate =
  | 'classic'
  | 'sidebar'
  | 'minimal'
  | 'banner'
  | 'editorial'
  | 'timeline'
export type HeaderAlignment = 'center' | 'left' | 'split'
export type SectionTitleStyle = 'line' | 'accent-bar' | 'badge' | 'minimal'
export type SkillsDisplayStyle = 'list' | 'tags' | 'cards' | 'bullets'
export type EducationDisplayStyle = 'standard' | 'badge' | 'bordered'
export type FontFamilyChoice = 'sans' | 'roboto' | 'outfit' | 'serif' | 'mono'
export type FontSizeChoice = 'compact' | 'base' | 'large'
export type DensityChoice = 'compact' | 'normal' | 'spacious'
export type PhotoShape = 'circle' | 'rounded' | 'square'
export type PhotoSize = 'xs' | 'small' | 'medium' | 'large'
export type ScaleChoice = 'small' | 'normal' | 'large'

export interface ThemeSettings {
  primaryColor: string
  layoutTemplate: LayoutTemplate
  headerAlignment: HeaderAlignment
  showContactIcons: boolean
  sectionTitleStyle: SectionTitleStyle
  skillsDisplayStyle: SkillsDisplayStyle
  educationDisplayStyle: EducationDisplayStyle
  fontFamily: FontFamilyChoice
  fontSize: FontSizeChoice
  density: DensityChoice
  showDividers: boolean
  showPhoto: boolean
  photoShape: PhotoShape
  photoSize: PhotoSize
  headerNameSize?: ScaleChoice
  contactFontSize?: ScaleChoice
}

export const CURRENT_SCHEMA_VERSION = 1 as const

export interface ResumeData {
  schemaVersion: number
  personalInfo: PersonalInfo
  summary: string
  skillCategories: SkillCategory[]
  experiences: ExperienceItem[]
  education: EducationItem[]
  customSections: CustomSectionItem[]
  language: ResumeLanguage
  sections: Record<SectionKey, SectionSettings>
  sectionOrder: OrderableSectionKey[]
  theme: ThemeSettings
}

export interface ResumeProfile {
  id: string
  name: string
  updatedAt: number
  data: ResumeData
}

export interface ProfilesStore {
  activeId: string
  profiles: ResumeProfile[]
}
