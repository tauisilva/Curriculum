import type {
  OrderableSectionKey,
  ResumeData,
  ResumeLanguage,
  SectionKey,
} from '../types/resume'

type TitleKey = SectionKey | 'contact'
export type TitleVariant = 'full' | 'short'

/** Títulos padrão por idioma. `short` é usado nos layouts mais compactos. */
export const DEFAULT_SECTION_TITLES: Record<
  ResumeLanguage,
  Record<TitleKey, Record<TitleVariant, string>>
> = {
  pt: {
    summary: { full: 'Resumo Profissional', short: 'Sobre' },
    skills: { full: 'Habilidades Técnicas', short: 'Habilidades' },
    experience: { full: 'Experiência Profissional', short: 'Experiência' },
    education: { full: 'Formação Acadêmica', short: 'Formação' },
    contact: { full: 'Contato', short: 'Contato' },
  },
  en: {
    summary: { full: 'Professional Summary', short: 'About' },
    skills: { full: 'Technical Skills', short: 'Skills' },
    experience: { full: 'Professional Experience', short: 'Experience' },
    education: { full: 'Education', short: 'Education' },
    contact: { full: 'Contact', short: 'Contact' },
  },
}

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Resumo',
  skills: 'Habilidades',
  experience: 'Experiência',
  education: 'Formação',
}

export const SECTION_KEYS: SectionKey[] = ['summary', 'skills', 'experience', 'education']

export const DEFAULT_SECTION_ORDER: readonly OrderableSectionKey[] = [
  'summary',
  'skills',
  'experience',
  'education',
  'custom',
]

/** Retorna a ordem das seções do currículo com fallback seguro para a ordem padrão. */
export function getSectionOrder(
  data: Pick<ResumeData, 'sectionOrder'>
): readonly OrderableSectionKey[] {
  return data.sectionOrder?.length === DEFAULT_SECTION_ORDER.length
    ? data.sectionOrder
    : DEFAULT_SECTION_ORDER
}

/** Retorna o título exibido de uma seção (personalizado ou padrão do idioma). */
export function getSectionTitle(
  data: Pick<ResumeData, 'language' | 'sections'>,
  key: TitleKey,
  variant: TitleVariant = 'full'
): string {
  const custom = key === 'contact' ? '' : data.sections[key]?.title.trim()
  return custom || DEFAULT_SECTION_TITLES[data.language][key][variant]
}
