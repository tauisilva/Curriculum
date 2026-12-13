import React from 'react'
import type { EducationItem, ThemeSettings } from '../../types/resume'

interface PreviewEducationProps {
  education: EducationItem[]
  theme: ThemeSettings
  isSidebar?: boolean
}

export const PreviewEducation: React.FC<PreviewEducationProps> = ({
  education,
  theme,
  isSidebar = false,
}) => {
  if (education.length === 0) return null

  const style = theme.educationDisplayStyle || 'standard'

  if (isSidebar) {
    return (
      <div className="space-y-2.5 text-[8.5pt]">
        {education.map((edu) => (
          <div key={edu.id} className="leading-snug">
            <div className="font-bold text-slate-900">{edu.degree}</div>
            <div className="text-slate-600">{edu.institution}</div>
            <div className="text-slate-400 text-[8pt] font-medium">{edu.period}</div>
          </div>
        ))}
      </div>
    )
  }

  if (style === 'bordered') {
    return (
      <div className="space-y-2.5">
        {education.map((edu) => (
          <div
            key={edu.id}
            className="pl-3 border-l-2 py-0.5 page-break-avoid"
            style={{ borderColor: theme.primaryColor }}
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
              <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                {edu.degree}
              </span>
              <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 sm:text-right">
                {edu.period}
              </span>
            </div>
            {edu.institution && (
              <div className="text-[9pt] text-slate-600 leading-snug mt-0.5">{edu.institution}</div>
            )}
          </div>
        ))}
      </div>
    )
  }

  if (style === 'badge') {
    return (
      <div className="space-y-2.5">
        {education.map((edu) => (
          <div key={edu.id} className="page-break-avoid">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
              <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                {edu.degree}
              </span>
              <span
                className="px-2 py-0.5 rounded text-[8pt] font-semibold shrink-0 sm:text-right"
                style={{
                  backgroundColor: `${theme.primaryColor}15`,
                  color: theme.primaryColor,
                }}
              >
                {edu.period}
              </span>
            </div>
            {edu.institution && (
              <div className="text-[9pt] text-slate-600 leading-snug mt-0.5">{edu.institution}</div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      {education.map((edu) => (
        <div key={edu.id} className="page-break-avoid">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
            <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">{edu.degree}</span>
            <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 sm:text-right">
              {edu.period}
            </span>
          </div>
          {edu.institution && (
            <div className="text-[9pt] text-slate-600 leading-snug mt-0.5">{edu.institution}</div>
          )}
        </div>
      ))}
    </div>
  )
}
