import { initialResume } from "../data/initialResume";
import { DEFAULT_SECTION_ORDER } from "../data/sectionTitles";
import {
  CURRENT_SCHEMA_VERSION,
  type BulletItem,
  type CustomSectionItem,
  type DensityChoice,
  type EducationDisplayStyle,
  type EducationItem,
  type ExperienceItem,
  type FontFamilyChoice,
  type FontSizeChoice,
  type HeaderAlignment,
  type LayoutTemplate,
  type OrderableSectionKey,
  type PersonalInfo,
  type PhotoShape,
  type PhotoSize,
  type ResumeData,
  type ScaleChoice,
  type SectionKey,
  type SectionSettings,
  type SectionTitleStyle,
  type SkillCategory,
  type SkillsDisplayStyle,
  type ThemeSettings,
} from "../types/resume";

/** Gera um id único para itens de listas. */
export function createId(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Move um item da lista para cima (-1) ou para baixo (+1). */
export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

const asString = (v: unknown, fallback = ""): string =>
  typeof v === "string" ? v : fallback;

const asBoolean = (v: unknown, fallback: boolean): boolean =>
  typeof v === "boolean" ? v : fallback;

const asId = (v: unknown): string =>
  typeof v === "string" && v ? v : createId();

function formatValue(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v === null) return "null";
  try {
    return JSON.stringify(v) ?? typeof v;
  } catch {
    return typeof v;
  }
}

function asEnum<T extends string>(
  v: unknown,
  allowed: readonly T[],
  fallback: T,
  fieldName?: string,
  warnings?: string[],
): T {
  if (typeof v === "string" && (allowed as readonly string[]).includes(v)) {
    return v as T;
  }
  if (v !== undefined && fieldName && warnings) {
    warnings.push(
      `Valor inválido em "${fieldName}" ("${formatValue(v)}"); revertido para "${fallback}".`,
    );
  }
  return fallback;
}

function warnUnknownKeys(
  obj: Record<string, unknown>,
  knownKeys: ReadonlySet<string>,
  prefix: string,
  warnings: string[],
) {
  for (const key of Object.keys(obj)) {
    if (!knownKeys.has(key)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      warnings.push(`Chave desconhecida ignorada: "${fullKey}".`);
    }
  }
}

