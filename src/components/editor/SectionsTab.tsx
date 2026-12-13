import React from 'react'
import { ArrowDown, ArrowUp, Eye, EyeOff, Languages, Layers } from 'lucide-react'
import type { OrderableSectionKey, ResumeLanguage, SectionKey } from '../../types/resume'
import {
  DEFAULT_SECTION_ORDER,
  DEFAULT_SECTION_TITLES,
  getSectionOrder,
  SECTION_KEYS,
  SECTION_LABELS,
} from '../../data/sectionTitles'
import { moveItem } from '../../utils/resume'
import { OptionGroup, SectionHeading, TextField } from './ui'
import { cardClass, type TabProps } from './shared'

const ORDERABLE_LABELS: Record<OrderableSectionKey, string> = {
  ...SECTION_LABELS,
  custom: 'Seções Extras',
}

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
  const order = getSectionOrder(data)

  const isCustomOrder = order.some((k, idx) => k !== DEFAULT_SECTION_ORDER[idx])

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

  const resetOrder = () =>
    onChange({
      ...data,
      sectionOrder: [...DEFAULT_SECTION_ORDER],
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
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Ordem das seções no currículo
          </span>
          {isCustomOrder && (
            <button
              type="button"
              onClick={resetOrder}
              className="text-[11px] text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 underline"
            >
              Restaurar ordem padrão
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Você também pode mover as seções diretamente pelas setas ↑↓ no topo de cada bloco do
          editor.
        </p>

        <div className="space-y-1.5">
          {order.map((key, idx) => (
            <div
              key={key}
              className={`${cardClass} px-3 py-2 flex items-center justify-between gap-2`}
            >
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {idx + 1}. {ORDERABLE_LABELS[key]}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-disabled={idx === 0}
                  onClick={() => {
                    if (idx > 0) {
                      onChange({ ...data, sectionOrder: moveItem([...order], idx, -1) })
                    }
                  }}
                  className="p-1 rounded text-slate-400 hover:text-violet-700 dark:hover:text-white hover:bg-violet-100 dark:hover:bg-slate-700 aria-disabled:opacity-25 aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent transition-colors"
                  aria-label={`Mover ${ORDERABLE_LABELS[key]} para cima`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-disabled={idx === order.length - 1}
                  onClick={() => {
                    if (idx < order.length - 1) {
                      onChange({ ...data, sectionOrder: moveItem([...order], idx, 1) })
                    }
                  }}
                  className="p-1 rounded text-slate-400 hover:text-violet-700 dark:hover:text-white hover:bg-violet-100 dark:hover:bg-slate-700 aria-disabled:opacity-25 aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent transition-colors"
                  aria-label={`Mover ${ORDERABLE_LABELS[key]} para baixo`}
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Títulos & visibilidade das seções principais
          </span>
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
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Visibilidade das seções extras
          </span>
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
