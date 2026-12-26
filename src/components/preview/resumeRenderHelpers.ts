import { CONFIG, isDobCustomField } from '@/lib/utils';
import type { CustomFieldItem, ResumeData, SectionKey } from '@/types/resume';

export function sanitizeSummaryHtml(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[^>]*>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi,
      '$1="#"'
    )
    .replace(/• /g, '')
    .trim();
}

export function isEmptyRichText(html?: string): boolean {
  if (!html) return true;
  const text = html.replace(/<[^>]+>/g, '').trim();
  return text.length === 0;
}

export function isUrlValue(val: string): boolean {
  return /^(https?:\/\/|www\.)/i.test(val.trim());
}

export function normalizeHref(val: string): string {
  const trimmed = val.trim();
  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    return '#';
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function stripUrlProtocol(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/i, '');
}

export function formatLinkedinHandle(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/linkedin\.com\/(?:in|company)\/([^/?#]+)/i);
  if (match?.[1]) {
    return match[1];
  }
  const cleaned = stripUrlProtocol(trimmed)
    .replace(/^(?:[a-z]{2,3}\.)?linkedin\.com\/?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
  return cleaned || stripUrlProtocol(trimmed).replace(/\/+$/, '');
}

export function formatGithubHandle(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const cleaned = stripUrlProtocol(trimmed)
    .replace(/^github\.com\/?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
  return cleaned || stripUrlProtocol(trimmed).replace(/\/+$/, '');
}

export function isSafePhotoUrl(url?: string): boolean {
  if (!url) return false;
  return /^(https?:\/\/|data:image\/|blob:)/i.test(url.trim());
}

export function filterVisibleCustomFields(
  customFields: CustomFieldItem[] | undefined,
  dateOfBirthValue?: string,
  githubUrl?: string
): CustomFieldItem[] {
  return (customFields || []).filter((field) => {
    if (isDobCustomField(field, dateOfBirthValue)) return false;
    if (
      githubUrl &&
      field.name?.trim().toLowerCase() === 'github' &&
      (normalizeHref(field.value) === normalizeHref(githubUrl) ||
        !field.value.trim())
    ) {
      return false;
    }
    return true;
  });
}

export function isSectionHidden(
  key: SectionKey,
  hiddenSections: SectionKey[],
  resumeHiddenSections?: SectionKey[]
): boolean {
  return (
    hiddenSections.includes(key) ||
    Boolean(resumeHiddenSections?.includes(key))
  );
}

export function resolveSkillsSectionHeading(
  configuredTitle: string | undefined,
  isVi: boolean,
  defaultEnTitle: string
): string {
  if (configuredTitle && configuredTitle !== 'Skills') {
    return configuredTitle;
  }
  return isVi ? 'Kỹ năng chuyên môn' : defaultEnTitle;
}

export function getSkillsContainerClass(skillsLayout: string): string {
  return skillsLayout === 'grid-col'
    ? 'grid grid-cols-2 gap-x-6'
    : skillsLayout === 'grid-row'
    ? 'grid grid-cols-1'
    : 'flex flex-wrap gap-x-6';
}

export function resolveItemGapPx(itemSpacing?: number | null): number {
  if (typeof itemSpacing === 'number' && !Number.isNaN(itemSpacing)) {
    return Math.min(40, Math.max(0, itemSpacing));
  }
  return CONFIG.ITEMSPACING.INITIAL;
}

/**
 * Ensures display headings (such as candidate name h1 and job title) use a
 * line-height of at least 1.25x their own font size so uppercase letters and
 * Vietnamese diacritics never collide when body line-height defaults to 1.25rem.
 */
export function resolveHeadingLineHeight(
  headingFontSizePx: number,
  bodyLineHeightStyle: string
): string {
  const remMatch = bodyLineHeightStyle.trim().match(/^([\d.]+)rem$/i);
  const bodyPx = remMatch ? parseFloat(remMatch[1]) * 16 : 20;
  const minHeadingPx = Math.round(headingFontSizePx * 1.25);
  return `${Math.max(bodyPx, minHeadingPx)}px`;
}

export type _ResumeDataRef = ResumeData;
