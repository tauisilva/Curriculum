import React from 'react'
import { getSectionOrder, getSectionTitle, type TitleVariant } from '../../data/sectionTitles'
import type {
  BulletItem,
  CustomSectionItem,
  LayoutTemplate,
  OrderableSectionKey,
  ResumeData,
  ThemeSettings,
} from '../../types/resume'
import { PreviewContacts } from './PreviewContacts'
import { PreviewEducation } from './PreviewEducation'
import { PreviewHeader, PreviewPhoto } from './PreviewHeader'
import { PreviewSkills } from './PreviewSkills'
import type { SpacingClasses } from './shared'

interface PreviewTemplatesProps {
  data: ResumeData
  theme: ThemeSettings
  spacing: SpacingClasses
}

const SectionTitle: React.FC<{
  title: string
  theme: ThemeSettings
  spacing: SpacingClasses
}> = ({ title, theme, spacing }) => {
  const style = theme.sectionTitleStyle || 'line'

  if (style === 'accent-bar') {
    return (
      <div
        className={`section-title flex items-center ${spacing.headerGap} border-l-3.5 pl-2 py-0.5`}
        style={{ borderColor: theme.primaryColor }}
      >
        <h2
          className="text-[10.5pt] font-bold tracking-wider uppercase"
          style={{ color: theme.primaryColor }}
        >
          {title}
        </h2>
      </div>
    )
  }

  if (style === 'badge') {
    return (
      <div className={`section-title inline-block ${spacing.headerGap}`}>
        <span
          className="text-[9pt] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded"
          style={{
            backgroundColor: `${theme.primaryColor}15`,
            color: theme.primaryColor,
            border: `1px solid ${theme.primaryColor}30`,
          }}
        >
          {title}
        </span>
      </div>
    )
  }

  if (style === 'minimal') {
    return (
      <div className={`section-title ${spacing.headerGap}`}>
        <h2
          className="text-[10.5pt] font-bold tracking-wider uppercase"
          style={{ color: theme.primaryColor }}
        >
          {title}
        </h2>
      </div>
    )
  }

  return (
    <div
      className={`section-title flex items-center gap-2 ${spacing.headerGap} border-b pb-0.5`}
      style={{ borderColor: theme.showDividers ? `${theme.primaryColor}40` : 'transparent' }}
    >
      <h2
        className="text-[10.5pt] font-bold tracking-wider uppercase"
        style={{ color: theme.primaryColor }}
      >
        {title}
      </h2>
    </div>
  )
}