/** Garante cor no formato #rrggbb (6 dígitos) para concatenar sufixos de opacidade com segurança. */
export function normalizeHexColor(
  v: unknown,
  fallback = initialResume.theme.primaryColor,
): string {
  if (typeof v !== "string") return fallback;
  const trimmed = v.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  const shortMatch = /^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/.exec(trimmed);
  if (shortMatch) {
    const [, r, g, b] = shortMatch;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

/**
 * Normaliza URLs externas para `<a href>`:
 * - Bloqueia esquemas perigosos (`javascript:`, `data:`, `vbscript:`)
 * - Adiciona `https://` automaticamente quando o usuário digita apenas o domínio
 */
export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return "#";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

/** Aceita bullets no formato antigo (string[]) e no novo ({ id, text }[]). */
function normalizeBullets(raw: unknown): BulletItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((b) =>
    isObject(b)
      ? { id: asId(b.id), text: asString(b.text) }
      : { id: createId(), text: asString(b) },
  );
}

function normalizeList<T>(
  raw: unknown,
  mapItem: (item: Record<string, unknown>) => T,
): T[] {
  return Array.isArray(raw) ? raw.filter(isObject).map(mapItem) : [];
}

const LAYOUT_TEMPLATES: readonly LayoutTemplate[] = [
  "classic",
  "sidebar",
  "minimal",
  "banner",
  "editorial",
  "timeline",
];
const HEADER_ALIGNMENTS: readonly HeaderAlignment[] = [
  "center",
  "left",
  "split",
];
const SECTION_TITLE_STYLES: readonly SectionTitleStyle[] = [
  "line",
  "accent-bar",
  "badge",
  "minimal",
];
const SKILLS_STYLES: readonly SkillsDisplayStyle[] = [
  "list",
  "tags",
  "cards",
  "bullets",
];
const EDUCATION_STYLES: readonly EducationDisplayStyle[] = [
  "standard",
  "badge",
  "bordered",
];
const FONT_FAMILIES: readonly FontFamilyChoice[] = [
  "sans",
  "roboto",
  "outfit",
  "serif",
  "mono",
];
const FONT_SIZES: readonly FontSizeChoice[] = ["compact", "base", "large"];
const DENSITIES: readonly DensityChoice[] = ["compact", "normal", "spacious"];
const PHOTO_SHAPES: readonly PhotoShape[] = ["circle", "rounded", "square"];
const PHOTO_SIZES: readonly PhotoSize[] = ["xs", "small", "medium", "large"];
const SCALES: readonly ScaleChoice[] = ["small", "normal", "large"];

const ROOT_KEYS = new Set([
  "schemaVersion",
  "personalInfo",
  "summary",
  "skillCategories",
  "experiences",
  "education",
  "customSections",
  "language",
  "sections",
  "sectionOrder",
  "theme",
]);

const PERSONAL_KEYS = new Set([
  "fullName",
  "roleTitle",
  "location",
  "phone",
  "email",
  "linkedinUrl",
  "linkedinLabel",
  "githubUrl",
  "githubLabel",
  "portfolioUrl",
  "portfolioLabel",
  "photo",
]);

const THEME_KEYS = new Set([
  "primaryColor",
  "layoutTemplate",
  "headerAlignment",
  "showContactIcons",
  "sectionTitleStyle",
  "skillsDisplayStyle",
  "educationDisplayStyle",
  "fontFamily",
  "fontSize",
  "density",
  "showDividers",
  "showPhoto",
  "photoShape",
  "photoSize",
  "headerNameSize",
  "contactFontSize",
]);

const SECTION_KEYS_SET = new Set<string>([
  "summary",
  "skills",
  "experience",
  "education",
]);

function normalizePersonalInfo(
  raw: Record<string, unknown>,
  warnings: string[],
): PersonalInfo {
  warnUnknownKeys(raw, PERSONAL_KEYS, "personalInfo", warnings);
  const def = initialResume.personalInfo;
  const rawPhoto = asString(raw.photo);
  let photo = "";
  if (rawPhoto) {
    if (rawPhoto.startsWith("data:image/")) {
      photo = rawPhoto;
    } else {
      warnings.push(
        'Foto ignorada: apenas imagens em Data URL ("data:image/...") são aceitas.',
      );
    }
  }

  return {
    fullName: asString(raw.fullName, def.fullName),
    roleTitle: asString(raw.roleTitle),
    location: asString(raw.location),
    phone: asString(raw.phone),
    email: asString(raw.email),
    linkedinUrl: asString(raw.linkedinUrl),
    linkedinLabel: asString(raw.linkedinLabel, def.linkedinLabel),
    githubUrl: asString(raw.githubUrl),
    githubLabel: asString(raw.githubLabel, def.githubLabel),
    portfolioUrl: asString(raw.portfolioUrl),
    portfolioLabel: asString(
      raw.portfolioLabel,
      def.portfolioLabel ?? "Portfólio",
    ),
    photo,
  };
}

function normalizeTheme(raw: unknown, warnings: string[]): ThemeSettings {
  const def = initialResume.theme;
  const t = isObject(raw) ? raw : {};
  if (isObject(raw)) {
    warnUnknownKeys(raw, THEME_KEYS, "theme", warnings);
  }

  let primaryColor = def.primaryColor;
  if (t.primaryColor !== undefined) {
    const normalized = normalizeHexColor(t.primaryColor, "");
    if (normalized) {
      primaryColor = normalized;
    } else {
      warnings.push(
        `Cor inválida em "theme.primaryColor" ("${formatValue(t.primaryColor)}"); revertida para "${def.primaryColor}".`,
      );
    }
  }

  return {
    primaryColor,
    layoutTemplate: asEnum(
      t.layoutTemplate,
      LAYOUT_TEMPLATES,
      def.layoutTemplate,
      "theme.layoutTemplate",
      warnings,
    ),
    headerAlignment: asEnum(
      t.headerAlignment,
      HEADER_ALIGNMENTS,
      def.headerAlignment,
      "theme.headerAlignment",
      warnings,
    ),
    showContactIcons: asBoolean(t.showContactIcons, def.showContactIcons),
    sectionTitleStyle: asEnum(
      t.sectionTitleStyle,
      SECTION_TITLE_STYLES,
      def.sectionTitleStyle,
      "theme.sectionTitleStyle",
      warnings,
    ),
    skillsDisplayStyle: asEnum(
      t.skillsDisplayStyle,
      SKILLS_STYLES,
      def.skillsDisplayStyle,
      "theme.skillsDisplayStyle",
      warnings,
    ),
    educationDisplayStyle: asEnum(
      t.educationDisplayStyle,
      EDUCATION_STYLES,
      def.educationDisplayStyle,
      "theme.educationDisplayStyle",
      warnings,
    ),
    fontFamily: asEnum(
      t.fontFamily,
      FONT_FAMILIES,
      def.fontFamily,
      "theme.fontFamily",
      warnings,
    ),
    fontSize: asEnum(
      t.fontSize,
      FONT_SIZES,
      def.fontSize,
      "theme.fontSize",
      warnings,
    ),
    density: asEnum(
      t.density,
      DENSITIES,
      def.density,
      "theme.density",
      warnings,
    ),
    showDividers: asBoolean(t.showDividers, def.showDividers),
    showPhoto: asBoolean(t.showPhoto, def.showPhoto),
    photoShape: asEnum(
      t.photoShape,
      PHOTO_SHAPES,
      def.photoShape,
      "theme.photoShape",
      warnings,
    ),
    photoSize: asEnum(
      t.photoSize,
      PHOTO_SIZES,
      def.photoSize,
      "theme.photoSize",
      warnings,
    ),
    headerNameSize: asEnum(
      t.headerNameSize,
      SCALES,
      def.headerNameSize ?? "normal",
      "theme.headerNameSize",
      warnings,
    ),
    contactFontSize: asEnum(
      t.contactFontSize,
      SCALES,
      def.contactFontSize ?? "normal",
      "theme.contactFontSize",
      warnings,
    ),
  };
}

function isOrderableKey(item: unknown): item is OrderableSectionKey {
  return (
    typeof item === "string" &&
    (DEFAULT_SECTION_ORDER as readonly string[]).includes(item)
  );
}

function normalizeSectionOrder(
  raw: unknown,
  warnings: string[],
): OrderableSectionKey[] {
  if (!Array.isArray(raw)) {
    return [...DEFAULT_SECTION_ORDER];
  }

  const seen = new Set<OrderableSectionKey>();
  for (const item of raw) {
    if (!isOrderableKey(item)) {
      warnings.push(
        `Seção desconhecida em "sectionOrder": "${formatValue(item)}".`,
      );
    } else if (seen.has(item)) {
      warnings.push(`Seção duplicada em "sectionOrder": "${item}".`);
    } else {
      seen.add(item);
    }
  }

  const missing = DEFAULT_SECTION_ORDER.filter((key) => !seen.has(key));
  for (const key of missing) {
    seen.add(key);
  }
  if (missing.length > 0) {
    warnings.push(
      `Seções ausentes adicionadas ao final de "sectionOrder": ${missing.join(", ")}.`,
    );
  }
  return Array.from(seen);
}

/**
 * Valida e normaliza um JSON bruto de currículo, retornando os dados
 * migrados e uma lista de avisos não bloqueantes sobre ajustes aplicados.
 */
export function parseResumeWithWarnings(raw: unknown): {
  data: ResumeData | null;
  warnings: string[];
} {
  if (!isObject(raw) || !isObject(raw.personalInfo)) {
    return { data: null, warnings: [] };
  }

  const warnings: string[] = [];
  warnUnknownKeys(raw, ROOT_KEYS, "", warnings);

  if (
    raw.schemaVersion !== undefined &&
    raw.schemaVersion !== CURRENT_SCHEMA_VERSION
  ) {
    warnings.push(
      `Versão de schema (${formatValue(raw.schemaVersion)}) diferente da atual (${CURRENT_SCHEMA_VERSION}); dados normalizados.`,
    );
  }

  const rawSections = isObject(raw.sections) ? raw.sections : {};
  if (isObject(raw.sections)) {
    warnUnknownKeys(raw.sections, SECTION_KEYS_SET, "sections", warnings);
  }

  const sections = Object.fromEntries(
    (Object.keys(initialResume.sections) as SectionKey[]).map((key) => {
      const s = isObject(rawSections[key]) ? rawSections[key] : {};
      const settings: SectionSettings = {
        title: asString(s.title),
        hidden: s.hidden === true,
      };
      return [key, settings];
    }),
  ) as Record<SectionKey, SectionSettings>;

  const language = asEnum(
    raw.language,
    ["pt", "en"] as const,
    "pt",
    "language",
    warnings,
  );

  const data: ResumeData = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    personalInfo: normalizePersonalInfo(raw.personalInfo, warnings),
    summary: asString(raw.summary),
    skillCategories: normalizeList<SkillCategory>(raw.skillCategories, (c) => ({
      id: asId(c.id),
      name: asString(c.name),
      skills: asString(c.skills),
    })),
    experiences: normalizeList<ExperienceItem>(raw.experiences, (e) => ({
      id: asId(e.id),
      role: asString(e.role),
      company: asString(e.company),
      period: asString(e.period),
      bullets: normalizeBullets(e.bullets),
    })),
    education: normalizeList<EducationItem>(raw.education, (e) => ({
      id: asId(e.id),
      degree: asString(e.degree),
      institution: asString(e.institution),
      period: asString(e.period),
    })),
    customSections: normalizeList<CustomSectionItem>(
      raw.customSections,
      (s) => ({
        id: asId(s.id),
        title: asString(s.title),
        content: asString(s.content),
        hidden: s.hidden === true,
        asList: s.asList === true,
      }),
    ),
    language,
    sections,
    sectionOrder: normalizeSectionOrder(raw.sectionOrder, warnings),
    theme: normalizeTheme(raw.theme, warnings),
  };

  return { data, warnings };
}

