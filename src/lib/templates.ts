import type { FontCategory } from '@/lib/utils';
import type { AlignmentType, CvTemplateId, PdfSettings } from '@/types/resume';

export interface CvTemplateDefinition {
  id: CvTemplateId;
  defaultFontFamily: string;
  defaultFontCategory: FontCategory;
  defaultAlignment: AlignmentType;
}

export const CV_TEMPLATES: readonly CvTemplateDefinition[] = [
  {
    id: 'standard',
    defaultFontFamily: 'Work Sans',
    defaultFontCategory: 'ATS-Friendly',
    defaultAlignment: 'start',
  },
  {
    id: 'academic-serif',
    defaultFontFamily: 'Tinos',
    defaultFontCategory: 'serif',
    defaultAlignment: 'center',
  },
] as const;

export function resolveTemplateId(template?: string | null): CvTemplateId {
  return template === 'academic-serif' ? 'academic-serif' : 'standard';
}

/**
 * Computes the settings patch when switching between CV templates so the newly
 * selected template immediately displays its intended typography and header alignment
 * without clobbering unrelated spacing/margin controls.
 */
export function buildTemplateSwitchPatch(
  targetTemplate: CvTemplateId,
  currentSettings: PdfSettings,
  currentAlignment: AlignmentType
): {
  pdfPatch: Partial<PdfSettings>;
  nextAlignment?: AlignmentType;
} {
  if (targetTemplate === 'academic-serif') {
    return {
      pdfPatch: {
        template: 'academic-serif',
        fontFamily: 'Tinos',
        fontCategory: 'serif',
      },
      nextAlignment: currentAlignment === 'center' ? undefined : 'center',
    };
  }

  const shouldRestoreDefaultSans = currentSettings.fontFamily === 'Tinos';
  return {
    pdfPatch: {
      template: 'standard',
      ...(shouldRestoreDefaultSans
        ? { fontFamily: 'Work Sans', fontCategory: 'ATS-Friendly' as FontCategory }
        : {}),
    },
    nextAlignment: currentAlignment === 'center' ? 'start' : undefined,
  };
}
