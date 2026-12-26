import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { Mail, Globe, Phone, MapPin, Calendar } from 'lucide-react';
import { CustomFieldIcon, GithubIcon, LinkedInIcon } from '@/components/icons/CustomIcons';
import { usePdfSettingsStore, useResumeStore } from '@/store/useResumeStore';
import { loadFontStylesheet } from '@/services/fontsService';
import { A4_HEIGHT_PX, A4_WIDTH_PX, resolveMargins } from '@/lib/utils';
import { resolveTemplateId } from '@/lib/templates';
import {
  filterVisibleCustomFields,
  getSkillsContainerClass,
  isEmptyRichText,
  isSafePhotoUrl,
  isUrlValue,
  normalizeHref,
  resolveHeadingLineHeight,
  resolveItemGapPx,
  sanitizeSummaryHtml,
  stripUrlProtocol,
} from '@/components/preview/resumeRenderHelpers';
import { AcademicSerifTemplate } from '@/components/preview/templates/AcademicSerifTemplate';
import type { SectionKey } from '@/types/resume';
import { useLanguage } from '@/context/LanguageContext';

export { normalizeHref, sanitizeSummaryHtml };

const SECTION_GAP_BASE = 2;

export interface ResumeSheetProps {
  mode?: 'preview' | 'print';
}

