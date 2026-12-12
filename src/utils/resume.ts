import type {
  BulletItem,
  CustomSectionItem,
  EducationItem,
  ExperienceItem,
  PersonalInfo,
  ResumeData,
  SectionKey,
  SectionSettings,
  SkillCategory,
  ThemeSettings,
} from '../types/resume'
import { initialResume } from '../data/initialResume'

/** Gera um id único para itens de listas. */
export function createId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback para contextos não seguros (http) onde randomUUID não existe
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Move um item da lista para cima (-1) ou para baixo (+1). */
export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (index < 0 || target < 0 || target >= list.length) return list
  const copy = [...list]
  const [item] = copy.splice(index, 1)
  copy.splice(target, 0, item)
  return copy
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)

const asString = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)

const asId = (v: unknown): string => (typeof v === 'string' && v ? v : createId())

/** Aceita bullets no formato antigo (string[]) e no novo ({ id, text }[]). */
function normalizeBullets(raw: unknown): BulletItem[] {
  if (!Array.isArray(raw)) return []
  return raw.map((b) =>
    isObject(b) ? { id: asId(b.id), text: asString(b.text) } : { id: createId(), text: asString(b) }
  )
}

function normalizeList<T>(raw: unknown, mapItem: (item: Record<string, unknown>) => T): T[] {
  return Array.isArray(raw) ? raw.filter(isObject).map(mapItem) : []
}

/**
 * Mescla dados salvos (localStorage / JSON importado) com os valores padrão,
 * migrando formatos antigos e garantindo que campos novos sempre existam.
 */
export function normalizeResume(raw: unknown): ResumeData | null {
  if (!isObject(raw) || !isObject(raw.personalInfo)) return null

  const rawSections = isObject(raw.sections) ? raw.sections : {}
  const sections = Object.fromEntries(
    (Object.keys(initialResume.sections) as SectionKey[]).map((key) => {
      const s = isObject(rawSections[key]) ? rawSections[key] : {}
      const settings: SectionSettings = { title: asString(s.title), hidden: s.hidden === true }
      return [key, settings]
    })
  ) as Record<SectionKey, SectionSettings>

  return {
    personalInfo: { ...initialResume.personalInfo, ...(raw.personalInfo as Partial<PersonalInfo>) },
    summary: asString(raw.summary),
    skillCategories: normalizeList<SkillCategory>(raw.skillCategories, (c) => ({
      id: asId(c.id),
      name: asString(c.name),
      skills: asString(c.skills),
    })),
    experiences: normalizeList<ExperienceItem>(raw.experiences, (e) => ({
      id: asId(e.id),
      role: asString(e.role),
      company: asString(e.company),
      period: asString(e.period),
      bullets: normalizeBullets(e.bullets),
    })),
    education: normalizeList<EducationItem>(raw.education, (e) => ({
      id: asId(e.id),
      degree: asString(e.degree),
      institution: asString(e.institution),
      period: asString(e.period),
    })),
    customSections: normalizeList<CustomSectionItem>(raw.customSections, (s) => ({
      id: asId(s.id),
      title: asString(s.title),
      content: asString(s.content),
      hidden: s.hidden === true,
      asList: s.asList === true,
    })),
    language: raw.language === 'en' ? 'en' : 'pt',
    sections,
    theme: { ...initialResume.theme, ...(isObject(raw.theme) ? (raw.theme as Partial<ThemeSettings>) : undefined) },
  }
}

export const MAX_PHOTO_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

/**
 * Lê uma imagem, recorta no centro em formato quadrado e redimensiona
 * para `size` px, retornando um data URL JPEG leve (ideal p/ localStorage e PDF).
 */
export function processPhotoFile(file: File, size = 480, quality = 0.88): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem (JPG, PNG, WebP...).'))
      return
    }
    if (file.size > MAX_PHOTO_FILE_SIZE) {
      reject(new Error('A imagem é muito grande. Use um arquivo de até 10 MB.'))
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const side = Math.min(img.naturalWidth, img.naturalHeight)
        const sx = (img.naturalWidth - side) / 2
        const sy = (img.naturalHeight - side) / 2
        const target = Math.min(size, side)

        const canvas = document.createElement('canvas')
        canvas.width = target
        canvas.height = target
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas indisponível')

        // Fundo branco para PNGs transparentes (JPEG não tem alfa)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, target, target)
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target)

        resolve(canvas.toDataURL('image/jpeg', quality))
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Falha ao processar a imagem.'))
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Não foi possível ler esta imagem.'))
    }
    img.src = url
  })
}
