import type { LayoutTemplate, ResumeData } from '../../types/resume'

export const TEMPLATE_OPTIONS: readonly { value: LayoutTemplate; label: string }[] = [
  { value: 'classic', label: 'Clássico' },
  { value: 'sidebar', label: 'Barra lateral' },
  { value: 'minimal', label: 'Tech' },
  { value: 'banner', label: 'Banner' },
  { value: 'editorial', label: 'Editorial' },
  { value: 'timeline', label: 'Linha do tempo' },
]

export interface TabProps {
  data: ResumeData
  onChange: (data: ResumeData) => void
}

export const inputClass = {
  md: 'w-full bg-violet-50/30 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500 focus:border-violet-400',
  sm: 'w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500 focus:border-violet-400',
} as const

export const labelClass = {
  md: 'block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1',
  sm: 'block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1',
} as const

export const cardClass =
  'bg-violet-50/35 dark:bg-slate-800/70 border border-violet-200/70 dark:border-slate-700/80 rounded-xl'
