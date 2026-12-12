import React from 'react'
import { Eye, EyeOff, Languages, Layers } from 'lucide-react'
import type { ResumeLanguage, SectionKey } from '../../types/resume'
import {
  DEFAULT_SECTION_TITLES,
  SECTION_KEYS,
  SECTION_LABELS,
} from '../../data/sectionTitles'
import { OptionGroup, SectionHeading, TextField } from './ui'
import { cardClass, type TabProps } from './shared'

const VisibilityButton: React.FC<{ hidden: boolean; label: string; onToggle: () => void }> = ({
  hidden,
  label,
  onToggle,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={hidden}
    aria-label={hidden ? `Mostrar seção ${label}` : `Ocultar seção ${label}`}
    className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-colors shrink-0 ${
      hidden
        ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20'
        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-700'
    }`}
  >
    {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
    {hidden ? 'Oculta' : 'Visível'}
  </button>
)

export const SectionsTab: React.FC<TabProps> = ({ data, onChange }) => {
  const updateSection = (key: SectionKey, patch: Partial<{ title: string; hidden: boolean }>) =>
    onChange({
      ...data,
      sections: { ...data.sections, [key]: { ...data.sections[key], ...patch } },
    })

  const setCustomHidden = (id: string, hidden: boolean) =>
    onChange({
      ...data,
      customSections: data.customSections.map((s) => (s.id === id ? { ...s, hidden } : s)),
    })

  const resetTitles = () =>
    onChange({
      ...data,
      sections: Object.fromEntries(
        SECTION_KEYS.map((k) => [k, { ...data.sections[k], title: '' }])
      ) as typeof data.sections,
    })

  const hasCustomTitles = SECTION_KEYS.some((k) => data.sections[k].title.trim())
  const defaults = DEFAULT_SECTION_TITLES[data.language]

  return (
    <div className="space-y-5">
      <SectionHeading icon={<Layers className="w-4 h-4" />} title="Seções & Idioma" />

      <div className="space-y-2">
        <OptionGroup<ResumeLanguage>
          legend="Idioma dos títulos padrão"
          value={data.language}
          onChange={(language) => onChange({ ...data, language })}
          gridClassName="grid grid-cols-2 gap-2"
          options={[
            { value: 'pt', label: '🇧🇷 Português' },
            { value: 'en', label: '🇺🇸 English' },
          ]}
        />
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
          <Languages className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          Muda os títulos padrão das seções (ex.: "Experiência Profissional" → "Professional
          Experience"). O conteúdo que você escreveu não é traduzido.
        </p>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Seções principais</span>
          {hasCustomTitles && (
            <button
              type="button"
              onClick={resetTitles}
              className="text-[11px] text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 underline"
            >
              Restaurar títulos padrão
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Deixe o título vazio para usar o padrão do idioma selecionado.
        </p>

        {SECTION_KEYS.map((key) => {
          const section = data.sections[key]
          return (
            <div
              key={key}
              className={`${cardClass} p-3 flex items-end gap-2 transition-opacity ${
                section.hidden ? 'opacity-60' : ''
              }`}
            >
              <TextField
                size="sm"
                className="flex-1"
                label={`Título — ${SECTION_LABELS[key]}`}
                value={section.title}
                onChange={(title) => updateSection(key, { title })}
                placeholder={defaults[key].full}
              />
              <VisibilityButton
                hidden={section.hidden}
                label={SECTION_LABELS[key]}
                onToggle={() => updateSection(key, { hidden: !section.hidden })}
              />
            </div>
          )
        })}
      </div>

      {data.customSections.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Seções extras</span>
          {data.customSections.map((sec) => (
            <div
              key={sec.id}
              className={`${cardClass} p-3 flex items-center justify-between gap-2 ${
                sec.hidden ? 'opacity-60' : ''
              }`}
            >
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {sec.title || 'Sem título'}
              </span>
              <VisibilityButton
                hidden={!!sec.hidden}
                label={sec.title}
                onToggle={() => setCustomHidden(sec.id, !sec.hidden)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
