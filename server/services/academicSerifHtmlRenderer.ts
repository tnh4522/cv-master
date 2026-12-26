import type { ResolvedMargins } from '../schemas/pdfSchema';
import {
  resolveServerHeadingLineHeight,
  stripExecutableHtmlTags,
} from './htmlNormalizer';
import type { ServerSectionKey } from './resumeHtmlRenderer';

function escapeHtml(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeRichText(html?: string): string {
  if (!html) return '';
  return stripExecutableHtmlTags(html)
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/• /g, '')
    .trim();
}

function normalizeUrlHref(val?: string): string {
  const trimmed = (val || '').trim();
  if (!trimmed || /^(javascript|vbscript|data):/i.test(trimmed)) {
    return '#';
  }
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function stripUrlProtocol(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/i, '');
}

function formatLinkedinHandle(val: string): string {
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

function formatGithubHandle(val: string): string {
  const trimmed = val.trim();
  if (!trimmed) return '';
  const cleaned = stripUrlProtocol(trimmed)
    .replace(/^github\.com\/?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '');
  return cleaned || stripUrlProtocol(trimmed).replace(/\/+$/, '');
}

function isEmptyRichText(html?: string): boolean {
  if (!html) return true;
  const text = html.replace(/<[^>]+>/g, '').trim();
  return text.length === 0;
}

function isSafePhotoUrl(url?: string): boolean {
  if (!url) return false;
  return /^(https?:\/\/|data:image\/)/i.test(url.trim());
}

function isUrlValue(val: string): boolean {
  return /^(https?:\/\/|www\.)/i.test(val.trim());
}

function resolveSkillsHeading(
  configuredTitle: string | undefined,
  isVi: boolean
): string {
  if (configuredTitle && configuredTitle !== 'Skills') {
    return configuredTitle;
  }
  return isVi ? 'Kỹ năng chuyên môn' : 'Technical Skills';
}

function getSkillsContainerClass(skillsLayout: string): string {
  return skillsLayout === 'grid-col'
    ? 'grid grid-cols-2 gap-x-6'
    : skillsLayout === 'grid-row'
    ? 'grid grid-cols-1'
    : 'flex flex-wrap gap-x-6';
}

const SERVER_CONTACT_ICONS: Record<string, string> = {
  email:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  phone:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  location:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
  dob:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
  linkedin:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" stroke-width="2" stroke="currentColor" fill="currentColor" viewBox="0 0 256 256" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M216,24H40A16,16,0,0,0,24,40V216a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V40A16,16,0,0,0,216,24Zm0,192H40V40H216V216ZM96,112v64a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Zm88,28v36a8,8,0,0,1-16,0V140a20,20,0,0,0-40,0v36a8,8,0,0,1-16,0V112a8,8,0,0,1,15.79-1.78A36,36,0,0,1,184,140ZM100,84A12,12,0,1,1,88,72,12,12,0,0,1,100,84Z"/></svg>',
  github:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
  website:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  link:
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5 shrink-0 text-neutral-700" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
};

export interface AcademicSerifRenderParams {
  resumeData: Record<string, any>;
  sectionOrder: ServerSectionKey[];
  hiddenItemIds: Set<string>;
  hiddenSections: Set<string>;
  margins: ResolvedMargins;
  fontSize: number;
  fontFamily: string;
  lineHeightStyle: string;
  verticalSpacing: number;
  sectionGapPx: number;
  itemGapPx: number;
  skillsLayout: string;
}

export function renderAcademicSerifSheetFragment({
  resumeData,
  sectionOrder,
  hiddenItemIds,
  hiddenSections,
  margins,
  fontSize,
  fontFamily,
  lineHeightStyle,
  verticalSpacing,
  sectionGapPx,
  itemGapPx,
  skillsLayout,
}: AcademicSerifRenderParams): string {
  const basics = resumeData.basics || {};
  const sectionTitles = resumeData.sectionTitles || {};
  const isVi = resumeData.cvLanguage === 'vi';
  const headingStyle = `font-size: ${fontSize + 4}px;`;

  const alignment = basics.alignment || 'center';
  const alignmentJustifyClass =
    alignment === 'start'
      ? 'justify-start text-left'
      : alignment === 'end'
      ? 'justify-end text-right'
      : 'justify-center text-center';
  const alignmentItemsClass =
    alignment === 'start'
      ? 'items-start text-left'
      : alignment === 'end'
      ? 'items-end text-right'
      : 'items-center text-center';
  const headerFlexClass =
    alignment === 'start'
      ? 'flex-row items-center justify-between text-left'
      : alignment === 'end'
      ? 'flex-row-reverse items-center justify-between text-right'
      : 'flex-col items-center text-center';

  const showPhoto =
    isSafePhotoUrl(basics.photo?.url) && Boolean(basics.photo?.visible ?? true);

  const contactParts: string[] = [];
  if (basics.email) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.email}<a href="mailto:${escapeHtml(basics.email)}" class="no-underline hover:underline">${escapeHtml(basics.email)}</a></span>`
    );
  }
  if (basics.phone?.value) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.phone}<span>${escapeHtml(basics.phone.value)}</span></span>`
    );
  }
  if (basics.location?.value) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.location}<span>${escapeHtml(basics.location.value)}</span></span>`
    );
  }
  if (basics.dateOfBirth?.value) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.dob}<span>${escapeHtml(basics.dateOfBirth.value)}</span></span>`
    );
  }
  if (basics.linkedin) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.linkedin}<a href="${escapeHtml(normalizeUrlHref(basics.linkedin))}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(formatLinkedinHandle(String(basics.linkedin)))}</a></span>`
    );
  }
  if (basics.github) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.github}<a href="${escapeHtml(normalizeUrlHref(basics.github))}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(formatGithubHandle(String(basics.github)))}</a></span>`
    );
  }
  if (basics.website) {
    contactParts.push(
      `<span class="inline-flex items-center gap-1">${SERVER_CONTACT_ICONS.website}<a href="${escapeHtml(normalizeUrlHref(basics.website))}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(stripUrlProtocol(String(basics.website)))}</a></span>`
    );
  }
  for (const field of basics.customFields || []) {
    if (!field?.name && !field?.value) continue;
    const cleanFieldName = String(field.name || '').trim().toLowerCase();
    if (
      cleanFieldName === 'date of birth' ||
      cleanFieldName === 'ngay sinh' ||
      cleanFieldName === 'ngày sinh' ||
      cleanFieldName === 'dob'
    ) {
      continue;
    }
    if (
      basics.github &&
      cleanFieldName === 'github' &&
      (normalizeUrlHref(field.value) === normalizeUrlHref(basics.github) ||
        !String(field.value || '').trim())
    ) {
      continue;
    }
    const iconKey = String(field.iconName || '').toLowerCase();
    const iconSvg = field.iconName
      ? SERVER_CONTACT_ICONS[iconKey] || SERVER_CONTACT_ICONS.link
      : '';
    const display = field.name || field.value;
    if (isUrlValue(String(field.value || ''))) {
      contactParts.push(
        `<span class="inline-flex items-center gap-1">${iconSvg}<a href="${escapeHtml(normalizeUrlHref(field.value))}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(display)}</a></span>`
      );
    } else {
      const text =
        field.name && field.value ? `${field.name}: ${field.value}` : display;
      contactParts.push(
        `<span class="inline-flex items-center gap-1">${iconSvg}<span>${escapeHtml(text)}</span></span>`
      );
    }
  }

  const contactsHtml =
    contactParts.length > 0
      ? `<div data-testid="personal-info-contacts" class="flex flex-wrap items-center gap-y-0.5 w-full text-neutral-900 ${alignmentJustifyClass}" style="font-size: ${Math.max(
          10,
          fontSize - 1
        )}px; line-height: ${lineHeightStyle}; margin-top: 3px;">${contactParts.join(
          '<span aria-hidden="true" class="mx-1.5 text-neutral-500">•</span>'
        )}</div>`
      : '';

  const renderHeading = (title: string) =>
    `<h3 class="mb-1.5 border-b border-black pb-0.5 font-bold text-black" style="${headingStyle}">${escapeHtml(
      title
    )}</h3>`;

  const renderSectionHtml = (key: ServerSectionKey): string => {
    if (hiddenSections.has(key)) return '';

    if (key === 'summary') {
      const content = resumeData.summary?.content || '';
      if (isEmptyRichText(content)) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.summary || resumeData.summary?.sectionTitle || 'Summary'
      )}<div class="preview text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
        content
      )}</div></div>`;
    }

    if (key === 'experience') {
      const items = (resumeData.experience || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.experience || 'Experience'
      )}<div data-section-items="experience" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">
                <span>${escapeHtml(item.position || item.name)}</span>
                ${
                  item.employmentType
                    ? `<span class="ml-1.5 font-normal text-neutral-700">• ${escapeHtml(
                        item.employmentType
                      )}</span>`
                    : ''
                }
              </div>
              ${
                item.location
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.location
                    )}</span>`
                  : ''
              }
            </div>
            ${
              item.name || item.dateRange
                ? `<div class="flex items-baseline justify-between gap-2 text-neutral-900"><span class="italic">${
                    item.website
                      ? `<a href="${escapeHtml(
                          normalizeUrlHref(item.website)
                        )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                          item.name
                        )}</a>`
                      : escapeHtml(item.name)
                  }</span>${
                    item.dateRange
                      ? `<span class="shrink-0 whitespace-nowrap">${escapeHtml(
                          item.dateRange
                        )}</span>`
                      : ''
                  }</div>`
                : ''
            }
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'projects') {
      const items = (resumeData.projects || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.projects || 'Projects'
      )}<div data-section-items="projects" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">
                ${
                  item.website
                    ? `<a href="${escapeHtml(
                        normalizeUrlHref(item.website)
                      )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                        item.name
                      )}</a>`
                    : `<span>${escapeHtml(item.name)}</span>`
                }
                ${
                  item.description
                    ? `<span class="ml-1.5 font-normal italic text-neutral-800">— ${escapeHtml(
                        item.description
                      )}</span>`
                    : ''
                }
              </div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
            ${
              item.keywords && item.keywords.length > 0
                ? `<p class="text-neutral-900" style="line-height: ${lineHeightStyle};"><span class="font-bold text-black">${
                    isVi ? 'Công nghệ: ' : 'Technologies: '
                  }</span>${escapeHtml(item.keywords.join(', '))}</p>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'research') {
      const items = (resumeData.research || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.research || 'Research'
      )}<div data-section-items="research" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">${
                item.website
                  ? `<a href="${escapeHtml(
                      normalizeUrlHref(item.website)
                    )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                      item.name
                    )}</a>`
                  : `<span>${escapeHtml(item.name)}</span>`
              }</div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              item.publisher || item.description
                ? `<div class="text-neutral-800">${escapeHtml(
                    item.publisher || item.description
                  )}</div>`
                : ''
            }
            ${
              item.role
                ? `<div class="italic text-neutral-900">${escapeHtml(item.role)}</div>`
                : ''
            }
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
            ${
              item.keywords && item.keywords.length > 0
                ? `<p class="text-neutral-900" style="line-height: ${lineHeightStyle};"><span class="font-bold text-black">${
                    isVi ? 'Lĩnh vực nghiên cứu: ' : 'Research Topics: '
                  }</span>${escapeHtml(item.keywords.join(', '))}</p>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'education') {
      const items = (resumeData.education || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.education || 'Education'
      )}<div data-section-items="education" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">${
                item.website
                  ? `<a href="${escapeHtml(
                      normalizeUrlHref(item.website)
                    )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                      item.name
                    )}</a>`
                  : `<span>${escapeHtml(item.name)}</span>`
              }</div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              item.degree || item.studyField
                ? `<div class="text-neutral-900"><span>${escapeHtml(
                    item.degree
                  )}</span>${
                    item.degree && item.studyField ? '<span> in </span>' : ''
                  }<span>${escapeHtml(item.studyField)}</span></div>`
                : ''
            }
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'skills') {
      const items = (resumeData.skills || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      const heading = resolveSkillsHeading(sectionTitles.skills, isVi);
      const containerClass = getSkillsContainerClass(skillsLayout);
      return `<div class="w-full">${renderHeading(
        heading
      )}<div data-section-items="skills" class="${containerClass}" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) =>
            `<div data-resume-entry="true" class="w-full text-neutral-900" style="line-height: ${lineHeightStyle};">${
              item.name
                ? `<span class="font-bold text-black">${escapeHtml(
                    item.name
                  )}: </span>`
                : ''
            }<span>${escapeHtml((item.keywords || []).join(', '))}</span></div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'softSkills') {
      const items = (resumeData.softSkills || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      const heading =
        sectionTitles.softSkills || (isVi ? 'Kỹ năng mềm' : 'Soft Skills');
      const containerClass = getSkillsContainerClass(skillsLayout);
      return `<div class="w-full">${renderHeading(
        heading
      )}<div data-section-items="softSkills" class="${containerClass}" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) =>
            `<div data-resume-entry="true" class="w-full text-neutral-900" style="line-height: ${lineHeightStyle};">${
              item.name
                ? `<span class="font-bold text-black">${escapeHtml(
                    item.name
                  )}: </span>`
                : ''
            }<span>${escapeHtml((item.keywords || []).join(', '))}</span></div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'languages') {
      const items = (resumeData.languages || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      const hasExtendedDetails = items.some(
        (i: any) =>
          i.certificate || i.score || i.date || i.website || i.description
      );
      return `<div class="w-full">${renderHeading(
        sectionTitles.languages || (isVi ? 'Ngoại ngữ' : 'Languages')
      )}<div data-section-items="languages" class="${
        hasExtendedDetails ? 'flex flex-col' : 'flex flex-wrap gap-x-6'
      }" style="row-gap: ${itemGapPx}px;">${items
        .map((item: any) => {
          const certText = [item.certificate, item.score]
            .filter(Boolean)
            .join(': ');
          return `<div data-resume-entry="true" class="text-neutral-900" style="line-height: ${lineHeightStyle};">
            <div class="flex items-baseline justify-between gap-2">
              <div>${
                item.website
                  ? `<a href="${escapeHtml(
                      normalizeUrlHref(item.website)
                    )}" target="_blank" rel="noreferrer" class="font-bold text-black no-underline hover:underline">${escapeHtml(
                      item.name
                    )}</a>`
                  : `<span class="font-bold text-black">${escapeHtml(
                      item.name
                    )}</span>`
              }${
            item.level
              ? `<span class="text-neutral-800"> — ${escapeHtml(
                  item.level
                )}</span>`
              : ''
          }</div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              certText
                ? `<div class="text-neutral-800">${escapeHtml(certText)}</div>`
                : ''
            }
            ${
              item.description
                ? `<div class="text-neutral-800">${escapeHtml(
                    item.description
                  )}</div>`
                : ''
            }
          </div>`;
        })
        .join('')}</div></div>`;
    }

    if (key === 'certifications') {
      const items = (resumeData.certifications || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.certifications ||
          (isVi ? 'Chứng chỉ' : 'Certifications')
      )}<div data-section-items="certifications" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">${
                item.website
                  ? `<a href="${escapeHtml(
                      normalizeUrlHref(item.website)
                    )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                      item.name
                    )}</a>`
                  : `<span>${escapeHtml(item.name)}</span>`
              }${
            item.issuer
              ? `<span class="ml-1.5 font-normal text-neutral-800">— ${escapeHtml(
                  item.issuer
                )}</span>`
              : ''
          }</div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'awards') {
      const items = (resumeData.awards || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.awards || 'Awards'
      )}<div data-section-items="awards" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map((item: any) => {
          const hasSummary = !isEmptyRichText(item.summary);
          return `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <div class="font-bold text-black">${
                item.website
                  ? `<a href="${escapeHtml(
                      normalizeUrlHref(item.website)
                    )}" target="_blank" rel="noreferrer" class="no-underline hover:underline">${escapeHtml(
                      item.name
                    )}</a>`
                  : `<span>${escapeHtml(item.name)}</span>`
              }${
            item.issuer && hasSummary
              ? `<span class="ml-1.5 font-normal text-neutral-800">— ${escapeHtml(
                  item.issuer
                )}</span>`
              : ''
          }</div>
              ${
                item.date
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.date
                    )}</span>`
                  : ''
              }
            </div>
            ${
              item.issuer && !hasSummary
                ? `<div class="text-neutral-900">${escapeHtml(item.issuer)}</div>`
                : ''
            }
            ${
              hasSummary
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
          </div>`;
        })
        .join('')}</div></div>`;
    }

    if (key === 'volunteering') {
      const items = (resumeData.volunteering || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.volunteering || 'Volunteering'
      )}<div data-section-items="volunteering" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) => `<div data-resume-entry="true" class="space-y-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <span class="font-bold text-black">${escapeHtml(
                item.position || item.name
              )}</span>
              ${
                item.location
                  ? `<span class="shrink-0 whitespace-nowrap text-neutral-900">${escapeHtml(
                      item.location
                    )}</span>`
                  : ''
              }
            </div>
            ${
              item.name || item.date
                ? `<div class="flex items-baseline justify-between gap-2 text-neutral-900"><span class="italic">${escapeHtml(
                    item.name
                  )}</span>${
                    item.date
                      ? `<span class="shrink-0 whitespace-nowrap">${escapeHtml(
                          item.date
                        )}</span>`
                      : ''
                  }</div>`
                : ''
            }
            ${
              !isEmptyRichText(item.summary)
                ? `<div class="preview pt-0.5 text-neutral-900" style="line-height: ${lineHeightStyle};">${sanitizeRichText(
                    item.summary
                  )}</div>`
                : ''
            }
          </div>`
        )
        .join('')}</div></div>`;
    }

    if (key === 'interests') {
      const items = (resumeData.interests || []).filter(
        (i: any) => !hiddenItemIds.has(i.id)
      );
      if (items.length === 0) return '';
      return `<div class="w-full">${renderHeading(
        sectionTitles.interests || (isVi ? 'Sở thích' : 'Interests')
      )}<div data-section-items="interests" class="flex flex-col" style="row-gap: ${itemGapPx}px;">${items
        .map(
          (item: any) =>
            `<div data-resume-entry="true" class="text-neutral-900" style="line-height: ${lineHeightStyle};"><span class="font-bold text-black">${escapeHtml(
              item.name
            )}</span>${
              item.description
                ? `<span class="text-neutral-800"> — ${escapeHtml(
                    item.description
                  )}</span>`
                : ''
            }${
              item.keywords && item.keywords.length > 0
                ? `<span class="text-neutral-800">${
                    item.description
                      ? ` (${escapeHtml(item.keywords.join(', '))})`
                      : `: ${escapeHtml(item.keywords.join(', '))}`
                  }</span>`
                : ''
            }</div>`
        )
        .join('')}</div></div>`;
    }

    return '';
  };

  const sectionsHtml = sectionOrder
    .map((k) => renderSectionHtml(k))
    .filter(Boolean)
    .join('\n');

  return `<div data-template="academic-serif" class="resume-sheet template-academic-serif relative flex flex-col bg-white text-neutral-900" style="font-size: ${fontSize}px; font-family: &quot;${escapeHtml(
    fontFamily
  )}&quot;, &quot;Times New Roman&quot;, Times, Georgia, serif; line-height: ${lineHeightStyle}; padding: 0px ${
    margins.right
  }px 0px ${margins.left}px;">
    <div class="flex flex-1 flex-col w-full preview" style="gap: ${sectionGapPx}px;">
      <header class="flex gap-3 ${headerFlexClass}" style="margin-bottom: ${Math.max(
    8,
    verticalSpacing * 4
  )}px; line-height: ${lineHeightStyle};">
        ${
          showPhoto
            ? `<img src="${escapeHtml(basics.photo.url)}" alt="${escapeHtml(
                basics.name || 'Profile'
              )}" class="shrink-0 object-cover" style="width: ${
                basics.photo.size || 100
              }px; height: ${basics.photo.size || 100}px; border-radius: ${
                basics.photo.borderRadius || 4
              }px;" />`
            : ''
        }
        <div class="flex flex-1 flex-col w-full ${alignmentItemsClass}" style="line-height: ${lineHeightStyle};">
          ${
            basics.name
              ? `<h1 class="font-bold uppercase tracking-wide text-black" style="font-size: ${
                  fontSize + 12
                }px; line-height: ${resolveServerHeadingLineHeight(
                  fontSize + 12,
                  lineHeightStyle
                )};">${escapeHtml(
                  basics.name
                )}</h1>`
              : ''
          }
          ${
            basics.title
              ? `<p class="font-normal text-neutral-800" style="font-size: ${
                  fontSize + 2
                }px; line-height: ${resolveServerHeadingLineHeight(
                  fontSize + 2,
                  lineHeightStyle
                )};${basics.name ? ' margin-top: 2px;' : ''}">${escapeHtml(
                  basics.title
                )}</p>`
              : ''
          }
          ${contactsHtml}
        </div>
      </header>
      ${sectionsHtml}
    </div>
  </div>`;
}
