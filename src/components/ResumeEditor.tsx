import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Code2,
  FileJson,
  FileText,
  GraduationCap,
  Layers,
  Palette,
  Sparkles,
  User,
} from "lucide-react";
import React, { useState } from "react";
import { DEFAULT_SECTION_ORDER } from "../data/sectionTitles";
import type { OrderableSectionKey, ResumeData } from "../types/resume";
import { moveItem } from "../utils/resume";
import { CustomTab, EducationTab } from "./editor/EducationTab";
import { ExperienceTab } from "./editor/ExperienceTab";
import { JsonTab } from "./editor/JsonTab";
import { PersonalTab, SummaryTab } from "./editor/PersonalTab";
import { SectionsTab } from "./editor/SectionsTab";
import { SkillsTab } from "./editor/SkillsTab";
import { ThemeTab } from "./editor/ThemeTab";

interface ResumeEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
}

type SectionId =
  | "personal"
  | OrderableSectionKey
  | "sections"
  | "theme"
  | "json";

interface SectionDef {
  id: SectionId;
  label: string;
  icon: React.ReactNode;
  badgeClass: string;
  orderable?: boolean;
  render: (
    data: ResumeData,
    onChange: (d: ResumeData) => void,
  ) => React.ReactNode;
}

const PERSONAL_SECTION: SectionDef = {
  id: "personal",
  label: "Contato & Foto",
  icon: <User className="w-4 h-4" />,
  badgeClass: "bg-violet-100 text-violet-700 border-violet-200",
  render: (data, onChange) => <PersonalTab data={data} onChange={onChange} />,
};

const ORDERABLE_DEFS: Record<OrderableSectionKey, SectionDef> = {
  summary: {
    id: "summary",
    label: "Resumo Profissional",
    icon: <FileText className="w-4 h-4" />,
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
    orderable: true,
    render: (data, onChange) => <SummaryTab data={data} onChange={onChange} />,
  },
  skills: {
    id: "skills",
    label: "Habilidades Técnicas",
    icon: <Code2 className="w-4 h-4" />,
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200",
    orderable: true,
    render: (data, onChange) => <SkillsTab data={data} onChange={onChange} />,
  },
  experience: {
    id: "experience",
    label: "Experiência Profissional",
    icon: <Briefcase className="w-4 h-4" />,
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    orderable: true,
    render: (data, onChange) => (
      <ExperienceTab data={data} onChange={onChange} />
    ),
  },
  education: {
    id: "education",
    label: "Formação Acadêmica",
    icon: <GraduationCap className="w-4 h-4" />,
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200",
    orderable: true,
    render: (data, onChange) => (
      <EducationTab data={data} onChange={onChange} />
    ),
  },
  custom: {
    id: "custom",
    label: "Seções Extras",
    icon: <Sparkles className="w-4 h-4" />,
    badgeClass: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
    orderable: true,
    render: (data, onChange) => <CustomTab data={data} onChange={onChange} />,
  },
};

const UTILITY_SECTIONS: SectionDef[] = [
  {
    id: "sections",
    label: "Seções & Idioma",
    icon: <Layers className="w-4 h-4" />,
    badgeClass: "bg-teal-100 text-teal-700 border-teal-200",
    render: (data, onChange) => <SectionsTab data={data} onChange={onChange} />,
  },
  {
    id: "theme",
    label: "Aparência & Modelos",
    icon: <Palette className="w-4 h-4" />,
    badgeClass: "bg-indigo-100 text-indigo-700 border-indigo-200",
    render: (data, onChange) => <ThemeTab data={data} onChange={onChange} />,
  },
  {
    id: "json",
    label: "JSON (Colar / Editar / Importar)",
    icon: <FileJson className="w-4 h-4" />,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    render: (data, onChange) => <JsonTab data={data} onChange={onChange} />,
  },
];

const ALL_IDS: SectionId[] = [
  "personal",
  ...DEFAULT_SECTION_ORDER,
  "sections",
  "theme",
  "json",
];

