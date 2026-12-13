import React from 'react'
import type { PersonalInfo, ThemeSettings } from '../../types/resume'
import { PreviewContacts } from './PreviewContacts'
import { HEADER_NAME_SIZE_MAP, HEADER_ROLE_SIZE_MAP, type SpacingClasses } from './shared'

export const PreviewPhoto: React.FC<{
  personalInfo: PersonalInfo
  theme: ThemeSettings
  scale?: number
  className?: string
}> = ({ personalInfo, theme, scale = 1, className = '' }) => {
  if (!personalInfo.photo || theme.showPhoto === false) return null

  const photoSizeMm = { xs: 18, small: 22, medium: 28, large: 34 }[theme.photoSize || 'medium']
  const photoRadius = { circle: '9999px', rounded: '14%', square: '3px' }[
    theme.photoShape || 'circle'
  ]

  return (
    <img
      src={personalInfo.photo}
      alt={personalInfo.fullName ? `Foto de ${personalInfo.fullName}` : 'Foto de perfil'}
      className={`resume-photo object-cover shrink-0 ${className}`.trim()}
      style={{
        width: `${photoSizeMm * scale}mm`,
        height: `${photoSizeMm * scale}mm`,
        borderRadius: photoRadius,
        border: `2px solid ${theme.primaryColor}33`,
      }}
    />
  )
}

interface PreviewHeaderProps {
  personalInfo: PersonalInfo
  theme: ThemeSettings
  spacing: SpacingClasses
  variant: 'classic' | 'sidebar' | 'banner' | 'editorial' | 'minimal'
}

export const PreviewHeader: React.FC<PreviewHeaderProps> = ({
  personalInfo,
  theme,
  spacing,
  variant,
}) => {
  const nameSize = HEADER_NAME_SIZE_MAP[theme.headerNameSize || 'normal']
  const roleSize = HEADER_ROLE_SIZE_MAP[theme.headerNameSize || 'normal']
  const fullName = personalInfo.fullName || 'Seu Nome Completo'

  if (variant === 'sidebar') {
    return (
      <div
        className={`resume-header text-left ${spacing.headerMargin} border-b pb-3 border-slate-100`}
      >
        <h1 className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-tight`}>
          {fullName}
        </h1>
        {personalInfo.roleTitle && (
          <p
            className={`${roleSize} font-bold tracking-wide mt-0.5`}
            style={{ color: theme.primaryColor }}
          >
            {personalInfo.roleTitle}
          </p>
        )}
      </div>
    )
  }

  if (variant === 'banner') {
    return (
      <div
        className={`resume-header flex flex-row items-center gap-4 rounded-xl p-4 border ${spacing.headerMargin}`}
        style={{
          backgroundColor: `${theme.primaryColor}12`,
          borderColor: `${theme.primaryColor}35`,
        }}
      >
        <PreviewPhoto personalInfo={personalInfo} theme={theme} scale={1.05} />
        <div className="min-w-0 flex-1">
          <h1
            className={`${nameSize} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}
          >
            {fullName}
          </h1>
          {personalInfo.roleTitle && (
            <p
              className={`${roleSize} font-semibold tracking-wide mb-1.5`}
              style={{ color: theme.primaryColor }}
            >
              {personalInfo.roleTitle}
            </p>
          )}
          <PreviewContacts
            personalInfo={personalInfo}
            theme={theme}
            orientation="inline"
            justify="start"
          />
        </div>
      </div>
    )
  }

  if (variant === 'editorial') {
    return (
      <div
        className={`resume-header flex flex-row items-center justify-between gap-4 pb-3 border-b ${spacing.headerMargin}`}
        style={{ borderColor: `${theme.primaryColor}35` }}
      >
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <PreviewPhoto personalInfo={personalInfo} theme={theme} />
          <div className="min-w-0 flex-1">
            <h1 className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-tight`}>
              {fullName}
            </h1>
            {personalInfo.roleTitle && (
              <p
                className={`${roleSize} font-semibold tracking-wide mb-1.5`}
                style={{ color: theme.primaryColor }}
              >
                {personalInfo.roleTitle}
              </p>
            )}
            <PreviewContacts
              personalInfo={personalInfo}
              theme={theme}
              orientation="inline"
              justify="start"
            />
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'minimal') {
    const minimalWeight = theme.fontFamily === 'mono' ? 'font-extrabold' : 'font-black'
    return (
      <div
        className={`resume-header flex flex-row items-center justify-between gap-4 text-left ${spacing.headerMargin} pb-3 border-b-2`}
        style={{ borderColor: theme.primaryColor }}
      >
        <div className="min-w-0 flex-1">
          <h1 className={`${nameSize} ${minimalWeight} tracking-tight text-slate-950 mb-0.5 leading-none`}>
            {fullName}
          </h1>
          {personalInfo.roleTitle && (
            <p
              className={`${roleSize} font-medium tracking-wider uppercase mb-2`}
              style={{ color: theme.primaryColor }}
            >
              {personalInfo.roleTitle}
            </p>
          )}
          <div>
            <PreviewContacts
              personalInfo={personalInfo}
              theme={theme}
              orientation="inline"
              justify="start"
            />
          </div>
        </div>
        <PreviewPhoto personalInfo={personalInfo} theme={theme} />
      </div>
    )
  }

  // Classic / Timeline
  const alignment = theme.headerAlignment || 'center'

  if (alignment === 'split') {
    return (
      <div
        className={`resume-header flex flex-row items-center justify-between gap-4 ${spacing.headerMargin}`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <PreviewPhoto personalInfo={personalInfo} theme={theme} />
          <div className="min-w-0">
            <h1
              className={`${nameSize} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}
            >
              {fullName}
            </h1>
            {personalInfo.roleTitle && (
              <p
                className={`${roleSize} font-semibold tracking-wide mb-1`}
                style={{ color: theme.primaryColor }}
              >
                {personalInfo.roleTitle}
              </p>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <PreviewContacts personalInfo={personalInfo} theme={theme} orientation="stacked" />
        </div>
      </div>
    )
  }

  if (alignment === 'left') {
    return (
      <div
        className={`resume-header flex flex-row items-center gap-4 text-left ${spacing.headerMargin}`}
      >
        <PreviewPhoto personalInfo={personalInfo} theme={theme} />
        <div className="min-w-0 flex-1">
          <h1
            className={`${nameSize} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}
          >
            {fullName}
          </h1>
          {personalInfo.roleTitle && (
            <p
              className={`${roleSize} font-semibold tracking-wide mb-1`}
              style={{ color: theme.primaryColor }}
            >
              {personalInfo.roleTitle}
            </p>
          )}
          <PreviewContacts
            personalInfo={personalInfo}
            theme={theme}
            orientation="inline"
            justify="start"
          />
        </div>
      </div>
    )
  }

  return (
    <div className={`resume-header text-center ${spacing.headerMargin}`}>
      {personalInfo.photo && theme.showPhoto !== false && (
        <div className="flex justify-center mb-2">
          <PreviewPhoto personalInfo={personalInfo} theme={theme} />
        </div>
      )}
      <h1
        className={`${nameSize} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}
      >
        {fullName}
      </h1>
      {personalInfo.roleTitle && (
        <p
          className={`${roleSize} font-semibold tracking-wide mb-1`}
          style={{ color: theme.primaryColor }}
        >
          {personalInfo.roleTitle}
        </p>
      )}
      <PreviewContacts personalInfo={personalInfo} theme={theme} orientation="inline" />
    </div>
  )
}