export const ResumeSheet = forwardRef<HTMLDivElement, ResumeSheetProps>(
  ({ mode = 'preview' }, forwardedRef) => {
    const { resumeData, sectionOrder, hiddenItemIds, hiddenSections } =
      useResumeStore();
    const { pdfSettings } = usePdfSettingsStore();
    const { t } = useLanguage();
    const internalRef = useRef<HTMLDivElement | null>(null);
    const [sheetHeight, setSheetHeight] = useState<number>(A4_HEIGHT_PX);

    const {
      template: rawTemplate,
      fontSize = 14,
      fontFamily,
      lineHeight = 5,
      verticalSpacing = 3,
      itemSpacing,
      margin,
      pageBreakLine,
      skillsLayout = 'inline',
    } = pdfSettings || {};

    const activeTemplate = resolveTemplateId(rawTemplate);
    const resolvedFontFamily =
      fontFamily ||
      (activeTemplate === 'academic-serif' ? 'Tinos' : 'Work Sans');
    const fontStack =
      activeTemplate === 'academic-serif'
        ? `"${resolvedFontFamily}", "Times New Roman", Times, Georgia, serif`
        : `"${resolvedFontFamily}", sans-serif`;

    const { basics, sectionTitles } = resumeData;
    const safeLineHeight =
      typeof lineHeight === 'number' && !Number.isNaN(lineHeight) && lineHeight > 0
        ? lineHeight
        : 5;
    const lineHeightStyle = `${safeLineHeight * 0.25}rem`;
    // Gap between sections: slider value x 4px plus a small base for breathing room.
    const sectionGapPx = ((verticalSpacing ?? 3) + SECTION_GAP_BASE) * 4;
    const itemGapPx = resolveItemGapPx(itemSpacing);

    useEffect(() => {
      if (resolvedFontFamily) {
        loadFontStylesheet(resolvedFontFamily);
      }
    }, [resolvedFontFamily]);

    useEffect(() => {
      const el = internalRef.current;
      if (!el) return;

      const updateHeight = () => {
        const measured = Math.max(el.offsetHeight || 0, el.scrollHeight || 0);
        setSheetHeight(measured > 0 ? measured : A4_HEIGHT_PX);
      };
      updateHeight();

      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }, [resumeData, pdfSettings, hiddenItemIds, hiddenSections, sectionOrder]);

    const setRefs = (node: HTMLDivElement | null) => {
      internalRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    const margins = resolveMargins(margin);
    // Each printed page only has (A4 height - top - bottom) of usable content area.
    const pageContentHeight = Math.max(
      1,
      A4_HEIGHT_PX - margins.top - margins.bottom
    );
    const contentHeight = Math.max(
      0,
      sheetHeight - margins.top - margins.bottom
    );
    const totalPages = Math.max(
      1,
      Math.ceil(contentHeight / pageContentHeight)
    );

    const alignmentJustifyClass =
      basics.alignment === 'center'
        ? 'justify-center text-center'
        : basics.alignment === 'end'
        ? 'justify-end text-right'
        : 'justify-start text-left';

    const alignmentItemsClass =
      basics.alignment === 'center'
        ? 'items-center text-center'
        : basics.alignment === 'end'
        ? 'items-end text-right'
        : 'items-start text-left';

    const renderSection = (key: SectionKey) => {
      if (
        hiddenSections?.includes(key) ||
        resumeData.hiddenSections?.includes(key)
      ) {
        return null;
      }

      const headingStyle: React.CSSProperties = {
        fontSize: `${fontSize + 4}px`,
      };

      if (key === 'summary') {
        const content = resumeData.summary?.content || '';
        if (isEmptyRichText(content)) return null;
        return (
          <div key="summary" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.summary ||
                resumeData.summary?.sectionTitle ||
                'Summary'}
            </h3>
            <div
              className="preview text-neutral-800"
              style={{ lineHeight: lineHeightStyle }}
              dangerouslySetInnerHTML={{
                __html: sanitizeSummaryHtml(content),
              }}
            />
          </div>
        );
      }

      if (key === 'experience') {
        const items = resumeData.experience.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="experience" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.experience || 'Experience'}
            </h3>
            <div
              data-section-items="experience"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.employmentType && (
                        <span className="ml-1.5 font-normal text-neutral-600">
                          • {item.employmentType}
                        </span>
                      )}
                    </div>
                    {item.dateRange && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.dateRange}
                      </span>
                    )}
                  </div>
                  {(item.position || item.location) && (
                    <div className="flex items-baseline justify-between gap-2 text-neutral-700">
                      <span className="italic">{item.position}</span>
                      {item.location && (
                        <span className="shrink-0 whitespace-nowrap">{item.location}</span>
                      )}
                    </div>
                  )}
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'projects') {
        const items = resumeData.projects.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="projects" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.projects || 'Projects'}
            </h3>
            <div
              data-section-items="projects"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.description && (
                        <span className="ml-1.5 font-normal text-neutral-700">
                          — {item.description}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                  {item.keywords && item.keywords.length > 0 && (
                    <p
                      className="text-neutral-700"
                      style={{ lineHeight: lineHeightStyle }}
                    >
                      <span className="font-semibold">Technologies: </span>
                      {item.keywords.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'research') {
        const items = (resumeData.research || []).filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="research" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.research || 'Research'}
            </h3>
            <div
              data-section-items="research"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {(item.publisher || item.description) && (
                    <div className="text-neutral-700">
                      {item.publisher || item.description}
                    </div>
                  )}
                  {item.role && (
                    <div className="italic text-neutral-800">{item.role}</div>
                  )}
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                  {item.keywords && item.keywords.length > 0 && (
                    <p
                      className="text-neutral-700"
                      style={{ lineHeight: lineHeightStyle }}
                    >
                      <span className="font-semibold">Research Topics: </span>
                      {item.keywords.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'education') {
        const items = resumeData.education.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="education" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.education || 'Education'}
            </h3>
            <div
              data-section-items="education"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {(item.degree || item.studyField) && (
                    <div className="text-neutral-700">
                      <span>{item.degree}</span>
                      {item.degree && item.studyField && <span> in </span>}
                      <span>{item.studyField}</span>
                    </div>
                  )}
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'skills') {
        const items = resumeData.skills.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        const skillsLayoutClass = getSkillsContainerClass(skillsLayout);
        return (
          <div key="skills" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.skills || 'Skills'}
            </h3>
            <div
              data-testid="skills-layout-container"
              data-section-items="skills"
              className={skillsLayoutClass}
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  data-resume-entry="true"
                  className="w-full text-neutral-800"
                  style={{ lineHeight: lineHeightStyle }}
                >
                  {item.name && (
                    <span className="font-semibold text-neutral-900">
                      {item.name}:{' '}
                    </span>
                  )}
                  <span>{item.keywords.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'softSkills') {
        const items = (resumeData.softSkills || []).filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        const skillsLayoutClass = getSkillsContainerClass(skillsLayout);
        return (
          <div key="softSkills" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.softSkills || 'Soft Skills'}
            </h3>
            <div
              data-testid="soft-skills-layout-container"
              data-section-items="softSkills"
              className={skillsLayoutClass}
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  data-resume-entry="true"
                  className="w-full text-neutral-800"
                  style={{ lineHeight: lineHeightStyle }}
                >
                  {item.name && (
                    <span className="font-semibold text-neutral-900">
                      {item.name}:{' '}
                    </span>
                  )}
                  <span>{item.keywords.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'languages') {
        const items = resumeData.languages.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        const hasExtendedDetails = items.some(
          (item) =>
            item.certificate ||
            item.score ||
            item.date ||
            item.website ||
            item.description
        );
        return (
          <div key="languages" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.languages || 'Languages'}
            </h3>
            <div
              data-section-items="languages"
              className={
                hasExtendedDetails
                  ? 'flex flex-col'
                  : 'flex flex-wrap gap-x-6'
              }
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => {
                const certText = [item.certificate, item.score]
                  .filter(Boolean)
                  .join(': ');

                return (
                  <div
                    key={item.id}
                    data-resume-entry="true"
                    className="text-neutral-800"
                    style={{ lineHeight: lineHeightStyle }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        {item.website ? (
                          <a
                            href={normalizeHref(item.website)}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-neutral-900 underline decoration-neutral-400 underline-offset-2"
                          >
                            {item.name}
                          </a>
                        ) : (
                          <span className="font-semibold text-neutral-900">
                            {item.name}
                          </span>
                        )}
                      </div>
                      {item.date && (
                        <span className="shrink-0 whitespace-nowrap text-neutral-700">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {certText && (
                      <div className="text-neutral-700">{certText}</div>
                    )}
                    {item.description && (
                      <div className="text-neutral-700">{item.description}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      if (key === 'certifications') {
        const items = resumeData.certifications.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="certifications" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.certifications || 'Certifications'}
            </h3>
            <div
              data-section-items="certifications"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.issuer && (
                        <span className="ml-1.5 font-normal text-neutral-700">
                          — {item.issuer}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'awards') {
        const items = resumeData.awards.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="awards" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.awards || 'Awards'}
            </h3>
            <div
              data-section-items="awards"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-neutral-900">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-neutral-400 underline-offset-2"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.issuer && (
                        <span className="ml-1.5 font-normal text-neutral-700">
                          — {item.issuer}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'volunteering') {
        const items = resumeData.volunteering.filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="volunteering" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.volunteering || 'Volunteering'}
            </h3>
            <div
              data-section-items="volunteering"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div key={item.id} data-resume-entry="true" className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-neutral-900">
                      {item.name}
                    </span>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-700">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {(item.position || item.location) && (
                    <div className="flex items-baseline justify-between gap-2 text-neutral-700">
                      <span className="italic">{item.position}</span>
                      {item.location && (
                        <span className="shrink-0 whitespace-nowrap">{item.location}</span>
                      )}
                    </div>
                  )}
                  {!isEmptyRichText(item.summary) && (
                    <div
                      className="preview pt-0.5 text-neutral-800"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      if (key === 'interests') {
        const items = (resumeData.interests || []).filter(
          (item) => !hiddenItemIds.includes(item.id)
        );
        if (items.length === 0) return null;
        return (
          <div key="interests" className="w-full">
            <h3
              className="mb-1 border-b border-neutral-400 font-bold text-neutral-900"
              style={headingStyle}
            >
              {sectionTitles.interests || 'Interests'}
            </h3>
            <div
              data-section-items="interests"
              className="flex flex-col"
              style={{ rowGap: `${itemGapPx}px` }}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  data-resume-entry="true"
                  className="text-neutral-800"
                  style={{ lineHeight: lineHeightStyle }}
                >
                  <span className="font-semibold text-neutral-900">
                    {item.name}
                  </span>
                  {item.description && (
                    <span className="text-neutral-700">
                      {' '}
                      — {item.description}
                    </span>
                  )}
                  {item.keywords && item.keywords.length > 0 && (
                    <span className="text-neutral-700">
                      {item.description
                        ? ` (${item.keywords.join(', ')})`
                        : `: ${item.keywords.join(', ')}`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      return null;
    };

    const showPhoto = isSafePhotoUrl(basics.photo.url) && basics.photo.visible;

    return (
      <div
        ref={setRefs}
        data-testid="resume-sheet"
        data-template={activeTemplate}
        className={`resume-sheet template-${activeTemplate} relative flex flex-col bg-white text-neutral-900 ${
          mode === 'preview' ? 'shadow-xl' : 'shadow-none'
        }`}
        style={{
          width: mode === 'preview' ? `${A4_WIDTH_PX}px` : '100%',
          minWidth: mode === 'preview' ? `${A4_WIDTH_PX}px` : '100%',
          minHeight: mode === 'preview' ? `${A4_HEIGHT_PX}px` : 'auto',
          fontSize: `${fontSize}px`,
          fontFamily: fontStack,
          lineHeight: lineHeightStyle,
          padding:
            mode === 'preview'
              ? `${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`
              : `0px ${margins.right}px 0px ${margins.left}px`,
        }}
      >
        {activeTemplate === 'academic-serif' ? (
          <AcademicSerifTemplate
            resumeData={resumeData}
            sectionOrder={sectionOrder}
            hiddenItemIds={hiddenItemIds}
            hiddenSections={hiddenSections}
            fontSize={fontSize}
            lineHeightStyle={lineHeightStyle}
            verticalSpacing={verticalSpacing ?? 3}
            sectionGapPx={sectionGapPx}
            itemGapPx={itemGapPx}
            skillsLayout={skillsLayout}
          />
        ) : (
        <div
          className="flex flex-1 flex-col w-full preview"
          style={{ gap: sectionGapPx }}
        >
          {/* Personal Information Header */}
          <header
            data-testid="personal-info-header"
            className={`flex gap-4 ${
              basics.alignment === 'center'
                ? 'flex-col items-center text-center'
                : basics.alignment === 'end'
                ? 'flex-row-reverse items-center justify-between text-right'
                : 'flex-row items-center justify-between text-left'
            }`}
            style={{
              marginBottom: `${Math.max(12, (verticalSpacing ?? 3) * 6)}px`,
              lineHeight: lineHeightStyle,
            }}
          >
            {showPhoto && (
              <img
                src={basics.photo.url}
                alt={basics.name || 'Profile'}
                className="shrink-0 object-cover"
                style={{
                  width: `${basics.photo.size}px`,
                  height: `${basics.photo.size}px`,
                  borderRadius: `${basics.photo.borderRadius}px`,
                }}
              />
            )}

            <div
              className={`flex flex-1 flex-col ${alignmentItemsClass}`}
              style={{
                lineHeight: lineHeightStyle,
              }}
            >
              {basics.name && (
                <h1
                  className="font-bold tracking-tight text-neutral-900"
                  style={{
                    fontSize: `${fontSize + 10}px`,
                    lineHeight: resolveHeadingLineHeight(
                      fontSize + 10,
                      lineHeightStyle
                    ),
                  }}
                >
                  {basics.name}
                </h1>
              )}
              {basics.title && (
                <p
                  className="font-medium text-neutral-700"
                  style={{
                    fontSize: `${fontSize + 2}px`,
                    lineHeight: resolveHeadingLineHeight(
                      fontSize + 2,
                      lineHeightStyle
                    ),
                    marginTop: basics.name ? '2px' : undefined,
                  }}
                >
                  {basics.title}
                </p>
              )}

              {/* Contact Information (2 fixed lines: 1. Email, Phone, Date of Birth, Location | 2. LinkedIn, GitHub, Portfolio) */}
              <div
                data-testid="personal-info-contacts"
                className={`flex flex-col w-full text-neutral-700 ${alignmentItemsClass}`}
                style={{
                  fontSize: `${Math.max(10, fontSize - 1)}px`,
                  lineHeight: lineHeightStyle,
                  gap: `${Math.max(2, (safeLineHeight - 4) * 2.5 + 2)}px`,
                  marginTop: `${Math.max(4, (safeLineHeight - 3) * 2)}px`,
                }}
              >
                {/* 1. Email, Phone, Date of Birth, Location */}
                {(basics.email ||
                  basics.phone?.value ||
                  basics.dateOfBirth?.value ||
                  basics.location?.value) && (
                  <div
                    className={`flex flex-wrap items-center gap-x-3 w-full ${alignmentJustifyClass}`}
                    style={{
                      lineHeight: lineHeightStyle,
                      minHeight: lineHeightStyle,
                      rowGap: `${Math.max(2, (safeLineHeight - 4) * 2 + 2)}px`,
                    }}
                  >
                    {basics.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
                        <a
                          href={`mailto:${basics.email}`}
                          className="hover:underline"
                        >
                          {basics.email}
                        </a>
                      </span>
                    )}
                    {basics.phone?.value && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
                        <span>{basics.phone.value}</span>
                      </span>
                    )}
                    {basics.dateOfBirth?.value && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
                        <span>{basics.dateOfBirth.value}</span>
                      </span>
                    )}
                    {basics.location?.value && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
                        <span>{basics.location.value}</span>
                      </span>
                    )}
                  </div>
                )}

                {/* 2. LinkedIn, GitHub, Portfolio */}
                {(basics.linkedin || basics.github || basics.website) && (
                  <div
                    className={`flex flex-wrap items-center gap-x-3 w-full ${alignmentJustifyClass}`}
                    style={{
                      lineHeight: lineHeightStyle,
                      minHeight: lineHeightStyle,
                      rowGap: `${Math.max(2, (safeLineHeight - 4) * 2 + 2)}px`,
                    }}
                  >
                    {basics.linkedin && (
                      <span className="inline-flex items-center gap-1">
                        <LinkedInIcon size={14} />
                        <a
                          href={normalizeHref(basics.linkedin)}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline"
                        >
                          {stripUrlProtocol(basics.linkedin)}
                        </a>
                      </span>
                    )}
                    {basics.github && (
                      <span className="inline-flex items-center gap-1">
                        <GithubIcon size={14} className="shrink-0 text-neutral-600" />
                        <a
                          href={normalizeHref(basics.github)}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline"
                        >
                          {stripUrlProtocol(basics.github)}
                        </a>
                      </span>
                    )}
                    {basics.website && (
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
                        <a
                          href={normalizeHref(basics.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline"
                        >
                          {stripUrlProtocol(basics.website)}
                        </a>
                      </span>
                    )}
                  </div>
                )}

                {/* Legacy Custom Fields fallback (if any persisted from previous imports, excluding duplicate DOB/GitHub) */}
                {(() => {
                  const filteredCustomFields = filterVisibleCustomFields(
                    basics.customFields,
                    basics.dateOfBirth?.value,
                    basics.github
                  );
                  if (filteredCustomFields.length === 0) return null;

                  return (
                    <div
                      className={`flex flex-wrap items-center gap-x-3 w-full ${alignmentJustifyClass}`}
                      style={{
                        lineHeight: lineHeightStyle,
                        minHeight: lineHeightStyle,
                        rowGap: `${Math.max(2, (safeLineHeight - 4) * 2 + 2)}px`,
                      }}
                    >
                      {filteredCustomFields.map((field) => {
                        if (!field.name && !field.value) return null;
                        const display = field.name || field.value;
                        return (
                          <span key={field.id} className="inline-flex items-center gap-1">
                            {field.iconName && (
                              <CustomFieldIcon
                                iconName={field.iconName}
                                size={14}
                                className="shrink-0 text-neutral-600"
                              />
                            )}
                            {isUrlValue(field.value) ? (
                              <a
                                href={normalizeHref(field.value)}
                                target="_blank"
                                rel="noreferrer"
                                className="hover:underline"
                              >
                                {display}
                              </a>
                            ) : (
                              <span>
                                {field.name && field.value
                                  ? `${field.name}: ${field.value}`
                                  : display}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </header>

          {/* Ordered CV Sections */}
          {sectionOrder.map((sectionKey) => renderSection(sectionKey))}
        </div>
        )}

        {/* Multi-page A4 Break Lines (Preview mode only) */}
        {mode === 'preview' &&
          pageBreakLine &&
          totalPages > 1 &&
          Array.from({ length: totalPages - 1 }).map((_, idx) => {
            const topOffset = margins.top + (idx + 1) * pageContentHeight;
            return (
              <div
                key={idx}
                data-page-break-indicator="true"
                className="pointer-events-none absolute left-0 right-0 z-20 flex items-center justify-center"
                style={{ top: `${topOffset}px` }}
              >
                <hr className="w-full border-t-2 border-dashed border-rose-500/70" />
                <span className="absolute rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shadow">
                  {t('canvas.pageStarts', { page: idx + 2 })}
                </span>
              </div>
            );
          })}
      </div>
    );
  }
);
ResumeSheet.displayName = 'ResumeSheet';
