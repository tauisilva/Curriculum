import React from 'react'
import { GraduationCap, Sparkles } from 'lucide-react'
import type { CustomSectionItem, EducationItem } from '../../types/resume'
import { createId, moveItem } from '../../utils/resume'
import {
  AddButton,
  EmptyState,
  ItemToolbar,
  SectionHeading,
  TextAreaField,
  TextField,
  ToggleRow,
} from './ui'
import { cardClass, type TabProps } from './shared'

export const EducationTab: React.FC<TabProps> = ({ data, onChange }) => {
  const list = data.education
  const setList = (education: EducationItem[]) => onChange({ ...data, education })
  const update = (id: string, patch: Partial<EducationItem>) =>
    setList(list.map((e) => (e.id === id ? { ...e, ...patch } : e)))

  const add = () =>
    setList([
      ...list,
      {
        id: createId(),
        degree: 'Nome do Curso / Graduação',
        institution: 'Instituição de Ensino',
        period: 'Concluído em 2024',
      },
    ])

  return (
    <div className="space-y-4">
      <SectionHeading
        icon={<GraduationCap className="w-4 h-4" />}
        title="Formação Acadêmica"
        action={<AddButton onClick={add}>Adicionar Formação</AddButton>}
      />

      <div className="space-y-3">
        {list.map((edu, index) => (
          <div key={edu.id} className={`${cardClass} p-3.5 space-y-3`}>
            <div className="flex items-end gap-2">
              <TextField
                size="sm"
                className="flex-1"
                label="Curso / Grau"
                value={edu.degree}
                onChange={(degree) => update(edu.id, { degree })}
              />
              <ItemToolbar
                index={index}
                count={list.length}
                itemLabel={`formação ${edu.degree}`}
                onMove={(dir) => setList(moveItem(list, index, dir))}
                onRemove={() => setList(list.filter((e) => e.id !== edu.id))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextField
                size="sm"
                label="Instituição"
                value={edu.institution}
                onChange={(institution) => update(edu.id, { institution })}
              />
              <TextField
                size="sm"
                label="Período / Conclusão"
                value={edu.period}
                onChange={(period) => update(edu.id, { period })}
                placeholder="2020 – 2024"
              />
            </div>
          </div>
        ))}
        {list.length === 0 && <EmptyState text="Nenhuma formação adicionada." />}
      </div>
    </div>
  )
}

export const CustomTab: React.FC<TabProps> = ({ data, onChange }) => {
  const list = data.customSections
  const setList = (customSections: CustomSectionItem[]) => onChange({ ...data, customSections })
  const update = (id: string, patch: Partial<CustomSectionItem>) =>
    setList(list.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const add = () =>
    setList([
      ...list,
      data.language === 'en'
        ? {
            id: createId(),
            title: 'CERTIFICATIONS & LANGUAGES',
            content: '• English: Fluent\n• AWS Certified Cloud Practitioner (2024)',
          }
        : {
            id: createId(),
            title: 'CERTIFICAÇÕES E IDIOMAS',
            content:
              '• Inglês: Intermediário / Técnico\n• Certificação AWS Certified Cloud Practitioner (2024)',
          },
    ])

  return (
    <div className="space-y-4">
      <SectionHeading
        icon={<Sparkles className="w-4 h-4" />}
        title="Seções Extras"
        action={<AddButton onClick={add}>Adicionar Seção</AddButton>}
      />
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Certificações, idiomas, projetos, voluntariado... Use o ícone de olho para ocultar uma seção
        sem apagá-la.
      </p>

      <div className="space-y-3">
        {list.map((sec, index) => (
          <div
            key={sec.id}
            className={`${cardClass} p-3.5 space-y-2 transition-opacity ${sec.hidden ? 'opacity-60' : ''}`}
          >
            <div className="flex items-end gap-2">
              <TextField
                size="sm"
                className="flex-1"
                label="Título da seção"
                value={sec.title}
                onChange={(title) => update(sec.id, { title })}
                placeholder="TÍTULO DA SEÇÃO"
                inputClassName="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500"
              />
              <ItemToolbar
                index={index}
                count={list.length}
                itemLabel={`seção ${sec.title}`}
                hidden={sec.hidden}
                onToggleHidden={() => update(sec.id, { hidden: !sec.hidden })}
                onMove={(dir) => setList(moveItem(list, index, dir))}
                onRemove={() => setList(list.filter((s) => s.id !== sec.id))}
              />
            </div>
            <TextAreaField
              size="sm"
              rows={3}
              label="Conteúdo"
              value={sec.content}
              onChange={(content) => update(sec.id, { content })}
              placeholder="Conteúdo em texto ou uma linha por item..."
              inputClassName="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500"
            />
            <div className="pt-1">
              <ToggleRow
                label="Exibir itens como lista (•)"
                description="Cada linha vira um marcador • automaticamente no currículo"
                checked={!!sec.asList}
                onChange={(asList) => update(sec.id, { asList })}
              />
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <EmptyState text="Nenhuma seção extra. Adicione certificações, idiomas ou projetos." />
        )}
      </div>
    </div>
  )
}
