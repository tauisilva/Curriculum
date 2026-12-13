import React from 'react'
import type { SkillCategory, ThemeSettings } from '../../types/resume'
import type { SpacingClasses } from './shared'

interface PreviewSkillsProps {
  skillCategories: SkillCategory[]
  theme: ThemeSettings
  spacing: SpacingClasses
}

export const PreviewSkills: React.FC<PreviewSkillsProps> = ({
  skillCategories,
  theme,
  spacing,
}) => {
  if (skillCategories.length === 0) return null

  if (theme.skillsDisplayStyle === 'tags') {
    return (
      <div className="space-y-2.5">
        {skillCategories.map((cat) => {
          const seen = new Map<string, number>()
          const tags = cat.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((label) => {
              const count = seen.get(label) ?? 0
              seen.set(label, count + 1)
              return { key: `${cat.id}-${label}-${count}`, label }
            })
          return (
            <div key={cat.id} className="space-y-1">
              <span className="font-semibold text-slate-800 text-[9pt] block">{cat.name}</span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag.key}
                    className="px-2 py-0.5 rounded text-[8.5pt] font-medium"
                    style={{
                      backgroundColor: `${theme.primaryColor}12`,
                      color: theme.primaryColor,
                      border: `1px solid ${theme.primaryColor}25`,
                    }}
                  >
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  if (theme.skillsDisplayStyle === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {skillCategories.map((item) => (
          <div key={item.id} className="p-2 rounded border border-slate-200/80 bg-slate-50/50">
            <div className="font-bold text-[9pt] text-slate-900 mb-0.5">{item.name}</div>
            <div className="text-[8.5pt] text-slate-600 leading-snug">{item.skills}</div>
          </div>
        ))}
      </div>
    )
  }

  if (theme.skillsDisplayStyle === 'bullets') {
    return (
      <ul className={`list-disc list-outside pl-4 text-slate-700 ${spacing.bulletGap}`}>
        {skillCategories.map((item) => (
          <li key={item.id} className="pl-1 leading-snug">
            <strong className="font-semibold text-slate-900">{item.name}:</strong>{' '}
            <span>{item.skills}</span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className={`space-y-1.5 text-slate-700 ${spacing.bulletGap}`}>
      {skillCategories.map((item) => (
        <div key={item.id} className="leading-snug text-[9.5pt]">
          <strong className="font-semibold text-slate-900">{item.name}: </strong>
          <span className="text-slate-700">{item.skills}</span>
        </div>
      ))}
    </div>
  )
}
