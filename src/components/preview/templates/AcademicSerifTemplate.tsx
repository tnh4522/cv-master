import React from 'react';
import { Calendar, Globe, Mail, MapPin, Phone } from 'lucide-react';
import {
  CustomFieldIcon,
  GithubIcon,
  LinkedInIcon,
} from '@/components/icons/CustomIcons';
import {
  filterVisibleCustomFields,
  formatGithubHandle,
  formatLinkedinHandle,
  getSkillsContainerClass,
  isEmptyRichText,
  isSafePhotoUrl,
  isSectionHidden,
  isUrlValue,
  normalizeHref,
  resolveHeadingLineHeight,
  resolveSkillsSectionHeading,
  sanitizeSummaryHtml,
  stripUrlProtocol,
} from '@/components/preview/resumeRenderHelpers';
import type { ResumeData, SectionKey, SkillsLayoutType } from '@/types/resume';

export interface AcademicSerifTemplateProps {
  resumeData: ResumeData;
  sectionOrder: SectionKey[];
  hiddenItemIds: string[];
  hiddenSections: SectionKey[];
  fontSize: number;
  lineHeightStyle: string;
  verticalSpacing: number;
  sectionGapPx: number;
  itemGapPx: number;
  skillsLayout: SkillsLayoutType;
}

function AcademicSectionHeading({
  title,
  fontSize,
}: {
  title: string;
  fontSize: number;
}) {
  return (
    <h3
      className="mb-1.5 border-b border-black pb-0.5 font-bold text-black"
      style={{ fontSize: `${fontSize + 4}px` }}
    >
      {title}
    </h3>
  );
}

