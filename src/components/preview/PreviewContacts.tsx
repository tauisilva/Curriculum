import React from 'react'
import { ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { PersonalInfo, ThemeSettings } from '../../types/resume'
import { normalizeExternalUrl } from '../../utils/resume'
import { CONTACT_SIZE_MAP } from './shared'

interface PreviewContactsProps {
  personalInfo: PersonalInfo
  theme: ThemeSettings
  orientation?: 'inline' | 'stacked'
  justify?: 'center' | 'start'
}

interface ContactDescriptor {
  key: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  label: string
  href?: string
  external?: boolean
  breakAll?: boolean
}

export const PreviewContacts: React.FC<PreviewContactsProps> = ({
  personalInfo,
  theme,
  orientation = 'inline',
  justify = 'center',
}) => {
  const withIcons = theme.showContactIcons
  const contactTextClass = CONTACT_SIZE_MAP[theme.contactFontSize || 'normal']

  const linkedinHref = normalizeExternalUrl(personalInfo.linkedinUrl)
  const githubHref = normalizeExternalUrl(personalInfo.githubUrl)
  const portfolioHref = normalizeExternalUrl(personalInfo.portfolioUrl ?? '')

  const items: ContactDescriptor[] = []
  if (personalInfo.location) {
    items.push({ key: 'location', icon: MapPin, label: personalInfo.location })
  }
  if (personalInfo.phone) {
    items.push({ key: 'phone', icon: Phone, label: personalInfo.phone })
  }
  if (personalInfo.email) {
    items.push({
      key: 'email',
      icon: Mail,
      label: personalInfo.email,
      href: `mailto:${personalInfo.email.trim()}`,
      breakAll: true,
    })
  }
  if (linkedinHref) {
    items.push({
      key: 'linkedin',
      icon: ExternalLink,
      label: personalInfo.linkedinLabel || 'LinkedIn',
      href: linkedinHref,
      external: true,
    })
  }
  if (githubHref) {
    items.push({
      key: 'github',
      icon: ExternalLink,
      label: personalInfo.githubLabel || 'GitHub',
      href: githubHref,
      external: true,
    })
  }
  if (portfolioHref) {
    items.push({
      key: 'portfolio',
      icon: Globe,
      label: personalInfo.portfolioLabel || 'Portfólio',
      href: portfolioHref,
      external: true,
    })
  }

  const iconClass = orientation === 'stacked' ? 'w-3.5 h-3.5 shrink-0' : 'w-3 h-3'

  const renderItemContent = (item: ContactDescriptor) => {
    const Icon = item.icon
    return (
      <>
        {withIcons && <Icon className={iconClass} style={{ color: theme.primaryColor }} />}
        {item.href ? (
          <a
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noreferrer' : undefined}
            style={{ color: theme.primaryColor }}
            className={`hover:underline font-medium${
              orientation === 'stacked' && item.breakAll ? ' break-all' : ''
            }`}
          >
            {item.label}
          </a>
        ) : (
          <span>{item.label}</span>
        )}
      </>
    )
  }

  if (orientation === 'stacked') {
    return (
      <div className={`space-y-1.5 ${contactTextClass} text-slate-600`}>
        {items.map((item) => (
          <div key={item.key} className="flex items-center gap-2">
            {renderItemContent(item)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      className={`flex flex-wrap items-center ${
        justify === 'center' ? 'justify-center' : 'justify-start'
      } gap-x-2.5 gap-y-1 ${contactTextClass} text-slate-600`}
    >
      {items.map((item, idx) => (
        <React.Fragment key={item.key}>
          {!withIcons && idx > 0 && <span className="text-slate-300">|</span>}
          <span className="inline-flex items-center gap-1">{renderItemContent(item)}</span>
        </React.Fragment>
      ))}
    </div>
  )
}
