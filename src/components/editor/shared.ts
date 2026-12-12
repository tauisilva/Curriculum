import type { ResumeData } from '../../types/resume'

export interface TabProps {
  data: ResumeData
  onChange: (data: ResumeData) => void
}

export const inputClass = {
  md: 'w-full bg-violet-50/30 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400',
  sm: 'w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400',
} as const

export const labelClass = {
  md: 'block text-xs font-medium text-slate-600 mb-1',
  sm: 'block text-[11px] font-medium text-slate-600 mb-1',
} as const

export const cardClass = 'bg-violet-50/35 border border-violet-200/70 rounded-xl'
