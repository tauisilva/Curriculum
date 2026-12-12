import React, { useId } from 'react'
import { Palette } from 'lucide-react'
import type {
  DensityChoice,
  EducationDisplayStyle,
  FontFamilyChoice,
  FontSizeChoice,
  HeaderAlignment,
  LayoutTemplate,
  ScaleChoice,
  SectionTitleStyle,
  SkillsDisplayStyle,
  ThemeSettings,
} from '../../types/resume'
import { OptionGroup, SectionHeading, ToggleRow } from './ui'
import type { TabProps } from './shared'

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

const Divider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">{children}</div>
)

export const ThemeTab: React.FC<TabProps> = ({ data, onChange }) => {
  const theme = data.theme
  const colorInputId = useId()

  const set =
    <K extends keyof ThemeSettings>(key: K) =>
    (value: ThemeSettings[K]) =>
      onChange({ ...data, theme: { ...theme, [key]: value } })

  return (
    <div className="space-y-4">
      <SectionHeading icon={<Palette className="w-4 h-4" />} title="Personalização & Layout do PDF" />

      <OptionGroup<LayoutTemplate>
        legend="Modelo Estrutural (Layout Template)"
        value={theme.layoutTemplate}
        onChange={set('layoutTemplate')}
        gridClassName="grid grid-cols-2 sm:grid-cols-3 gap-2"
        options={[
          { value: 'classic', label: 'Clássico Executivo', description: 'Cabeçalho e seções empilhadas' },
          { value: 'sidebar', label: 'Barra Lateral', description: 'Contatos & skills à esquerda' },
          { value: 'minimal', label: 'Tech Minimalista', description: 'Visual moderno e conciso' },
          { value: 'banner', label: 'Banner Pastel', description: 'Faixa suave no cabeçalho' },
          { value: 'editorial', label: 'Editorial 2 Colunas', description: 'Topo largo + 2 colunas' },
          { value: 'timeline', label: 'Linha do Tempo', description: 'Marcos verticais cronológicos' },
        ]}
      />

      {(theme.layoutTemplate === 'classic' || theme.layoutTemplate === 'timeline') && (
        <Divider>
          <OptionGroup<HeaderAlignment>
            legend="Alinhamento do Cabeçalho"
            value={theme.headerAlignment}
            onChange={set('headerAlignment')}
            options={[
              { value: 'center', label: 'Centralizado' },
              { value: 'left', label: 'À Esquerda' },
              { value: 'split', label: 'Dividido (Nome / Contatos)' },
            ]}
          />
        </Divider>
      )}

      <Divider>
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
      </Divider>

      <Divider>
        <OptionGroup<SkillsDisplayStyle>
          legend="Exibição das Habilidades Técnicas"
          value={theme.skillsDisplayStyle}
          onChange={set('skillsDisplayStyle')}
          gridClassName="grid grid-cols-2 sm:grid-cols-4 gap-2"
          options={[
            { value: 'list', label: 'Linhas Diretas (Sem tópicos)' },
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
            { value: 'standard', label: 'Padrão Executivo (Grau + Data)' },
            { value: 'badge', label: 'Badge no Período' },
            { value: 'bordered', label: 'Barra Lateral de Destaque' },
          ]}
        />
      </Divider>

      <Divider>
        <ToggleRow
          label="Ícones Gráficos nos Contatos"
          description="Exibe ícones sutis de telefone, email e links no cabeçalho"
          checked={theme.showContactIcons}
          onChange={set('showContactIcons')}
        />
      </Divider>

      <Divider>
        <fieldset className="space-y-2">
          <legend className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Cor de Destaque dos Títulos & Detalhes
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {presetColors.map((color) => {
              const isSelected = theme.primaryColor === color.value
              return (
                <button
                  key={color.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => set('primaryColor')(color.value)}
                  className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-medium transition-all ${
                    isSelected
                      ? 'border-violet-400 dark:border-violet-500 bg-violet-100/70 dark:bg-violet-500/25 text-violet-900 dark:text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:bg-violet-50/50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/25 shrink-0"
                    style={{ backgroundColor: color.value }}
                  />
                  <span className="truncate">{color.label}</span>
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label htmlFor={colorInputId} className="text-xs text-slate-600 dark:text-slate-400">
              Cor personalizada (Hex):
            </label>
            <input
              id={colorInputId}
              type="color"
              value={theme.primaryColor}
              onChange={(e) => set('primaryColor')(e.target.value)}
              className="w-7 h-7 bg-transparent cursor-pointer rounded border border-slate-300 dark:border-slate-700"
            />
            <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{theme.primaryColor}</span>
          </div>
        </fieldset>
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
            { value: 'outfit', label: 'Outfit (Geométrica / Tech)' },
            { value: 'serif', label: 'Merriweather (Executiva)' },
            { value: 'mono', label: 'JetBrains Mono (Tech Code)' },
          ]}
        />
      </Divider>

      <Divider>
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
      </Divider>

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
            legend="Fonte dos Dados de Contato"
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
  )
}
