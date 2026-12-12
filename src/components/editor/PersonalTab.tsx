import React from 'react'
import { FileText, User } from 'lucide-react'
import type { PersonalInfo } from '../../types/resume'
import { PhotoUpload } from './PhotoUpload'
import { SectionHeading, TextAreaField, TextField } from './ui'
import type { TabProps } from './shared'

export const PersonalTab: React.FC<TabProps> = ({ data, onChange }) => {
  const info = data.personalInfo
  const set = (field: keyof PersonalInfo) => (value: string) =>
    onChange({ ...data, personalInfo: { ...info, [field]: value } })

  return (
    <div className="space-y-4">
      <SectionHeading icon={<User className="w-4 h-4" />} title="Informações Pessoais & Contatos" />

      <PhotoUpload data={data} onChange={onChange} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <TextField
          className="md:col-span-2"
          label="Nome Completo"
          value={info.fullName}
          onChange={set('fullName')}
          placeholder="Ex: João Silva"
        />
        <TextField
          className="md:col-span-2"
          label="Cargo / Título em Destaque (Subtítulo no Cabeçalho)"
          value={info.roleTitle ?? ''}
          onChange={set('roleTitle')}
          placeholder="Ex: Desenvolvedor Full Stack Sênior"
        />
        <TextField
          label="Localização"
          value={info.location}
          onChange={set('location')}
          placeholder="Ex: São Paulo - SP"
        />
        <TextField
          label="Telefone / WhatsApp"
          type="tel"
          value={info.phone}
          onChange={set('phone')}
          placeholder="Ex: +55 (11) 99999-9999"
        />
        <TextField
          className="md:col-span-2"
          label="E-mail"
          type="email"
          value={info.email}
          onChange={set('email')}
          placeholder="seu.email@exemplo.com"
        />
        <TextField
          label="URL do LinkedIn"
          type="url"
          value={info.linkedinUrl}
          onChange={set('linkedinUrl')}
          placeholder="https://linkedin.com/in/seu-perfil"
        />
        <TextField
          label="Texto do Link do LinkedIn"
          value={info.linkedinLabel}
          onChange={set('linkedinLabel')}
          placeholder="LinkedIn"
        />
        <TextField
          label="URL do GitHub"
          type="url"
          value={info.githubUrl}
          onChange={set('githubUrl')}
          placeholder="https://github.com/seu-usuario"
        />
        <TextField
          label="Texto do Link do GitHub"
          value={info.githubLabel}
          onChange={set('githubLabel')}
          placeholder="GitHub"
        />
        <TextField
          label="URL Portfólio / Site (Opcional)"
          type="url"
          value={info.portfolioUrl ?? ''}
          onChange={set('portfolioUrl')}
          placeholder="https://meusite.com"
        />
        <TextField
          label="Texto do Link do Portfólio"
          value={info.portfolioLabel ?? ''}
          onChange={set('portfolioLabel')}
          placeholder="Portfólio"
        />
      </div>
    </div>
  )
}

export const SummaryTab: React.FC<TabProps> = ({ data, onChange }) => (
  <div className="space-y-3">
    <SectionHeading icon={<FileText className="w-4 h-4" />} title="Resumo Profissional" />
    <p className="text-xs text-slate-600 dark:text-slate-400">
      Descreva de forma concisa seu perfil, especialidades, anos de experiência e principais
      competências técnicas.
    </p>
    <TextAreaField
      hideLabel
      label="Resumo profissional"
      rows={5}
      value={data.summary}
      onChange={(summary) => onChange({ ...data, summary })}
      inputClassName="w-full bg-violet-50/30 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-500"
      placeholder="Escreva seu resumo profissional..."
    />
    <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
      <span>{data.summary.length} caracteres</span>
      <span>Recomendado: 250 a 500 caracteres para 1 página perfeita</span>
    </div>
  </div>
)
