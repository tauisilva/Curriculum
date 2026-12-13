import React, { useEffect, useRef, useState } from 'react'
import { Code2 } from 'lucide-react'
import type { SkillCategory } from '../../types/resume'
import { createId, moveItem } from '../../utils/resume'
import { AddButton, EmptyState, ItemToolbar, SectionHeading, TextAreaField, TextField } from './ui'
import { cardClass, type TabProps } from './shared'

export const SkillsTab: React.FC<TabProps> = ({ data, onChange }) => {
  const list = data.skillCategories
  const [focusId, setFocusId] = useState<string | null>(null)
  const nameRefs = useRef<Map<string, HTMLInputElement>>(new Map())

  useEffect(() => {
    if (!focusId) return
    const input = nameRefs.current.get(focusId)
    if (input) {
      input.focus()
      setFocusId(null)
    }
  }, [focusId, list])

  const setList = (skillCategories: SkillCategory[]) => onChange({ ...data, skillCategories })

  const update = (id: string, patch: Partial<SkillCategory>) =>
    setList(list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const add = () => {
    const id = createId()
    setList([...list, { id, name: 'Nova Categoria', skills: 'Tecnologia 1, Tecnologia 2' }])
    setFocusId(id)
  }

  return (
    <div className="space-y-4">
      <SectionHeading
        icon={<Code2 className="w-4 h-4" />}
        title="Categorias de Habilidades"
        action={<AddButton onClick={add}>Adicionar Categoria</AddButton>}
      />
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Separe as tecnologias por vírgula. No estilo "Tags", cada item vira um chip.
      </p>

      <div className="space-y-3">
        {list.map((cat, index) => (
          <div key={cat.id} className={`${cardClass} p-3.5 space-y-2`}>
            <div className="flex items-end gap-2">
              <TextField
                size="sm"
                className="flex-1"
                label="Nome da categoria"
                value={cat.name}
                onChange={(name) => update(cat.id, { name })}
                placeholder="Ex: Linguagens & Backend"
                inputRef={(el) => {
                  if (el) nameRefs.current.set(cat.id, el)
                  else nameRefs.current.delete(cat.id)
                }}
                inputClassName="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500"
              />
              <ItemToolbar
                index={index}
                count={list.length}
                itemLabel={`categoria ${cat.name}`}
                onMove={(dir) => setList(moveItem(list, index, dir))}
                onRemove={() => setList(list.filter((c) => c.id !== cat.id))}
              />
            </div>
            <TextAreaField
              size="sm"
              rows={2}
              label="Tecnologias"
              value={cat.skills}
              onChange={(skills) => update(cat.id, { skills })}
              placeholder="Java, Spring Boot, C#, Docker..."
              inputClassName="w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-lg p-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500"
            />
          </div>
        ))}
        {list.length === 0 && <EmptyState text="Nenhuma categoria adicionada." />}
      </div>
    </div>
  )
}
