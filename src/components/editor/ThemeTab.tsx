import React, { useId, useState } from 'react'
import type {
  DensityChoice,
  EducationDisplayStyle,
  FontFamilyChoice,
  FontSizeChoice,
  HeaderAlignment,
  ScaleChoice,
  SectionTitleStyle,
  SkillsDisplayStyle,
  ThemeSettings,
} from '../../types/resume'
import { TemplateThumb } from './TemplateThumb'
import { OptionGroup, ToggleRow } from './ui'
import { TEMPLATE_OPTIONS, type TabProps } from './shared'

const presetColors = [
  { label: 'Azul Original', value: '#0284c7' },
  { label: 'Lavanda Pastel', value: '#8b7ec8' },
  { label: 'Azul Celeste', value: '#5b9bd5' },
  { label: 'Menta / Sálvia', value: '#4ea885' },
  { label: 'Rosa Antigo', value: '#c97b84' },
  { label: 'Pêssego / Terracota', value: '#c98a63' },
  { label: 'Azul Marinho', value: '#1e40af' },
  { label: 'Teal / Petróleo', value: '#0f766e' },
  { label: 'Grafite Clássico', value: '#334155' },
]

type ThemeSubTab = 'model' | 'colors-font' | 'spacing'

const SUB_TABS: readonly { key: ThemeSubTab; label: string }[] = [
  { key: 'model', label: 'Modelo' },
  { key: 'colors-font', label: 'Cores & Fonte' },
  { key: 'spacing', label: 'Espaçamento' },
]

const Divider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="pt-3 border-t border-(--cv-border)">{children}</div>
)