const CustomContent: React.FC<{
  sec: CustomSectionItem
  spacing: SpacingClasses
  compact?: boolean
}> = ({ sec, spacing, compact = false }) => {
  const textSize = compact ? 'text-[8.5pt]' : ''
  if (sec.asList) {
    const seen = new Map<string, number>()
    const items = sec.content
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/^[•\-*]\s*/, ''))
      .filter(Boolean)
      .map((line) => {
        const count = seen.get(line) ?? 0
        seen.set(line, count + 1)
        return { key: `${sec.id}-${line}-${count}`, text: line }
      })

    return (
      <ul className={`list-disc list-outside pl-4 text-slate-700 ${textSize} ${spacing.bulletGap}`}>
        {items.map((item) => (
          <li key={item.key} className="pl-1 leading-snug">
            {item.text}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      className={`text-slate-700 leading-snug whitespace-pre-line ${textSize} ${compact ? '' : 'pl-1'}`}
    >
      {sec.content}
    </div>
  )
}

const BulletList: React.FC<{ bullets: BulletItem[]; spacing: SpacingClasses }> = ({
  bullets,
  spacing,
}) =>
  bullets.length > 0 ? (
    <ul className={`list-disc list-outside pl-4 text-slate-700 ${spacing.bulletGap}`}>
      {bullets.map((bullet) => (
        <li key={bullet.id} className="pl-1 leading-snug">
          {bullet.text}
        </li>
      ))}
    </ul>
  ) : null

export const PreviewTemplates: React.FC<PreviewTemplatesProps> = ({ data, theme, spacing }) => {
  const { personalInfo, summary, skillCategories, experiences, education, customSections, sections } =
    data

  const showSummary = !sections.summary.hidden && !!summary
  const showSkills = !sections.skills.hidden && skillCategories.length > 0
  const showExperience = !sections.experience.hidden && experiences.length > 0
  const showEducation = !sections.education.hidden && education.length > 0
  const visibleCustomSections = customSections.filter((sec) => !sec.hidden)
  const sectionOrder = getSectionOrder(data)

  const renderOrdered = (
    blocks: Record<OrderableSectionKey, React.ReactNode>,
    subset?: readonly OrderableSectionKey[]
  ) => {
    const keys = subset ? sectionOrder.filter((k) => subset.includes(k)) : sectionOrder
    return keys.map((key) => <React.Fragment key={key}>{blocks[key]}</React.Fragment>)
  }

  const buildStandardBlocks = (
    experienceNode: React.ReactNode,
    options: {
      summaryVariant?: TitleVariant
      skillsVariant?: TitleVariant
      educationVariant?: TitleVariant
      justifySummary?: boolean
      compactSide?: boolean
      noSectionGap?: boolean
    } = {}
  ): Record<OrderableSectionKey, React.ReactNode> => {
    const gap = options.noSectionGap ? '' : spacing.sectionGap
    const justifyClass = options.justifySummary === false ? '' : 'text-justify '

    return {
      summary: showSummary && (
        <section className={`${gap} page-break-avoid`.trim()}>
          <SectionTitle
            title={getSectionTitle(data, 'summary', options.summaryVariant ?? 'full')}
            theme={theme}
            spacing={spacing}
          />
          <p className={`${justifyClass}text-slate-700 leading-normal`}>{summary}</p>
        </section>
      ),
      skills: showSkills && (
        <section className={`${gap} page-break-avoid`.trim()}>
          <SectionTitle
            title={getSectionTitle(data, 'skills', options.skillsVariant ?? 'full')}
            theme={theme}
            spacing={spacing}
          />
          <PreviewSkills skillCategories={skillCategories} theme={theme} spacing={spacing} />
        </section>
      ),
      experience: showExperience && experienceNode,
      education: showEducation && (
        <section className={`${gap} page-break-avoid`.trim()}>
          <SectionTitle
            title={getSectionTitle(data, 'education', options.educationVariant ?? 'full')}
            theme={theme}
            spacing={spacing}
          />
          <PreviewEducation
            education={education}
            theme={theme}
            isSidebar={options.compactSide}
          />
        </section>
      ),
      custom: visibleCustomSections.map((sec) => (
        <section key={sec.id} className={`${gap} page-break-avoid`.trim()}>
          <SectionTitle title={sec.title} theme={theme} spacing={spacing} />
          <CustomContent sec={sec} spacing={spacing} compact={options.compactSide} />
        </section>
      )),
    }
  }

  const renderClassic = () => {
    const experienceNode = (
      <section className={spacing.sectionGap}>
        <SectionTitle
          title={getSectionTitle(data, 'experience')}
          theme={theme}
          spacing={spacing}
        />
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="page-break-avoid">
              <div className="text-slate-900 leading-snug mb-1">
                <span className="font-bold text-[10pt]">{exp.role}</span>
                <span className="text-slate-400 mx-1.5 font-normal">|</span>
                <span className="font-semibold text-slate-800">{exp.company}</span>
                <span className="text-slate-600 text-[9pt] ml-1">({exp.period})</span>
              </div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    return (
      <>
        <PreviewHeader personalInfo={personalInfo} theme={theme} spacing={spacing} variant="classic" />
        {renderOrdered(buildStandardBlocks(experienceNode))}
      </>
    )
  }

  const renderSidebar = () => {
    const experienceNode = (
      <section className={spacing.sectionGap}>
        <SectionTitle
          title={getSectionTitle(data, 'experience')}
          theme={theme}
          spacing={spacing}
        />
        <div className="space-y-3.5">
          {experiences.map((exp) => (
            <div key={exp.id} className="page-break-avoid">
              <div className="text-slate-900 leading-snug mb-1">
                <span className="font-bold text-[10pt]">{exp.role}</span>
                <div className="text-slate-600 text-[9pt]">
                  <span className="font-medium text-slate-800">{exp.company}</span>
                  <span className="text-slate-400 mx-1">•</span>
                  <span>{exp.period}</span>
                </div>
              </div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    const blocks: Record<OrderableSectionKey, React.ReactNode> = {
      ...buildStandardBlocks(experienceNode, {
        skillsVariant: 'short',
        educationVariant: 'short',
        compactSide: true,
        noSectionGap: true,
      }),
      summary: showSummary && (
        <section className={`${spacing.sectionGap} page-break-avoid`}>
          <SectionTitle
            title={getSectionTitle(data, 'summary')}
            theme={theme}
            spacing={spacing}
          />
          <p className="text-justify text-slate-700 leading-normal">{summary}</p>
        </section>
      ),
    }

    return (
      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-4 border-r border-slate-100 pr-4 space-y-4">
          {personalInfo.photo && theme.showPhoto !== false && (
            <div className="flex justify-center">
              <PreviewPhoto personalInfo={personalInfo} theme={theme} scale={1.25} />
            </div>
          )}
          <div>
            <SectionTitle
              title={getSectionTitle(data, 'contact', 'short')}
              theme={theme}
              spacing={spacing}
            />
            <PreviewContacts personalInfo={personalInfo} theme={theme} orientation="stacked" />
          </div>
          {renderOrdered(blocks, ['skills', 'education', 'custom'])}
        </div>

        <div className="col-span-8 pl-1">
          <PreviewHeader
            personalInfo={personalInfo}
            theme={theme}
            spacing={spacing}
            variant="sidebar"
          />
          {renderOrdered(blocks, ['summary', 'experience'])}
        </div>
      </div>
    )
  }

  const renderBanner = () => {
    const experienceNode = (
      <section className={spacing.sectionGap}>
        <SectionTitle
          title={getSectionTitle(data, 'experience')}
          theme={theme}
          spacing={spacing}
        />
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="page-break-avoid">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                <span className="font-bold text-[10pt] text-slate-900">
                  {exp.role}{' '}
                  <span className="font-semibold text-slate-600">— {exp.company}</span>
                </span>
                <span
                  className="text-[8.5pt] font-semibold shrink-0"
                  style={{ color: theme.primaryColor }}
                >
                  {exp.period}
                </span>
              </div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    return (
      <>
        <PreviewHeader personalInfo={personalInfo} theme={theme} spacing={spacing} variant="banner" />
        {renderOrdered(buildStandardBlocks(experienceNode))}
      </>
    )
  }

  const renderEditorial = () => {
    const experienceNode = (
      <section>
        <SectionTitle
          title={getSectionTitle(data, 'experience')}
          theme={theme}
          spacing={spacing}
        />
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="page-break-avoid">
              <div className="text-slate-900 leading-snug mb-1">
                <span className="font-bold text-[10pt]">{exp.role}</span>
                <div className="text-[8.5pt] text-slate-600">
                  <span className="font-semibold text-slate-800">{exp.company}</span>
                  <span className="text-slate-400 mx-1">•</span>
                  <span>{exp.period}</span>
                </div>
              </div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    const blocks = buildStandardBlocks(experienceNode, {
      skillsVariant: 'short',
      educationVariant: 'short',
      compactSide: true,
      noSectionGap: true,
    })

    return (
      <>
        <PreviewHeader
          personalInfo={personalInfo}
          theme={theme}
          spacing={spacing}
          variant="editorial"
        />
        <div className="grid grid-cols-12 gap-6 items-start">
          <div className="col-span-7 space-y-4">
            {renderOrdered(blocks, ['summary', 'experience'])}
          </div>
          <div className="col-span-5 space-y-4 pl-2 border-l border-slate-100">
            {renderOrdered(blocks, ['skills', 'education', 'custom'])}
          </div>
        </div>
      </>
    )
  }

  const renderTimeline = () => {
    const experienceNode = (
      <section className={spacing.sectionGap}>
        <SectionTitle
          title={getSectionTitle(data, 'experience')}
          theme={theme}
          spacing={spacing}
        />
        <div
          className="relative pl-4 ml-1.5 border-l-2 space-y-3.5"
          style={{ borderColor: `${theme.primaryColor}35` }}
        >
          {experiences.map((exp) => (
            <div key={exp.id} className="relative page-break-avoid">
              <span
                aria-hidden="true"
                className="absolute -left-5.25 top-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                style={{ backgroundColor: theme.primaryColor }}
              />
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                <span className="font-bold text-[10pt] text-slate-900">
                  {exp.role} <span className="font-semibold text-slate-600">| {exp.company}</span>
                </span>
                <span className="text-[8.5pt] font-semibold text-slate-500 shrink-0">
                  {exp.period}
                </span>
              </div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    const blocks: Record<OrderableSectionKey, React.ReactNode> = {
      ...buildStandardBlocks(experienceNode),
      education: showEducation && (
        <section className={`${spacing.sectionGap} page-break-avoid`}>
          <SectionTitle
            title={getSectionTitle(data, 'education')}
            theme={theme}
            spacing={spacing}
          />
          <div
            className="relative pl-4 ml-1.5 border-l-2 space-y-2.5"
            style={{ borderColor: `${theme.primaryColor}35` }}
          >
            {education.map((edu) => (
              <div key={edu.id} className="relative page-break-avoid">
                <span
                  aria-hidden="true"
                  className="absolute -left-5.25 top-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: theme.primaryColor }}
                />
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
                  <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                    {edu.degree}
                  </span>
                  <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0">
                    {edu.period}
                  </span>
                </div>
                {edu.institution && (
                  <div className="text-[9pt] text-slate-600 leading-snug mt-0.5">
                    {edu.institution}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ),
    }

    return (
      <>
        <PreviewHeader personalInfo={personalInfo} theme={theme} spacing={spacing} variant="classic" />
        {renderOrdered(blocks)}
      </>
    )
  }

  const renderMinimal = () => {
    const experienceNode = (
      <section className={spacing.sectionGap}>
        <SectionTitle
          title={getSectionTitle(data, 'experience', 'short')}
          theme={theme}
          spacing={spacing}
        />
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="page-break-avoid">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                <span className="font-bold text-[10pt] text-slate-900">{exp.role}</span>
                <span className="text-[8.5pt] font-mono text-slate-500">{exp.period}</span>
              </div>
              <div className="text-[9pt] font-medium text-slate-700 mb-1">{exp.company}</div>
              <BulletList bullets={exp.bullets} spacing={spacing} />
            </div>
          ))}
        </div>
      </section>
    )

    const blocks = buildStandardBlocks(experienceNode, {
      summaryVariant: 'short',
      educationVariant: 'short',
      justifySummary: false,
    })

    return (
      <>
        <PreviewHeader personalInfo={personalInfo} theme={theme} spacing={spacing} variant="minimal" />
        {renderOrdered(blocks)}
      </>
    )
  }

  const renderers: Record<LayoutTemplate, () => React.ReactNode> = {
    classic: renderClassic,
    sidebar: renderSidebar,
    banner: renderBanner,
    editorial: renderEditorial,
    timeline: renderTimeline,
    minimal: renderMinimal,
  }

  return <>{(renderers[theme.layoutTemplate] ?? renderClassic)()}</>
}
