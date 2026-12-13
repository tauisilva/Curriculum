import { describe, expect, it } from 'vitest'
import { initialResume } from '../data/initialResume'
import { DEFAULT_SECTION_ORDER } from '../data/sectionTitles'
import { normalizeHexColor, normalizeResume, parseResumeWithWarnings } from './resume'

describe('normalizeHexColor', () => {
  it('expands 3-digit hex colors to 6-digit lowercase', () => {
    expect(normalizeHexColor('#AbC')).toBe('#aabbcc')
  })

  it('falls back on invalid color strings', () => {
    expect(normalizeHexColor('azul', '#0284c7')).toBe('#0284c7')
    expect(normalizeHexColor('#12345', '#0284c7')).toBe('#0284c7')
    expect(normalizeHexColor(123, '#0284c7')).toBe('#0284c7')
  })
})

describe('parseResumeWithWarnings & normalizeResume', () => {
  it('returns null for non-object roots or missing personalInfo', () => {
    expect(normalizeResume(null)).toBeNull()
    expect(normalizeResume([])).toBeNull()
    expect(normalizeResume('texto')).toBeNull()
    expect(normalizeResume(42)).toBeNull()
    expect(normalizeResume({})).toBeNull()
    expect(normalizeResume({ personalInfo: [] })).toBeNull()
  })

  it('accepts valid resume data with zero warnings', () => {
    const result = parseResumeWithWarnings(initialResume)
    expect(result.data).not.toBeNull()
    expect(result.data?.schemaVersion).toBe(1)
    expect(result.warnings).toEqual([])
  })

  it('reverts invalid enums and emits warnings', () => {
    const result = parseResumeWithWarnings({
      ...initialResume,
      language: 'fr',
      theme: {
        ...initialResume.theme,
        layoutTemplate: 'clasic',
        density: 'medio',
        photoSize: 'gigante',
      },
    })

    expect(result.data?.language).toBe('pt')
    expect(result.data?.theme.layoutTemplate).toBe(initialResume.theme.layoutTemplate)
    expect(result.data?.theme.density).toBe(initialResume.theme.density)
    expect(result.data?.theme.photoSize).toBe(initialResume.theme.photoSize)
    expect(result.warnings.length).toBeGreaterThanOrEqual(4)
  })

  it('normalizes 3-digit hex without warning and warns on invalid hex', () => {
    const shortRes = parseResumeWithWarnings({
      ...initialResume,
      theme: { ...initialResume.theme, primaryColor: '#F0a' },
    })
    expect(shortRes.data?.theme.primaryColor).toBe('#ff00aa')
    expect(shortRes.warnings).toEqual([])

    const badRes = parseResumeWithWarnings({
      ...initialResume,
      theme: { ...initialResume.theme, primaryColor: 'not-a-color' },
    })
    expect(badRes.data?.theme.primaryColor).toBe(initialResume.theme.primaryColor)
    expect(badRes.warnings.some((w) => w.includes('primaryColor'))).toBe(true)
  })

  it('migrates legacy string[] bullets to { id, text }[]', () => {
    const res = normalizeResume({
      personalInfo: { fullName: 'Ana' },
      experiences: [
        {
          id: 'exp-1',
          role: 'Dev',
          company: 'ACME',
          period: '2024',
          bullets: ['Primeiro item', 'Segundo item'],
        },
      ],
    })

    expect(res?.experiences[0]?.bullets).toHaveLength(2)
    expect(res?.experiences[0]?.bullets[0]).toMatchObject({ text: 'Primeiro item' })
    expect(res?.experiences[0]?.bullets[0]?.id).toBeTruthy()
    expect(res?.experiences[0]?.bullets[1]).toMatchObject({ text: 'Segundo item' })
  })

  it('discards photos that do not start with data:image/ and warns', () => {
    const res = parseResumeWithWarnings({
      personalInfo: {
        fullName: 'Ana',
        photo: 'https://evil.example/avatar.png',
      },
    })

    expect(res.data?.personalInfo.photo).toBe('')
    expect(res.warnings.some((w) => w.includes('Foto ignorada'))).toBe(true)
  })

  it('deduplicates and fills missing entries in sectionOrder with warnings', () => {
    const res = parseResumeWithWarnings({
      ...initialResume,
      sectionOrder: ['skills', 'skills', 'invalidKey', 'summary'],
    })

    expect(res.data?.sectionOrder).toEqual(['skills', 'summary', 'experience', 'education', 'custom'])
    expect(res.data?.sectionOrder).toHaveLength(DEFAULT_SECTION_ORDER.length)
    expect(res.warnings.some((w) => w.includes('duplicada'))).toBe(true)
    expect(res.warnings.some((w) => w.includes('desconhecida'))).toBe(true)
    expect(res.warnings.some((w) => w.includes('ausentes'))).toBe(true)
  })

  it('warns on unknown keys and different schemaVersion while preserving schemaVersion 1', () => {
    const res = parseResumeWithWarnings({
      ...initialResume,
      schemaVersion: 99,
      campoExtra: true,
      personalInfo: { ...initialResume.personalInfo, apelido: 'Teste' },
    })

    expect(res.data?.schemaVersion).toBe(1)
    expect(res.warnings.some((w) => w.includes('schemaVersion') || w.includes('Versão'))).toBe(true)
    expect(res.warnings.some((w) => w.includes('campoExtra'))).toBe(true)
    expect(res.warnings.some((w) => w.includes('personalInfo.apelido'))).toBe(true)
  })
})
