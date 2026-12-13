import type {
  DensityChoice,
  FontFamilyChoice,
  FontSizeChoice,
  ScaleChoice,
} from '../../types/resume'

export interface SpacingClasses {
  sectionGap: string
  headerGap: string
  bulletGap: string
  lineHeight: string
  headerMargin: string
}

export const SPACING_MAP: Record<DensityChoice, SpacingClasses> = {
  compact: {
    sectionGap: 'mb-3',
    headerGap: 'mb-1.5',
    bulletGap: 'space-y-0.5',
    lineHeight: 'leading-tight',
    headerMargin: 'mb-2.5',
  },
  normal: {
    sectionGap: 'mb-4',
    headerGap: 'mb-2',
    bulletGap: 'space-y-1',
    lineHeight: 'leading-relaxed',
    headerMargin: 'mb-4',
  },
  spacious: {
    sectionGap: 'mb-5',
    headerGap: 'mb-2.5',
    bulletGap: 'space-y-1.5',
    lineHeight: 'leading-normal',
    headerMargin: 'mb-5',
  },
}

export const FONT_STYLE_MAP: Record<FontFamilyChoice, string> = {
  sans: 'font-["Inter",sans-serif]',
  roboto: 'font-["Roboto",sans-serif]',
  outfit: 'font-["Outfit",sans-serif]',
  serif: 'font-["Merriweather",serif]',
  mono: 'font-["JetBrains_Mono",monospace]',
}

export const FONT_SIZE_MAP: Record<FontSizeChoice, string> = {
  compact: 'text-[9pt]',
  base: 'text-[9.5pt]',
  large: 'text-[10.5pt]',
}

export const HEADER_NAME_SIZE_MAP: Record<ScaleChoice, string> = {
  small: 'text-[19pt]',
  normal: 'text-[23pt]',
  large: 'text-[27pt]',
}

export const HEADER_ROLE_SIZE_MAP: Record<ScaleChoice, string> = {
  small: 'text-[9.5pt]',
  normal: 'text-[11pt]',
  large: 'text-[12.5pt]',
}

export const CONTACT_SIZE_MAP: Record<ScaleChoice, string> = {
  small: 'text-[7.5pt]',
  normal: 'text-[8.5pt]',
  large: 'text-[9.5pt]',
}