export function AcademicSerifTemplate({
  resumeData,
  sectionOrder,
  hiddenItemIds,
  hiddenSections,
  fontSize,
  lineHeightStyle,
  verticalSpacing,
  sectionGapPx,
  itemGapPx,
  skillsLayout,
}: AcademicSerifTemplateProps) {
  const { basics, sectionTitles } = resumeData;
  const isVi = resumeData.cvLanguage === 'vi';
  const showPhoto = isSafePhotoUrl(basics.photo.url) && basics.photo.visible;

  const alignmentJustifyClass =
    basics.alignment === 'start'
      ? 'justify-start text-left'
      : basics.alignment === 'end'
      ? 'justify-end text-right'
      : 'justify-center text-center';

  const alignmentItemsClass =
    basics.alignment === 'start'
      ? 'items-start text-left'
      : basics.alignment === 'end'
      ? 'items-end text-right'
      : 'items-center text-center';

  const headerLayoutClass =
    basics.alignment === 'start'
      ? 'flex-row items-center justify-between text-left'
      : basics.alignment === 'end'
      ? 'flex-row-reverse items-center justify-between text-right'
      : 'flex-col items-center text-center';

  // Build single bullet-separated contact items list with crisp icons
  const contactItems: Array<{ key: string; node: React.ReactNode }> = [];
  if (basics.email) {
    contactItems.push({
      key: 'email',
      node: (
        <span className="inline-flex items-center gap-1">
          <Mail
            className="h-3.5 w-3.5 shrink-0 text-neutral-700"
            aria-hidden="true"
          />
          <a
            href={`mailto:${basics.email}`}
            className="no-underline hover:underline"
          >
            {basics.email}
          </a>
        </span>
      ),
    });
  }
  if (basics.phone?.value) {
    contactItems.push({
      key: 'phone',
      node: (
        <span className="inline-flex items-center gap-1">
          <Phone
            className="h-3.5 w-3.5 shrink-0 text-neutral-700"
            aria-hidden="true"
          />
          <span>{basics.phone.value}</span>
        </span>
      ),
    });
  }
  if (basics.location?.value) {
    contactItems.push({
      key: 'location',
      node: (
        <span className="inline-flex items-center gap-1">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-neutral-700"
            aria-hidden="true"
          />
          <span>{basics.location.value}</span>
        </span>
      ),
    });
  }
  if (basics.dateOfBirth?.value) {
    contactItems.push({
      key: 'dob',
      node: (
        <span className="inline-flex items-center gap-1">
          <Calendar
            className="h-3.5 w-3.5 shrink-0 text-neutral-700"
            aria-hidden="true"
          />
          <span>{basics.dateOfBirth.value}</span>
        </span>
      ),
    });
  }
  if (basics.linkedin) {
    contactItems.push({
      key: 'linkedin',
      node: (
        <span className="inline-flex items-center gap-1">
          <LinkedInIcon size={14} className="shrink-0 text-neutral-700" />
          <a
            href={normalizeHref(basics.linkedin)}
            target="_blank"
            rel="noreferrer"
            className="no-underline hover:underline"
          >
            {formatLinkedinHandle(basics.linkedin)}
          </a>
        </span>
      ),
    });
  }
  if (basics.github) {
    contactItems.push({
      key: 'github',
      node: (
        <span className="inline-flex items-center gap-1">
          <GithubIcon size={14} className="shrink-0 text-neutral-700" />
          <a
            href={normalizeHref(basics.github)}
            target="_blank"
            rel="noreferrer"
            className="no-underline hover:underline"
          >
            {formatGithubHandle(basics.github)}
          </a>
        </span>
      ),
    });
  }
  if (basics.website) {
    contactItems.push({
      key: 'website',
      node: (
        <span className="inline-flex items-center gap-1">
          <Globe
            className="h-3.5 w-3.5 shrink-0 text-neutral-700"
            aria-hidden="true"
          />
          <a
            href={normalizeHref(basics.website)}
            target="_blank"
            rel="noreferrer"
            className="no-underline hover:underline"
          >
            {stripUrlProtocol(basics.website)}
          </a>
        </span>
      ),
    });
  }

  const filteredCustomFields = filterVisibleCustomFields(
    basics.customFields,
    basics.dateOfBirth?.value,
    basics.github
  );
  for (const field of filteredCustomFields) {
    if (!field.name && !field.value) continue;
    const display = field.name || field.value;
    contactItems.push({
      key: `cf-${field.id}`,
      node: (
        <span className="inline-flex items-center gap-1">
          {field.iconName && (
            <CustomFieldIcon
              iconName={field.iconName}
              size={14}
              className="inline-flex shrink-0 items-center text-neutral-700"
            />
          )}
          {isUrlValue(field.value) ? (
            <a
              href={normalizeHref(field.value)}
              target="_blank"
              rel="noreferrer"
              className="no-underline hover:underline"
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
      ),
    });
  }

  const renderSection = (key: SectionKey) => {
    if (isSectionHidden(key, hiddenSections, resumeData.hiddenSections)) {
      return null;
    }

    if (key === 'summary') {
      const content = resumeData.summary?.content || '';
      if (isEmptyRichText(content)) return null;
      return (
        <div key="summary" className="w-full">
          <AcademicSectionHeading
            title={
              sectionTitles.summary ||
              resumeData.summary?.sectionTitle ||
              'Summary'
            }
            fontSize={fontSize}
          />
          <div
            className="preview text-neutral-900"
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
          <AcademicSectionHeading
            title={sectionTitles.experience || 'Experience'}
            fontSize={fontSize}
          />
          <div
            data-section-items="experience"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                {/* Row 1: Position / Work Title (bold) | Location */}
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-black">
                    <span>{item.position || item.name}</span>
                    {item.employmentType && (
                      <span className="ml-1.5 font-normal text-neutral-700">
                        • {item.employmentType}
                      </span>
                    )}
                  </div>
                  {item.location && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.location}
                    </span>
                  )}
                </div>

                {/* Row 2: Company (italic) | Date Range */}
                {(item.name || item.dateRange) && (
                  <div className="flex items-baseline justify-between gap-2 text-neutral-900">
                    <span className="italic">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="no-underline hover:underline"
                        >
                          {item.name}
                        </a>
                      ) : (
                        item.name
                      )}
                    </span>
                    {item.dateRange && (
                      <span className="shrink-0 whitespace-nowrap">
                        {item.dateRange}
                      </span>
                    )}
                  </div>
                )}

                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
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
          <AcademicSectionHeading
            title={sectionTitles.projects || 'Projects'}
            fontSize={fontSize}
          />
          <div
            data-section-items="projects"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-black">
                    {item.website ? (
                      <a
                        href={normalizeHref(item.website)}
                        target="_blank"
                        rel="noreferrer"
                        className="no-underline hover:underline"
                      >
                        {item.name}
                      </a>
                    ) : (
                      <span>{item.name}</span>
                    )}
                    {item.description && (
                      <span className="ml-1.5 font-normal italic text-neutral-800">
                        — {item.description}
                      </span>
                    )}
                  </div>
                  {item.date && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.date}
                    </span>
                  )}
                </div>
                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
                    style={{ lineHeight: lineHeightStyle }}
                    dangerouslySetInnerHTML={{
                      __html: sanitizeSummaryHtml(item.summary),
                    }}
                  />
                )}
                {item.keywords && item.keywords.length > 0 && (
                  <p
                    className="text-neutral-900"
                    style={{ lineHeight: lineHeightStyle }}
                  >
                    <span className="font-bold text-black">
                      {isVi ? 'Công nghệ: ' : 'Technologies: '}
                    </span>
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
          <AcademicSectionHeading
            title={sectionTitles.research || 'Research'}
            fontSize={fontSize}
          />
          <div
            data-section-items="research"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-black">
                    {item.website ? (
                      <a
                        href={normalizeHref(item.website)}
                        target="_blank"
                        rel="noreferrer"
                        className="no-underline hover:underline"
                      >
                        {item.name}
                      </a>
                    ) : (
                      <span>{item.name}</span>
                    )}
                  </div>
                  {item.date && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.date}
                    </span>
                  )}
                </div>
                {(item.publisher || item.description) && (
                  <div className="text-neutral-800">
                    {item.publisher || item.description}
                  </div>
                )}
                {item.role && (
                  <div className="italic text-neutral-900">{item.role}</div>
                )}
                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
                    style={{ lineHeight: lineHeightStyle }}
                    dangerouslySetInnerHTML={{
                      __html: sanitizeSummaryHtml(item.summary),
                    }}
                  />
                )}
                {item.keywords && item.keywords.length > 0 && (
                  <p
                    className="text-neutral-900"
                    style={{ lineHeight: lineHeightStyle }}
                  >
                    <span className="font-bold text-black">
                      {isVi ? 'Lĩnh vực nghiên cứu: ' : 'Research Topics: '}
                    </span>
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
          <AcademicSectionHeading
            title={sectionTitles.education || 'Education'}
            fontSize={fontSize}
          />
          <div
            data-section-items="education"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-black">
                    {item.website ? (
                      <a
                        href={normalizeHref(item.website)}
                        target="_blank"
                        rel="noreferrer"
                        className="no-underline hover:underline"
                      >
                        {item.name}
                      </a>
                    ) : (
                      <span>{item.name}</span>
                    )}
                  </div>
                  {item.date && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.date}
                    </span>
                  )}
                </div>
                {(item.degree || item.studyField) && (
                  <div className="text-neutral-900">
                    <span>{item.degree}</span>
                    {item.degree && item.studyField && <span> in </span>}
                    <span>{item.studyField}</span>
                  </div>
                )}
                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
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
      const heading = resolveSkillsSectionHeading(
        sectionTitles.skills,
        isVi,
        'Technical Skills'
      );
      return (
        <div key="skills" className="w-full">
          <AcademicSectionHeading title={heading} fontSize={fontSize} />
          <div
            data-testid="skills-layout-container"
            data-section-items="skills"
            className={getSkillsContainerClass(skillsLayout)}
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="w-full text-neutral-900"
                style={{ lineHeight: lineHeightStyle }}
              >
                {item.name && (
                  <span className="font-bold text-black">{item.name}: </span>
                )}
                <span>{(item.keywords || []).join(', ')}</span>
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
      const heading =
        sectionTitles.softSkills || (isVi ? 'Kỹ năng mềm' : 'Soft Skills');
      return (
        <div key="softSkills" className="w-full">
          <AcademicSectionHeading title={heading} fontSize={fontSize} />
          <div
            data-testid="soft-skills-layout-container"
            data-section-items="softSkills"
            className={getSkillsContainerClass(skillsLayout)}
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="w-full text-neutral-900"
                style={{ lineHeight: lineHeightStyle }}
              >
                {item.name && (
                  <span className="font-bold text-black">{item.name}: </span>
                )}
                <span>{(item.keywords || []).join(', ')}</span>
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
          <AcademicSectionHeading
            title={sectionTitles.languages || (isVi ? 'Ngoại ngữ' : 'Languages')}
            fontSize={fontSize}
          />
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
                  className="text-neutral-900"
                  style={{ lineHeight: lineHeightStyle }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-black no-underline hover:underline"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span className="font-bold text-black">
                          {item.name}
                        </span>
                      )}
                      {item.level && (
                        <span className="text-neutral-800">
                          {' '}
                          — {item.level}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-900">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {certText && (
                    <div className="text-neutral-800">{certText}</div>
                  )}
                  {item.description && (
                    <div className="text-neutral-800">{item.description}</div>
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
          <AcademicSectionHeading
            title={
              sectionTitles.certifications ||
              (isVi ? 'Chứng chỉ' : 'Certifications')
            }
            fontSize={fontSize}
          />
          <div
            data-section-items="certifications"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-bold text-black">
                    {item.website ? (
                      <a
                        href={normalizeHref(item.website)}
                        target="_blank"
                        rel="noreferrer"
                        className="no-underline hover:underline"
                      >
                        {item.name}
                      </a>
                    ) : (
                      <span>{item.name}</span>
                    )}
                    {item.issuer && (
                      <span className="ml-1.5 font-normal text-neutral-800">
                        — {item.issuer}
                      </span>
                    )}
                  </div>
                  {item.date && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.date}
                    </span>
                  )}
                </div>
                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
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
          <AcademicSectionHeading
            title={sectionTitles.awards || 'Awards'}
            fontSize={fontSize}
          />
          <div
            data-section-items="awards"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => {
              const hasSummary = !isEmptyRichText(item.summary);
              return (
                <div
                  key={item.id}
                  data-resume-entry="true"
                  className="space-y-0.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-bold text-black">
                      {item.website ? (
                        <a
                          href={normalizeHref(item.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="no-underline hover:underline"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span>{item.name}</span>
                      )}
                      {item.issuer && hasSummary && (
                        <span className="ml-1.5 font-normal text-neutral-800">
                          — {item.issuer}
                        </span>
                      )}
                    </div>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap text-neutral-900">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {item.issuer && !hasSummary && (
                    <div className="text-neutral-900">{item.issuer}</div>
                  )}
                  {hasSummary && (
                    <div
                      className="preview pt-0.5 text-neutral-900"
                      style={{ lineHeight: lineHeightStyle }}
                      dangerouslySetInnerHTML={{
                        __html: sanitizeSummaryHtml(item.summary),
                      }}
                    />
                  )}
                </div>
              );
            })}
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
          <AcademicSectionHeading
            title={sectionTitles.volunteering || 'Volunteering'}
            fontSize={fontSize}
          />
          <div
            data-section-items="volunteering"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="space-y-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-black">
                    {item.position || item.name}
                  </span>
                  {item.location && (
                    <span className="shrink-0 whitespace-nowrap text-neutral-900">
                      {item.location}
                    </span>
                  )}
                </div>
                {(item.name || item.date) && (
                  <div className="flex items-baseline justify-between gap-2 text-neutral-900">
                    <span className="italic">{item.name}</span>
                    {item.date && (
                      <span className="shrink-0 whitespace-nowrap">
                        {item.date}
                      </span>
                    )}
                  </div>
                )}
                {!isEmptyRichText(item.summary) && (
                  <div
                    className="preview pt-0.5 text-neutral-900"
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
          <AcademicSectionHeading
            title={sectionTitles.interests || (isVi ? 'Sở thích' : 'Interests')}
            fontSize={fontSize}
          />
          <div
            data-section-items="interests"
            className="flex flex-col"
            style={{ rowGap: `${itemGapPx}px` }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                data-resume-entry="true"
                className="text-neutral-900"
                style={{ lineHeight: lineHeightStyle }}
              >
                <span className="font-bold text-black">{item.name}</span>
                {item.description && (
                  <span className="text-neutral-800"> — {item.description}</span>
                )}
                {item.keywords && item.keywords.length > 0 && (
                  <span className="text-neutral-800">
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

  return (
    <div
      className="flex flex-1 flex-col w-full preview"
      style={{ gap: sectionGapPx }}
    >
      {/* Classic Centered Serif Header */}
      <header
        data-testid="personal-info-header"
        className={`flex gap-3 ${headerLayoutClass}`}
        style={{
          marginBottom: `${Math.max(8, (verticalSpacing ?? 3) * 4)}px`,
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
          className={`flex flex-1 flex-col w-full ${alignmentItemsClass}`}
          style={{ lineHeight: lineHeightStyle }}
        >
          {basics.name && (
            <h1
              className="font-bold uppercase tracking-wide text-black"
              style={{
                fontSize: `${fontSize + 12}px`,
                lineHeight: resolveHeadingLineHeight(
                  fontSize + 12,
                  lineHeightStyle
                ),
              }}
            >
              {basics.name}
            </h1>
          )}
          {basics.title && (
            <p
              className="font-normal text-neutral-800"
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
          {contactItems.length > 0 && (
            <div
              data-testid="personal-info-contacts"
              className={`flex flex-wrap items-center gap-y-0.5 w-full text-neutral-900 ${alignmentJustifyClass}`}
              style={{
                fontSize: `${Math.max(10, fontSize - 1)}px`,
                lineHeight: lineHeightStyle,
                marginTop: '3px',
              }}
            >
              {contactItems.map((item, idx) => (
                <React.Fragment key={item.key}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="mx-1.5 text-neutral-500"
                    >
                      •
                    </span>
                  )}
                  {item.node}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </header>

      {sectionOrder.map((sectionKey) => renderSection(sectionKey))}
    </div>
  );
}