const createOpenMap = (open: boolean) =>
  Object.fromEntries(ALL_IDS.map((id) => [id, open])) as Record<
    SectionId,
    boolean
  >;

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  data,
  onChange,
}) => {
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>(
    () => createOpenMap(false),
  );

  const order =
    data.sectionOrder?.length === DEFAULT_SECTION_ORDER.length
      ? data.sectionOrder
      : [...DEFAULT_SECTION_ORDER];

  const orderedSections: SectionDef[] = [
    PERSONAL_SECTION,
    ...order.map((key) => ORDERABLE_DEFS[key]),
    ...UTILITY_SECTIONS,
  ];

  const moveSection = (key: OrderableSectionKey, direction: -1 | 1) => {
    const idx = order.indexOf(key);
    if (idx === -1) return;
    onChange({ ...data, sectionOrder: moveItem(order, idx, direction) });
  };

  const toggle = (id: SectionId) =>
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const allOpen = ALL_IDS.every((id) => openSections[id]);
  const setAll = (open: boolean) => setOpenSections(createOpenMap(open));

  const moveBtnClass =
    "p-1.5 rounded-lg text-slate-400 hover:text-violet-700 dark:hover:text-white hover:bg-violet-100/80 dark:hover:bg-slate-700 disabled:opacity-25 disabled:cursor-not-allowed transition-colors";

  return (
    <div className="space-y-4 text-slate-800 dark:text-slate-200">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Seções do currículo ({orderedSections.length})
        </span>
        <button
          type="button"
          onClick={() => setAll(!allOpen)}
          className="text-xs font-medium text-violet-700 dark:text-violet-300 hover:text-violet-900 dark:hover:text-white bg-violet-100/70 dark:bg-violet-500/20 hover:bg-violet-100 dark:hover:bg-violet-500/30 px-2.5 py-1 rounded-lg border border-violet-200 dark:border-violet-500/30 transition-colors"
        >
          {allOpen ? "Recolher tudo" : "Expandir tudo"}
        </button>
      </div>

      {orderedSections.map((sec) => {
        const isOpen = openSections[sec.id];
        const bodyId = `fieldset-body-${sec.id}`;
        const orderIndex = sec.orderable
          ? order.indexOf(sec.id as OrderableSectionKey)
          : -1;

        return (
          <fieldset
            key={sec.id}
            className="bg-white/95 dark:bg-slate-900/95 border border-violet-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
          >
            <legend className="sr-only">{sec.label}</legend>
            <div className="flex items-center pr-2 bg-linear-to-r from-violet-50/70 via-white to-rose-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70 hover:from-violet-50 hover:to-rose-50/70 dark:hover:from-slate-800 dark:hover:to-slate-800 transition-colors">
              <button
                type="button"
                onClick={() => toggle(sec.id)}
                aria-expanded={isOpen}
                aria-controls={bodyId}
                className="flex-1 min-w-0 flex items-center justify-between gap-3 pl-4 pr-2 py-3 text-left"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${sec.badgeClass}`}
                  >
                    {sec.icon}
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                    {sec.label}
                  </span>
                </span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                )}
              </button>

              {sec.orderable && (
                <div className="flex items-center gap-0.5 pl-1 border-l border-violet-200/60 dark:border-slate-700/80 shrink-0">
                  <button
                    type="button"
                    disabled={orderIndex <= 0}
                    onClick={() =>
                      moveSection(sec.id as OrderableSectionKey, -1)
                    }
                    className={moveBtnClass}
                    title="Mover seção para cima"
                    aria-label={`Mover seção ${sec.label} para cima`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={orderIndex >= order.length - 1}
                    onClick={() =>
                      moveSection(sec.id as OrderableSectionKey, 1)
                    }
                    className={moveBtnClass}
                    title="Mover seção para baixo"
                    aria-label={`Mover seção ${sec.label} para baixo`}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {(isOpen || sec.id === "json") && (
              <div
                id={bodyId}
                hidden={!isOpen}
                className={
                  isOpen
                    ? "p-4 sm:p-5 border-t border-violet-100 dark:border-slate-800"
                    : "hidden"
                }
              >
                {sec.render(data, onChange)}
              </div>
            )}
          </fieldset>
        );
      })}
    </div>
  );
};