/**
 * Mescla dados salvos (localStorage / JSON importado) com os valores padrão,
 * migrando formatos antigos e validando todos os campos contra valores inválidos.
 */
export function normalizeResume(raw: unknown): ResumeData | null {
  return parseResumeWithWarnings(raw).data;
}

/** Baixa os dados do currículo como arquivo `.json` usando Blob URL. */
export function exportResumeJson(data: ResumeData): void {
  const payload: ResumeData = {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const sanitizedName = (data.personalInfo.fullName || "curriculo")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_");
  const a = document.createElement("a");
  a.href = url;
  a.download = `curriculo_${sanitizedName || "export"}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Lê e valida um arquivo `.json` de backup do currículo, retornando dados e avisos. */
export function readResumeJsonFile(
  file: File,
): Promise<{ data: ResumeData; warnings: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = parseResumeWithWarnings(
          JSON.parse(event.target?.result as string),
        );
        if (!result.data) {
          reject(
            new Error(
              "Arquivo JSON inválido. Certifique-se de ser um backup deste gerador.",
            ),
          );
          return;
        }
        resolve({ data: result.data, warnings: result.warnings });
      } catch {
        reject(new Error("Erro ao ler o arquivo JSON."));
      }
    };
    reader.onerror = () =>
      reject(new Error("Falha ao abrir o arquivo selecionado."));
    reader.readAsText(file, "UTF-8");
  });
}

export const MAX_PHOTO_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Lê uma imagem, recorta no centro em formato quadrado e redimensiona
 * para `size` px, retornando um data URL JPEG leve (ideal p/ localStorage e PDF).
 */
export function processPhotoFile(
  file: File,
  size = 480,
  quality = 0.88,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selecione um arquivo de imagem (JPG, PNG, WebP...)."));
      return;
    }
    if (file.size > MAX_PHOTO_FILE_SIZE) {
      reject(
        new Error("A imagem é muito grande. Use um arquivo de até 10 MB."),
      );
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const natW = img.naturalWidth || size;
        const natH = img.naturalHeight || size;
        const side = Math.min(natW, natH);
        if (side <= 0) {
          throw new Error("Dimensões de imagem inválidas.");
        }
        const sx = (natW - side) / 2;
        const sy = (natH - side) / 2;
        const target = Math.max(1, Math.min(size, side));

        const canvas = document.createElement("canvas");
        canvas.width = target;
        canvas.height = target;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas indisponível");

        // Fundo branco para PNGs transparentes (JPEG não tem alfa)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, target, target);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (!dataUrl.startsWith("data:image/jpeg")) {
          throw new Error("Não foi possível converter esta imagem.");
        }
        resolve(dataUrl);
      } catch (err) {
        reject(
          err instanceof Error
            ? err
            : new Error("Falha ao processar a imagem."),
        );
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler esta imagem."));
    };
    img.src = url;
  });
}