export const ThemeTab: React.FC<TabProps> = ({ data, onChange }) => {
  const theme = data.theme
  const colorInputId = useId()
  const [subTab, setSubTab] = useState<ThemeSubTab>('model')

  const set =
    <K extends keyof ThemeSettings>(key: K) =>
    (value: ThemeSettings[K]) =>
      onChange({ ...data, theme: { ...theme, [key]: value } })

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % SUB_TABS.length
        : (idx - 1 + SUB_TABS.length) % SUB_TABS.length
    setSubTab(SUB_TABS[nextIdx].key)
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Opções de aparência"
        className="flex items-center gap-4 border-b border-(--cv-border)"
      >
        {SUB_TABS.map((tab, idx) => {
          const active = subTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setSubTab(tab.key)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`pb-2 text-xs font-semibold border-b-2 transition-colors -mb-px ${
                active
                  ? 'border-(--cv-accent) text-(--cv-accent)'
                  : 'border-transparent text-(--cv-text-muted) hover:text-(--cv-text)'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {subTab === 'model' && (
        <div role="tabpanel" className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="sr-only">Modelo Estrutural</legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TEMPLATE_OPTIONS.map((item) => (
                <TemplateThumb
                  key={item.value}
                  template={item.value}
                  label={item.label}
                  selected={theme.layoutTemplate === item.value}
                  onSelect={set('layoutTemplate')}
                />
              ))}
            </div>
          </fieldset>

          <Divider>
            <fieldset className="space-y-2.5">
              <legend className="block text-xs font-semibold text-(--cv-text)">
                Cor de destaque
              </legend>
              <div className="flex flex-wrap items-center gap-2">
                {presetColors.map((color) => {
                  const isSelected = theme.primaryColor === color.value
                  return (
                    <button
                      key={color.value}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={color.label}
                      title={color.label}
                      onClick={() => set('primaryColor')(color.value)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                        isSelected
                          ? 'ring-2 ring-offset-2 ring-(--cv-text) dark:ring-offset-(--cv-surface) scale-105'
                          : 'ring-1 ring-black/10 dark:ring-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.value }}
                    />
                  )
                })}
                <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-(--cv-border)">
                  <label htmlFor={colorInputId} className="text-[11px] text-(--cv-text-muted)">
                    Hex:
                  </label>
                  <input
                    id={colorInputId}
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) => set('primaryColor')(e.target.value)}
                    className="w-7 h-7 bg-transparent cursor-pointer rounded-full border border-(--cv-border)"
                  />
                </div>
              </div>
            </fieldset>
          </Divider>

          <Divider>
            <ToggleRow
              label="Ícones nos contatos"
              description="Exibe ícones sutis de telefone, e-mail e links no cabeçalho"
              checked={theme.showContactIcons}
              onChange={set('showContactIcons')}
            />
          </Divider>
        </div>
      )}

      {subTab === 'colors-font' && (
        <div role="tabpanel" className="space-y-4">
          {(theme.layoutTemplate === 'classic' || theme.layoutTemplate === 'timeline') && (
            <OptionGroup<HeaderAlignment>
              legend="Alinhamento do Cabeçalho"
              value={theme.headerAlignment}
              onChange={set('headerAlignment')}
              options={[
                { value: 'center', label: 'Centralizado' },
                { value: 'left', label: 'À Esquerda' },
                { value: 'split', label: 'Dividido' },
              ]}
            />
          )}

          <OptionGroup<SectionTitleStyle>
            legend="Estilo dos Títulos das Seções"
            value={theme.sectionTitleStyle}
            onChange={set('sectionTitleStyle')}
            gridClassName="grid grid-cols-2 sm:grid-cols-4 gap-2"
            options={[
              { value: 'line', label: 'Linha Inferior' },
              { value: 'accent-bar', label: 'Barra Lateral' },
              { value: 'badge', label: 'Badge / Tag' },
              { value: 'minimal', label: 'Minimalista' },
            ]}
          />

          <Divider>
            <OptionGroup<SkillsDisplayStyle>
              legend="Exibição das Habilidades Técnicas"
              value={theme.skillsDisplayStyle}
              onChange={set('skillsDisplayStyle')}
              gridClassName="grid grid-cols-2 sm:grid-cols-4 gap-2"
              options={[
                { value: 'list', label: 'Linhas Diretas' },
                { value: 'tags', label: 'Tags / Chips' },
                { value: 'cards', label: 'Cards Sutis' },
                { value: 'bullets', label: 'Com Marcadores' },
              ]}
            />
          </Divider>

          <Divider>
            <OptionGroup<EducationDisplayStyle>
              legend="Estilo da Formação Acadêmica"
              value={theme.educationDisplayStyle}
              onChange={set('educationDisplayStyle')}
              gridClassName="grid grid-cols-1 sm:grid-cols-3 gap-2"
              options={[
                { value: 'standard', label: 'Padrão Executivo' },
                { value: 'badge', label: 'Badge no Período' },
                { value: 'bordered', label: 'Barra Lateral' },
              ]}
            />
          </Divider>

          <Divider>
            <OptionGroup<FontFamilyChoice>
              legend="Família Tipográfica"
              value={theme.fontFamily}
              onChange={set('fontFamily')}
              gridClassName="grid grid-cols-2 sm:grid-cols-3 gap-2"
              options={[
                { value: 'sans', label: 'Inter (Modern Sans)' },
                { value: 'roboto', label: 'Roboto (Google Clean)' },
                { value: 'outfit', label: 'Outfit (Geométrica)' },
                { value: 'serif', label: 'Merriweather (Executiva)' },
                { value: 'mono', label: 'JetBrains Mono (Code)' },
              ]}
            />
          </Divider>
        </div>
      )}

      {subTab === 'spacing' && (
        <div role="tabpanel" className="space-y-4">
          <OptionGroup<FontSizeChoice>
            legend="Escala do Tamanho do Texto"
            value={theme.fontSize}
            onChange={set('fontSize')}
            options={[
              { value: 'compact', label: 'Pequeno (9pt)' },
              { value: 'base', label: 'Padrão (9.5pt)' },
              { value: 'large', label: 'Grande (10.5pt)' },
            ]}
          />

          <Divider>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <OptionGroup<ScaleChoice>
                legend="Tamanho do Nome & Cargo"
                value={theme.headerNameSize || 'normal'}
                onChange={set('headerNameSize')}
                options={[
                  { value: 'small', label: 'Menor' },
                  { value: 'normal', label: 'Padrão' },
                  { value: 'large', label: 'Maior' },
                ]}
              />
              <OptionGroup<ScaleChoice>
                legend="Fonte dos Contatos"
                value={theme.contactFontSize || 'normal'}
                onChange={set('contactFontSize')}
                options={[
                  { value: 'small', label: 'Pequena' },
                  { value: 'normal', label: 'Padrão' },
                  { value: 'large', label: 'Grande' },
                ]}
              />
            </div>
          </Divider>

          <Divider>
            <OptionGroup<DensityChoice>
              legend="Espaçamento Entre Seções"
              value={theme.density}
              onChange={set('density')}
              options={[
                { value: 'compact', label: 'Compacto (1 pág)' },
                { value: 'normal', label: 'Normal (equilibrado)' },
                { value: 'spacious', label: 'Espaçoso' },
              ]}
            />
          </Divider>

          <Divider>
            <ToggleRow
              label="Linhas Divisórias Horizontais"
              description="Exibe um traço sutil abaixo dos títulos de seções"
              checked={theme.showDividers}
              onChange={set('showDividers')}
            />
          </Divider>
        </div>
      )}
    </div>
  )
}
