import { ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { getSectionTitle } from "../data/sectionTitles";
import type { CustomSectionItem, ResumeData } from "../types/resume";

interface ResumePreviewProps {
  data: ResumeData;
  onPagesChange?: (pages: number) => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  onPagesChange,
}) => {
  const {
    personalInfo,
    summary,
    skillCategories,
    experiences,
    education,
    customSections,
    sections,
    theme,
  } = data;

  const paperRef = useRef<HTMLDivElement>(null);
  const [pageMetrics, setPageMetrics] = useState({ pages: 1, pageHeightPx: 0 });

  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;

    const measure = () => {
      // 210mm ≈ 794px a 96dpi; abaixo de 700px o CSS mobile muda a largura para 100%
      if (el.clientWidth < 700) {
        setPageMetrics({ pages: 1, pageHeightPx: 0 });
        onPagesChange?.(1);
        return;
      }
      const a4HeightPx = el.clientWidth * (297 / 210);
      const pages = Math.max(1, Math.ceil((el.scrollHeight - 4) / a4HeightPx));
      setPageMetrics({ pages, pageHeightPx: a4HeightPx });
      onPagesChange?.(pages);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [onPagesChange, data]);

  const renderPageBreakOverlays = () => {
    if (pageMetrics.pages <= 1 || pageMetrics.pageHeightPx <= 0) return null;
    const breaks = Array.from(
      { length: pageMetrics.pages - 1 },
      (_, i) => i + 1,
    );
    return breaks.map((pageIndex) => (
      <div
        key={`page-break-${pageIndex}`}
        aria-hidden="true"
        className="no-print pointer-events-none absolute left-0 right-0 z-20 flex items-center justify-center"
        style={{
          top: `${pageIndex * pageMetrics.pageHeightPx}px`,
          transform: "translateY(-50%)",
          height: "24px",
          background:
            "linear-gradient(to bottom, rgba(245, 243, 255, 0.92), rgba(237, 233, 254, 0.98), rgba(245, 243, 255, 0.92))",
          borderTop: "1px dashed rgba(139, 92, 246, 0.45)",
          borderBottom: "1px dashed rgba(139, 92, 246, 0.45)",
          boxShadow: "inset 0 2px 6px rgba(109, 40, 217, 0.08)",
        }}
      >
        <span className="px-3 py-0.5 rounded-full bg-white/95 border border-violet-200 text-[10px] font-semibold text-violet-700 shadow-xs">
          Quebra de página • Página {pageIndex} → {pageIndex + 1}
        </span>
      </div>
    ));
  };

  const showSummary = !sections.summary.hidden && !!summary;
  const showSkills = !sections.skills.hidden && skillCategories.length > 0;
  const showExperience = !sections.experience.hidden && experiences.length > 0;
  const showEducation = !sections.education.hidden && education.length > 0;
  const visibleCustomSections = customSections.filter((sec) => !sec.hidden);

  const spacingClasses = {
    compact: {
      sectionGap: "mb-3",
      headerGap: "mb-1.5",
      bulletGap: "space-y-0.5",
      lineHeight: "leading-tight",
      headerMargin: "mb-2.5",
    },
    normal: {
      sectionGap: "mb-4",
      headerGap: "mb-2",
      bulletGap: "space-y-1",
      lineHeight: "leading-relaxed",
      headerMargin: "mb-4",
    },
    spacious: {
      sectionGap: "mb-5",
      headerGap: "mb-2.5",
      bulletGap: "space-y-1.5",
      lineHeight: "leading-normal",
      headerMargin: "mb-5",
    },
  }[theme.density || "normal"];

  const fontStyle = {
    sans: 'font-["Inter",sans-serif]',
    roboto: 'font-["Roboto",sans-serif]',
    outfit: 'font-["Outfit",sans-serif]',
    serif: 'font-["Merriweather",serif]',
    mono: 'font-["JetBrains_Mono",monospace]',
  }[theme.fontFamily || "sans"];

  const fontSizeClass = {
    compact: "text-[9pt]",
    base: "text-[9.5pt]",
    large: "text-[10.5pt]",
  }[theme.fontSize || "base"];

  const hasPhoto = !!personalInfo.photo && theme.showPhoto !== false;
  const photoSizeMm = { xs: 18, small: 22, medium: 28, large: 34 }[
    theme.photoSize || "medium"
  ];
  const photoRadius = { circle: "9999px", rounded: "14%", square: "3px" }[
    theme.photoShape || "circle"
  ];

  const headerNameClass = {
    small: "text-[19pt]",
    normal: "text-[23pt]",
    large: "text-[27pt]",
  }[theme.headerNameSize || "normal"];

  const headerRoleClass = {
    small: "text-[9.5pt]",
    normal: "text-[11pt]",
    large: "text-[12.5pt]",
  }[theme.headerNameSize || "normal"];

  const contactTextClass = {
    small: "text-[7.5pt]",
    normal: "text-[8.5pt]",
    large: "text-[9.5pt]",
  }[theme.contactFontSize || "normal"];

  const renderCustomContent = (sec: CustomSectionItem, compact = false) => {
    const textSize = compact ? "text-[8.5pt]" : "";
    if (sec.asList) {
      const seen = new Map<string, number>();
      const items = sec.content
        .split(/\r?\n/)
        .map((line) => line.trim().replace(/^[•\-*]\s*/, ""))
        .filter(Boolean)
        .map((line) => {
          const count = seen.get(line) ?? 0;
          seen.set(line, count + 1);
          return { key: `${sec.id}-${line}-${count}`, text: line };
        });

      return (
        <ul
          className={`list-disc list-outside pl-4 text-slate-700 ${textSize} ${spacingClasses.bulletGap}`}
        >
          {items.map((item) => (
            <li key={item.key} className="pl-1 leading-snug">
              {item.text}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <div
        className={`text-slate-700 leading-snug whitespace-pre-line ${textSize} ${compact ? "" : "pl-1"}`}
      >
        {sec.content}
      </div>
    );
  };

  const renderPhoto = (scale = 1, extraClass = "") =>
    hasPhoto ? (
      <img
        src={personalInfo.photo}
        alt={
          personalInfo.fullName
            ? `Foto de ${personalInfo.fullName}`
            : "Foto de perfil"
        }
        className={`resume-photo object-cover shrink-0 ${extraClass}`}
        style={{
          width: `${photoSizeMm * scale}mm`,
          height: `${photoSizeMm * scale}mm`,
          borderRadius: photoRadius,
          border: `2px solid ${theme.primaryColor}33`,
        }}
      />
    ) : null;

  const renderSectionTitle = (title: string) => {
    const style = theme.sectionTitleStyle || "line";

    if (style === "accent-bar") {
      return (
        <div
          className={`section-title flex items-center ${spacingClasses.headerGap} border-l-3.5 pl-2 py-0.5`}
          style={{ borderColor: theme.primaryColor }}
        >
          <h2
            className="text-[10.5pt] font-bold tracking-wider uppercase"
            style={{ color: theme.primaryColor }}
          >
            {title}
          </h2>
        </div>
      );
    }

    if (style === "badge") {
      return (
        <div
          className={`section-title inline-block ${spacingClasses.headerGap}`}
        >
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
      );
    }

    if (style === "minimal") {
      return (
        <div className={`section-title ${spacingClasses.headerGap}`}>
          <h2
            className="text-[10.5pt] font-bold tracking-wider uppercase"
            style={{ color: theme.primaryColor }}
          >
            {title}
          </h2>
        </div>
      );
    }

    return (
      <div
        className={`section-title flex items-center gap-2 ${spacingClasses.headerGap} border-b pb-0.5`}
        style={{
          borderColor: theme.showDividers
            ? `${theme.primaryColor}40`
            : "transparent",
        }}
      >
        <h2
          className="text-[10.5pt] font-bold tracking-wider uppercase"
          style={{ color: theme.primaryColor }}
        >
          {title}
        </h2>
      </div>
    );
  };

  const renderContacts = (
    orientation: "inline" | "stacked" = "inline",
    justify: "center" | "start" = "center",
  ) => {
    const withIcons = theme.showContactIcons;

    if (orientation === "stacked") {
      return (
        <div className={`space-y-1.5 ${contactTextClass} text-slate-600`}>
          {personalInfo.location && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <MapPin
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <span>{personalInfo.location}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <Phone
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <span>{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.email && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <Mail
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={`mailto:${personalInfo.email}`}
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium break-all"
              >
                {personalInfo.email}
              </a>
            </div>
          )}
          {personalInfo.linkedinUrl && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <ExternalLink
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.linkedinLabel || "LinkedIn"}
              </a>
            </div>
          )}
          {personalInfo.githubUrl && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <ExternalLink
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.githubUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.githubLabel || "GitHub"}
              </a>
            </div>
          )}
          {personalInfo.portfolioUrl && (
            <div className="flex items-center gap-2">
              {withIcons && (
                <Globe
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.portfolioLabel || "Portfólio"}
              </a>
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-wrap items-center ${
          justify === "center" ? "justify-center" : "justify-start"
        } gap-x-2.5 gap-y-1 ${contactTextClass} text-slate-600`}
      >
        {personalInfo.location && (
          <span className="inline-flex items-center gap-1">
            {withIcons && (
              <MapPin
                className="w-3 h-3"
                style={{ color: theme.primaryColor }}
              />
            )}
            {personalInfo.location}
          </span>
        )}

        {personalInfo.location && personalInfo.phone && !withIcons && (
          <span className="text-slate-300">|</span>
        )}
        {personalInfo.phone && (
          <span className="inline-flex items-center gap-1">
            {withIcons && (
              <Phone
                className="w-3 h-3"
                style={{ color: theme.primaryColor }}
              />
            )}
            {personalInfo.phone}
          </span>
        )}

        {(personalInfo.phone || personalInfo.location) &&
          personalInfo.email &&
          !withIcons && <span className="text-slate-300">|</span>}
        {personalInfo.email && (
          <span className="inline-flex items-center gap-1">
            {withIcons && (
              <Mail className="w-3 h-3" style={{ color: theme.primaryColor }} />
            )}
            <a
              href={`mailto:${personalInfo.email}`}
              style={{ color: theme.primaryColor }}
              className="hover:underline font-medium"
            >
              {personalInfo.email}
            </a>
          </span>
        )}

        {personalInfo.linkedinUrl && (
          <>
            {!withIcons && <span className="text-slate-300">|</span>}
            <span className="inline-flex items-center gap-1">
              {withIcons && (
                <ExternalLink
                  className="w-3 h-3"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.linkedinLabel || "LinkedIn"}
              </a>
            </span>
          </>
        )}

        {personalInfo.githubUrl && (
          <>
            {!withIcons && <span className="text-slate-300">|</span>}
            <span className="inline-flex items-center gap-1">
              {withIcons && (
                <ExternalLink
                  className="w-3 h-3"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.githubUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.githubLabel || "GitHub"}
              </a>
            </span>
          </>
        )}

        {personalInfo.portfolioUrl && (
          <>
            {!withIcons && <span className="text-slate-300">|</span>}
            <span className="inline-flex items-center gap-1">
              {withIcons && (
                <Globe
                  className="w-3 h-3"
                  style={{ color: theme.primaryColor }}
                />
              )}
              <a
                href={personalInfo.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                style={{ color: theme.primaryColor }}
                className="hover:underline font-medium"
              >
                {personalInfo.portfolioLabel || "Portfólio"}
              </a>
            </span>
          </>
        )}
      </div>
    );
  };

  const renderSkills = () => {
    if (skillCategories.length === 0) return null;

    if (theme.skillsDisplayStyle === "tags") {
      return (
        <div className="space-y-2.5">
          {skillCategories.map((cat) => {
            const seen = new Map<string, number>();
            const tags = cat.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((label) => {
                const count = seen.get(label) ?? 0;
                seen.set(label, count + 1);
                return { key: `${cat.id}-${label}-${count}`, label };
              });
            return (
              <div key={cat.id} className="space-y-1">
                <span className="font-semibold text-slate-800 text-[9pt] block">
                  {cat.name}
                </span>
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
            );
          })}
        </div>
      );
    }

    if (theme.skillsDisplayStyle === "cards") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {skillCategories.map((item) => (
            <div
              key={item.id}
              className="p-2 rounded border border-slate-200/80 bg-slate-50/50"
            >
              <div className="font-bold text-[9pt] text-slate-900 mb-0.5">
                {item.name}
              </div>
              <div className="text-[8.5pt] text-slate-600 leading-snug">
                {item.skills}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (theme.skillsDisplayStyle === "bullets") {
      return (
        <ul
          className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
        >
          {skillCategories.map((item) => (
            <li key={item.id} className="pl-1 leading-snug">
              <strong className="font-semibold text-slate-900">
                {item.name}:
              </strong>{" "}
              <span>{item.skills}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <div className={`space-y-1.5 text-slate-700 ${spacingClasses.bulletGap}`}>
        {skillCategories.map((item) => (
          <div key={item.id} className="leading-snug text-[9.5pt]">
            <strong className="font-semibold text-slate-900">
              {item.name}:{" "}
            </strong>
            <span className="text-slate-700">{item.skills}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderEducation = (isSidebar = false) => {
    if (education.length === 0) return null;

    const style = theme.educationDisplayStyle || "standard";

    if (isSidebar) {
      return (
        <div className="space-y-2.5 text-[8.5pt]">
          {education.map((edu) => (
            <div key={edu.id} className="leading-snug">
              <div className="font-bold text-slate-900">{edu.degree}</div>
              <div className="text-slate-600">{edu.institution}</div>
              <div className="text-slate-400 text-[8pt] font-medium">
                {edu.period}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (style === "bordered") {
      return (
        <div className="space-y-2.5">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="pl-3 border-l-2 py-0.5 page-break-avoid"
              style={{ borderColor: theme.primaryColor }}
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
                <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                  {edu.degree}
                </span>
                <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 sm:text-right">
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
      );
    }

    if (style === "badge") {
      return (
        <div className="space-y-2.5">
          {education.map((edu) => (
            <div key={edu.id} className="page-break-avoid">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
                <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                  {edu.degree}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[8pt] font-semibold shrink-0 sm:text-right"
                  style={{
                    backgroundColor: `${theme.primaryColor}15`,
                    color: theme.primaryColor,
                  }}
                >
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
      );
    }

    return (
      <div className="space-y-2.5">
        {education.map((edu) => (
          <div key={edu.id} className="page-break-avoid">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-2">
              <span className="font-bold text-[9.5pt] text-slate-900 leading-snug">
                {edu.degree}
              </span>
              <span className="text-[8.5pt] font-semibold text-slate-600 shrink-0 sm:text-right">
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
    );
  };

  const renderClassicHeader = () => {
    const alignment = theme.headerAlignment || "center";

    if (alignment === "split") {
      return (
        <div
          className={`resume-header flex flex-row items-center justify-between gap-4 ${spacingClasses.headerMargin}`}
        >
          <div className="flex items-center gap-4 min-w-0">
            {renderPhoto()}
            <div className="min-w-0">
              <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}>
                {personalInfo.fullName || "Seu Nome Completo"}
              </h1>
              {personalInfo.roleTitle && (
                <p
                  className={`${headerRoleClass} font-semibold tracking-wide mb-1`}
                  style={{ color: theme.primaryColor }}
                >
                  {personalInfo.roleTitle}
                </p>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">{renderContacts("stacked")}</div>
        </div>
      );
    }

    if (alignment === "left") {
      return (
        <div
          className={`resume-header flex flex-row items-center gap-4 text-left ${spacingClasses.headerMargin}`}
        >
          {renderPhoto()}
          <div className="min-w-0 flex-1">
            <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}>
              {personalInfo.fullName || "Seu Nome Completo"}
            </h1>
            {personalInfo.roleTitle && (
              <p
                className={`${headerRoleClass} font-semibold tracking-wide mb-1`}
                style={{ color: theme.primaryColor }}
              >
                {personalInfo.roleTitle}
              </p>
            )}
            {renderContacts("inline", "start")}
          </div>
        </div>
      );
    }

    return (
      <div
        className={`resume-header text-center ${spacingClasses.headerMargin}`}
      >
        {hasPhoto && (
          <div className="flex justify-center mb-2">{renderPhoto()}</div>
        )}
        <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}>
          {personalInfo.fullName || "Seu Nome Completo"}
        </h1>
        {personalInfo.roleTitle && (
          <p
            className={`${headerRoleClass} font-semibold tracking-wide mb-1`}
            style={{ color: theme.primaryColor }}
          >
            {personalInfo.roleTitle}
          </p>
        )}
        {renderContacts("inline")}
      </div>
    );
  };

  const renderTemplateBody = () => {
    // ==========================================
    // TEMPLATE 1: CLASSIC (Executive Standard)
    // ==========================================
    if (theme.layoutTemplate === "classic" || !theme.layoutTemplate) {
      return (
        <>
          {renderClassicHeader()}

          {showSummary && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "summary"))}
              <p className="text-justify text-slate-700 leading-normal">
                {summary}
              </p>
            </section>
          )}

          {showSkills && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "skills"))}
              {renderSkills()}
            </section>
          )}

          {showExperience && (
            <section className={spacingClasses.sectionGap}>
              {renderSectionTitle(getSectionTitle(data, "experience"))}
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div key={exp.id} className="page-break-avoid">
                    <div className="text-slate-900 leading-snug mb-1">
                      <span className="font-bold text-[10pt]">{exp.role}</span>
                      <span className="text-slate-400 mx-1.5 font-normal">
                        |
                      </span>
                      <span className="font-semibold text-slate-800">
                        {exp.company}
                      </span>
                      <span className="text-slate-600 text-[9pt] ml-1">
                        ({exp.period})
                      </span>
                    </div>
                    {exp.bullets.length > 0 && (
                      <ul
                        className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                      >
                        {exp.bullets.map((bullet) => (
                          <li key={bullet.id} className="pl-1 leading-snug">
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {showEducation && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "education"))}
              {renderEducation()}
            </section>
          )}

          {visibleCustomSections.map((sec) => (
            <section
              key={sec.id}
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(sec.title)}
              {renderCustomContent(sec)}
            </section>
          ))}
        </>
      );
    }

    // ==========================================
    // TEMPLATE 2: SIDEBAR (Two-Column Modern Layout)
    // ==========================================
    if (theme.layoutTemplate === "sidebar") {
      return (
        <div className="grid grid-cols-12 gap-6 items-start">
          <div className="col-span-4 border-r border-slate-100 pr-4 space-y-4">
            {hasPhoto && (
              <div className="flex justify-center">{renderPhoto(1.25)}</div>
            )}

            <div>
              {renderSectionTitle(getSectionTitle(data, "contact", "short"))}
              {renderContacts("stacked")}
            </div>

            {showSkills && (
              <div>
                {renderSectionTitle(getSectionTitle(data, "skills", "short"))}
                {renderSkills()}
              </div>
            )}

            {showEducation && (
              <div>
                {renderSectionTitle(
                  getSectionTitle(data, "education", "short"),
                )}
                {renderEducation(true)}
              </div>
            )}

            {visibleCustomSections.map((sec) => (
              <div key={sec.id}>
                {renderSectionTitle(sec.title)}
                {renderCustomContent(sec, true)}
              </div>
            ))}
          </div>

          <div className="col-span-8 pl-1">
            <div
              className={`resume-header text-left ${spacingClasses.headerMargin} border-b pb-3 border-slate-100`}
            >
              <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 leading-tight`}>
                {personalInfo.fullName || "Seu Nome Completo"}
              </h1>
              {personalInfo.roleTitle && (
                <p
                  className={`${headerRoleClass} font-bold tracking-wide mt-0.5`}
                  style={{ color: theme.primaryColor }}
                >
                  {personalInfo.roleTitle}
                </p>
              )}
            </div>

            {showSummary && (
              <section
                className={`${spacingClasses.sectionGap} page-break-avoid`}
              >
                {renderSectionTitle(getSectionTitle(data, "summary"))}
                <p className="text-justify text-slate-700 leading-normal">
                  {summary}
                </p>
              </section>
            )}

            {showExperience && (
              <section className={spacingClasses.sectionGap}>
                {renderSectionTitle(getSectionTitle(data, "experience"))}
                <div className="space-y-3.5">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="page-break-avoid">
                      <div className="text-slate-900 leading-snug mb-1">
                        <span className="font-bold text-[10pt]">
                          {exp.role}
                        </span>
                        <div className="text-slate-600 text-[9pt]">
                          <span className="font-medium text-slate-800">
                            {exp.company}
                          </span>
                          <span className="text-slate-400 mx-1">•</span>
                          <span>{exp.period}</span>
                        </div>
                      </div>
                      {exp.bullets.length > 0 && (
                        <ul
                          className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                        >
                          {exp.bullets.map((bullet) => (
                            <li key={bullet.id} className="pl-1 leading-snug">
                              {bullet.text}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      );
    }

    // ==========================================
    // TEMPLATE 4: BANNER (Soft Pastel Header Band)
    // ==========================================
    if (theme.layoutTemplate === "banner") {
      return (
        <>
          <div
            className={`resume-header flex flex-row items-center gap-4 rounded-xl p-4 border ${spacingClasses.headerMargin}`}
            style={{
              backgroundColor: `${theme.primaryColor}12`,
              borderColor: `${theme.primaryColor}35`,
            }}
          >
            {renderPhoto(1.05)}
            <div className="min-w-0 flex-1">
              <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 mb-0.5 leading-tight`}>
                {personalInfo.fullName || "Seu Nome Completo"}
              </h1>
              {personalInfo.roleTitle && (
                <p
                  className={`${headerRoleClass} font-semibold tracking-wide mb-1.5`}
                  style={{ color: theme.primaryColor }}
                >
                  {personalInfo.roleTitle}
                </p>
              )}
              {renderContacts("inline", "start")}
            </div>
          </div>

          {showSummary && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "summary"))}
              <p className="text-justify text-slate-700 leading-normal">
                {summary}
              </p>
            </section>
          )}

          {showExperience && (
            <section className={spacingClasses.sectionGap}>
              {renderSectionTitle(getSectionTitle(data, "experience"))}
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div key={exp.id} className="page-break-avoid">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                      <span className="font-bold text-[10pt] text-slate-900">
                        {exp.role}{" "}
                        <span className="font-semibold text-slate-600">
                          — {exp.company}
                        </span>
                      </span>
                      <span
                        className="text-[8.5pt] font-semibold shrink-0"
                        style={{ color: theme.primaryColor }}
                      >
                        {exp.period}
                      </span>
                    </div>
                    {exp.bullets.length > 0 && (
                      <ul
                        className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                      >
                        {exp.bullets.map((bullet) => (
                          <li key={bullet.id} className="pl-1 leading-snug">
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {showSkills && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "skills"))}
              {renderSkills()}
            </section>
          )}

          {showEducation && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "education"))}
              {renderEducation()}
            </section>
          )}

          {visibleCustomSections.map((sec) => (
            <section
              key={sec.id}
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(sec.title)}
              {renderCustomContent(sec)}
            </section>
          ))}
        </>
      );
    }

    // ==========================================
    // TEMPLATE 5: EDITORIAL (Full Header + 2 Balanced Columns)
    // ==========================================
    if (theme.layoutTemplate === "editorial") {
      return (
        <>
          <div
            className={`resume-header flex flex-row items-center justify-between gap-4 pb-3 border-b ${spacingClasses.headerMargin}`}
            style={{ borderColor: `${theme.primaryColor}35` }}
          >
            <div className="flex items-center gap-4 min-w-0 flex-1">
              {renderPhoto()}
              <div className="min-w-0 flex-1">
                <h1 className={`${headerNameClass} font-extrabold tracking-tight text-slate-900 leading-tight`}>
                  {personalInfo.fullName || "Seu Nome Completo"}
                </h1>
                {personalInfo.roleTitle && (
                  <p
                    className={`${headerRoleClass} font-semibold tracking-wide mb-1.5`}
                    style={{ color: theme.primaryColor }}
                  >
                    {personalInfo.roleTitle}
                  </p>
                )}
                {renderContacts("inline", "start")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 items-start">
            <div className="col-span-7 space-y-4">
              {showSummary && (
                <section className="page-break-avoid">
                  {renderSectionTitle(getSectionTitle(data, "summary"))}
                  <p className="text-justify text-slate-700 leading-normal">
                    {summary}
                  </p>
                </section>
              )}

              {showExperience && (
                <section>
                  {renderSectionTitle(getSectionTitle(data, "experience"))}
                  <div className="space-y-3">
                    {experiences.map((exp) => (
                      <div key={exp.id} className="page-break-avoid">
                        <div className="text-slate-900 leading-snug mb-1">
                          <span className="font-bold text-[10pt]">
                            {exp.role}
                          </span>
                          <div className="text-[8.5pt] text-slate-600">
                            <span className="font-semibold text-slate-800">
                              {exp.company}
                            </span>
                            <span className="text-slate-400 mx-1">•</span>
                            <span>{exp.period}</span>
                          </div>
                        </div>
                        {exp.bullets.length > 0 && (
                          <ul
                            className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                          >
                            {exp.bullets.map((bullet) => (
                              <li key={bullet.id} className="pl-1 leading-snug">
                                {bullet.text}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="col-span-5 space-y-4 pl-2 border-l border-slate-100">
              {showSkills && (
                <section className="page-break-avoid">
                  {renderSectionTitle(getSectionTitle(data, "skills", "short"))}
                  {renderSkills()}
                </section>
              )}

              {showEducation && (
                <section className="page-break-avoid">
                  {renderSectionTitle(
                    getSectionTitle(data, "education", "short"),
                  )}
                  {renderEducation(true)}
                </section>
              )}

              {visibleCustomSections.map((sec) => (
                <section key={sec.id} className="page-break-avoid">
                  {renderSectionTitle(sec.title)}
                  {renderCustomContent(sec, true)}
                </section>
              ))}
            </div>
          </div>
        </>
      );
    }

    // ==========================================
    // TEMPLATE 6: TIMELINE (Chronological Vertical Line)
    // ==========================================
    if (theme.layoutTemplate === "timeline") {
      return (
        <>
          {renderClassicHeader()}

          {showSummary && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "summary"))}
              <p className="text-justify text-slate-700 leading-normal">
                {summary}
              </p>
            </section>
          )}

          {showExperience && (
            <section className={spacingClasses.sectionGap}>
              {renderSectionTitle(getSectionTitle(data, "experience"))}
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
                        {exp.role}{" "}
                        <span className="font-semibold text-slate-600">
                          | {exp.company}
                        </span>
                      </span>
                      <span className="text-[8.5pt] font-semibold text-slate-500 shrink-0">
                        {exp.period}
                      </span>
                    </div>
                    {exp.bullets.length > 0 && (
                      <ul
                        className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                      >
                        {exp.bullets.map((bullet) => (
                          <li key={bullet.id} className="pl-1 leading-snug">
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {showEducation && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "education"))}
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
          )}

          {showSkills && (
            <section
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(getSectionTitle(data, "skills"))}
              {renderSkills()}
            </section>
          )}

          {visibleCustomSections.map((sec) => (
            <section
              key={sec.id}
              className={`${spacingClasses.sectionGap} page-break-avoid`}
            >
              {renderSectionTitle(sec.title)}
              {renderCustomContent(sec)}
            </section>
          ))}
        </>
      );
    }

    // ==========================================
    // TEMPLATE 3: MINIMAL (Tech Clean Minimalist)
    // ==========================================
    return (
      <>
        <div
          className={`resume-header flex flex-row items-center justify-between gap-4 text-left ${spacingClasses.headerMargin} pb-3 border-b-2`}
          style={{ borderColor: theme.primaryColor }}
        >
          <div className="min-w-0 flex-1">
            <h1 className={`${headerNameClass} font-black tracking-tight text-slate-950 mb-0.5 leading-none`}>
              {personalInfo.fullName || "Seu Nome Completo"}
            </h1>
            {personalInfo.roleTitle && (
              <p
                className={`${headerRoleClass} font-medium tracking-wider uppercase mb-2`}
                style={{ color: theme.primaryColor }}
              >
                {personalInfo.roleTitle}
              </p>
            )}
            <div>{renderContacts("inline", "start")}</div>
          </div>
          {renderPhoto()}
        </div>

        {showSummary && (
          <section className={`${spacingClasses.sectionGap} page-break-avoid`}>
            {renderSectionTitle(getSectionTitle(data, "summary", "short"))}
            <p className="text-slate-700 leading-normal">{summary}</p>
          </section>
        )}

        {showExperience && (
          <section className={spacingClasses.sectionGap}>
            {renderSectionTitle(getSectionTitle(data, "experience", "short"))}
            <div className="space-y-3">
              {experiences.map((exp) => (
                <div key={exp.id} className="page-break-avoid">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                    <span className="font-bold text-[10pt] text-slate-900">
                      {exp.role}
                    </span>
                    <span className="text-[8.5pt] font-mono text-slate-500">
                      {exp.period}
                    </span>
                  </div>
                  <div className="text-[9pt] font-medium text-slate-700 mb-1">
                    {exp.company}
                  </div>
                  {exp.bullets.length > 0 && (
                    <ul
                      className={`list-disc list-outside pl-4 text-slate-700 ${spacingClasses.bulletGap}`}
                    >
                      {exp.bullets.map((bullet) => (
                        <li key={bullet.id} className="pl-1 leading-snug">
                          {bullet.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {showSkills && (
          <section className={`${spacingClasses.sectionGap} page-break-avoid`}>
            {renderSectionTitle(getSectionTitle(data, "skills"))}
            {renderSkills()}
          </section>
        )}

        {showEducation && (
          <section className={`${spacingClasses.sectionGap} page-break-avoid`}>
            {renderSectionTitle(getSectionTitle(data, "education", "short"))}
            {renderEducation()}
          </section>
        )}

        {visibleCustomSections.map((sec) => (
          <section
            key={sec.id}
            className={`${spacingClasses.sectionGap} page-break-avoid`}
          >
            {renderSectionTitle(sec.title)}
            {renderCustomContent(sec)}
          </section>
        ))}
      </>
    );
  };

  return (
    <div
      ref={paperRef}
      id="resume-to-print"
      className={`resume-paper text-slate-800 ${fontStyle} ${fontSizeClass} ${spacingClasses.lineHeight} bg-white transition-all`}
    >
      {renderTemplateBody()}
      {renderPageBreakOverlays()}
    </div>
  );
};
