import React, { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Briefcase, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import type { BulletItem, ExperienceItem } from '../../types/resume'
import { createId, moveItem } from '../../utils/resume'
import { AddButton, EmptyState, ItemToolbar, SectionHeading, TextAreaField, TextField } from './ui'
import type { TabProps } from './shared'

export const ExperienceTab: React.FC<TabProps> = ({ data, onChange }) => {
  const list = data.experiences
  const [expandedId, setExpandedId] = useState<string | null>(list[0]?.id ?? null)
  const [focusRoleId, setFocusRoleId] = useState<string | null>(null)
  const [focusBulletId, setFocusBulletId] = useState<string | null>(null)
  const roleRefs = useRef<Map<string, HTMLInputElement>>(new Map())
  const bulletRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map())

  useEffect(() => {
    if (focusRoleId) {
      const input = roleRefs.current.get(focusRoleId)
      if (input) {
        input.focus()
        setFocusRoleId(null)
      }
    }
  }, [focusRoleId, list, expandedId])

  useEffect(() => {
    if (focusBulletId) {
      const textarea = bulletRefs.current.get(focusBulletId)
      if (textarea) {
        textarea.focus()
        setFocusBulletId(null)
      }
    }
  }, [focusBulletId, list])

  const setList = (experiences: ExperienceItem[]) => onChange({ ...data, experiences })

  const update = (id: string, patch: Partial<ExperienceItem>) =>
    setList(list.map((exp) => (exp.id === id ? { ...exp, ...patch } : exp)))

  const setBullets = (exp: ExperienceItem, bullets: BulletItem[]) => update(exp.id, { bullets })

  const add = () => {
    const newExp: ExperienceItem = {
      id: createId(),
      role: 'Novo Cargo',
      company: 'Nome da Empresa',
      period: 'Mês/Ano – Presente',
      bullets: [{ id: createId(), text: 'Descrição da principal atividade realizada.' }],
    }
    setList([newExp, ...list])
    setExpandedId(newExp.id)
    setFocusRoleId(newExp.id)
  }

  const addBullet = (exp: ExperienceItem) => {
    const bulletId = createId()
    setBullets(exp, [...exp.bullets, { id: bulletId, text: 'Nova responsabilidade ou conquista' }])
    setFocusBulletId(bulletId)
  }

  return (
    <div className="space-y-4">
      <SectionHeading
        icon={<Briefcase className="w-4 h-4" />}
        title="Experiência Profissional"
        action={<AddButton onClick={add}>Adicionar Cargo</AddButton>}
      />

      <div className="space-y-3">
        {list.map((exp, index) => {
          const isExpanded = expandedId === exp.id
          const panelId = `exp-panel-${exp.id}`
          return (
            <div
              key={exp.id}
              className="bg-violet-50/35 dark:bg-slate-800/70 border border-violet-200/70 dark:border-slate-700 rounded-xl overflow-hidden transition-all"
            >
              <div className="p-2 pl-3 bg-violet-50/70 dark:bg-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : exp.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left py-1"
                >
                  <span className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-slate-800 dark:text-white truncate">
                      {exp.role || 'Cargo não informado'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {exp.company} • {exp.period}
                    </span>
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                </button>
                <ItemToolbar
                  index={index}
                  count={list.length}
                  itemLabel={`cargo ${exp.role}`}
                  onMove={(dir) => setList(moveItem(list, index, dir))}
                  onRemove={() => setList(list.filter((e) => e.id !== exp.id))}
                />
              </div>

              {isExpanded && (
                <div
                  id={panelId}
                  className="p-4 space-y-3 border-t border-violet-200/70 dark:border-slate-700 bg-white dark:bg-slate-900/50"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField
                      size="sm"
                      className="md:col-span-2"
                      label="Cargo / Título"
                      value={exp.role}
                      onChange={(role) => update(exp.id, { role })}
                      inputRef={(el) => {
                        if (el) roleRefs.current.set(exp.id, el)
                        else roleRefs.current.delete(exp.id)
                      }}
                    />
                    <TextField
                      size="sm"
                      label="Empresa"
                      value={exp.company}
                      onChange={(company) => update(exp.id, { company })}
                    />
                    <TextField
                      size="sm"
                      label="Período"
                      value={exp.period}
                      onChange={(period) => update(exp.id, { period })}
                      placeholder="Dez/2023 – Presente"
                    />
                  </div>

                  <fieldset className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <legend className="sr-only">Realizações & Responsabilidades</legend>
                    <div className="flex justify-between items-center">
                      <span
                        className="text-[11px] font-medium text-slate-600 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        Realizações & Responsabilidades (Marcadores)
                      </span>
                      <button
                        type="button"
                        onClick={() => addBullet(exp)}
                        className="text-[11px] text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 flex items-center gap-1 font-semibold"
                      >
                        <Plus className="w-3 h-3" /> Adicionar Marcador
                      </button>
                    </div>

                    {exp.bullets.map((bullet, bIdx) => {
                      const isFirst = bIdx === 0
                      const isLast = bIdx === exp.bullets.length - 1
                      return (
                        <div key={bullet.id} className="flex items-start gap-1.5">
                          <span className="text-violet-400 text-xs mt-1.5" aria-hidden="true">
                            •
                          </span>
                          <TextAreaField
                            hideLabel
                            size="sm"
                            rows={2}
                            className="flex-1"
                            label={`Marcador ${bIdx + 1}`}
                            value={bullet.text}
                            textareaRef={(el) => {
                              if (el) bulletRefs.current.set(bullet.id, el)
                              else bulletRefs.current.delete(bullet.id)
                            }}
                            onChange={(text) =>
                              setBullets(
                                exp,
                                exp.bullets.map((b) => (b.id === bullet.id ? { ...b, text } : b))
                              )
                            }
                            inputClassName="w-full bg-violet-50/30 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500 leading-snug"
                          />
                          <div className="flex flex-col">
                            <button
                              type="button"
                              aria-disabled={isFirst}
                              onClick={() => {
                                if (!isFirst) setBullets(exp, moveItem(exp.bullets, bIdx, -1))
                              }}
                              className="text-slate-400 hover:text-violet-700 p-0.5 aria-disabled:opacity-25 aria-disabled:cursor-not-allowed aria-disabled:hover:text-slate-400"
                              aria-label={`Mover marcador ${bIdx + 1} para cima`}
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-disabled={isLast}
                              onClick={() => {
                                if (!isLast) setBullets(exp, moveItem(exp.bullets, bIdx, 1))
                              }}
                              className="text-slate-400 hover:text-violet-700 p-0.5 aria-disabled:opacity-25 aria-disabled:cursor-not-allowed aria-disabled:hover:text-slate-400"
                              aria-label={`Mover marcador ${bIdx + 1} para baixo`}
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setBullets(
                                  exp,
                                  exp.bullets.filter((b) => b.id !== bullet.id)
                                )
                              }
                              className="text-slate-400 hover:text-rose-600 p-0.5 transition-colors"
                              aria-label={`Remover marcador ${bIdx + 1}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </fieldset>
                </div>
              )}
            </div>
          )
        })}
        {list.length === 0 && <EmptyState text="Nenhuma experiência adicionada." />}
      </div>
    </div>
  )
}
