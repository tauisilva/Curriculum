import React from 'react'
import type { LayoutTemplate } from '../../types/resume'

interface TemplateThumbProps {
  template: LayoutTemplate
  label: string
  selected: boolean
  onSelect: (template: LayoutTemplate) => void
}

const Wireframe: React.FC<{ template: LayoutTemplate; active: boolean }> = ({ template, active }) => {
  const accent = active ? 'bg-[#5B3DF5]' : 'bg-[#5B3DF5]/75'
  const line = 'bg-slate-300 dark:bg-slate-600'
  const darkLine = 'bg-slate-700 dark:bg-slate-200'
  const tint = active ? 'bg-[#EFEBFD] dark:bg-indigo-950/60' : 'bg-slate-100 dark:bg-slate-800'

  if (template === 'sidebar') {
    return (
      <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 flex gap-1.5">
        <div className={`w-1/3 rounded-sm p-1 space-y-1 ${tint}`}>
          <div className={`h-1.5 w-3/4 rounded-full ${accent}`} />
          <div className={`h-1 w-full rounded-full ${line}`} />
          <div className={`h-1 w-2/3 rounded-full ${line}`} />
        </div>
        <div className="flex-1 space-y-1.5 pt-0.5">
          <div className={`h-1.5 w-3/4 rounded-full ${darkLine}`} />
          <div className={`h-1 w-full rounded-full ${line}`} />
          <div className={`h-1 w-5/6 rounded-full ${line}`} />
          <div className={`h-1 w-2/3 rounded-full ${line}`} />
        </div>
      </div>
    )
  }

  if (template === 'minimal') {
    return (
      <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 space-y-1.5">
        <div className={`h-2 w-2/3 rounded-full ${darkLine}`} />
        <div className={`h-1 w-1/2 rounded-full ${accent}`} />
        <div className="border-t border-(--cv-border) pt-1 space-y-1">
          <div className={`h-1 w-full rounded-full ${line}`} />
          <div className={`h-1 w-4/5 rounded-full ${line}`} />
        </div>
      </div>
    )
  }

  if (template === 'banner') {
    return (
      <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 space-y-1.5">
        <div className="h-5 w-full rounded-sm bg-sky-100 dark:bg-sky-900/40 p-1 flex flex-col justify-center gap-0.5">
          <div className={`h-1.5 w-1/2 rounded-full ${accent}`} />
          <div className={`h-1 w-1/3 rounded-full ${line}`} />
        </div>
        <div className={`h-1 w-full rounded-full ${line}`} />
        <div className={`h-1 w-3/4 rounded-full ${line}`} />
      </div>
    )
  }

  if (template === 'editorial') {
    return (
      <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 space-y-1">
        <div className={`h-1.5 w-1/2 rounded-full ${accent}`} />
        <div className="flex gap-1.5 flex-1">
          <div className={`w-3/5 h-8 rounded-sm p-1 space-y-1 ${tint}`}>
            <div className={`h-1 w-full rounded-full ${line}`} />
            <div className={`h-1 w-4/5 rounded-full ${line}`} />
          </div>
          <div className="w-2/5 space-y-1 pt-0.5">
            <div className={`h-1 w-full rounded-full ${line}`} />
            <div className={`h-1 w-3/4 rounded-full ${line}`} />
          </div>
        </div>
      </div>
    )
  }

  if (template === 'timeline') {
    return (
      <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 space-y-1.5">
        <div className={`h-1.5 w-2/5 rounded-full ${accent}`} />
        <div className="border-l-2 border-(--cv-accent) pl-1.5 ml-1 space-y-1.5">
          <div className={`h-1 w-4/5 rounded-full ${line}`} />
          <div className={`h-1 w-3/5 rounded-full ${line}`} />
        </div>
      </div>
    )
  }

  // Classic
  return (
    <div className="h-14 w-full rounded-lg border border-(--cv-border) bg-white dark:bg-slate-900 p-1.5 space-y-1.5">
      <div className={`h-1.5 w-2/5 rounded-full ${accent}`} />
      <div className={`h-1 w-full rounded-full ${line}`} />
      <div className={`h-1 w-5/6 rounded-full ${line}`} />
      <div className={`h-1 w-3/4 rounded-full ${line}`} />
    </div>
  )
}

export const TemplateThumb: React.FC<TemplateThumbProps> = ({
  template,
  label,
  selected,
  onSelect,
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onSelect(template)}
    className={`p-2 rounded-xl text-left transition-all flex flex-col gap-1.5 ${
      selected
        ? 'border-2 border-(--cv-accent) bg-(--cv-accent-soft) shadow-xs'
        : 'border border-(--cv-border) bg-(--cv-surface) hover:border-(--cv-accent)/50'
    }`}
  >
    <Wireframe template={template} active={selected} />
    <span
      className={`text-[11px] font-semibold truncate w-full ${
        selected ? 'text-(--cv-accent)' : 'text-(--cv-text)'
      }`}
    >
      {label}
    </span>
  </button>
)
