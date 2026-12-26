import React from 'react';
import { Check } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  buildTemplateSwitchPatch,
  CV_TEMPLATES,
  resolveTemplateId,
} from '@/lib/templates';
import { loadFontStylesheet } from '@/services/fontsService';
import { usePdfSettingsStore, useResumeStore } from '@/store/useResumeStore';
import type { CvTemplateId } from '@/types/resume';

function StandardTemplatePreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-28 w-full flex-col gap-1.5 overflow-hidden rounded border border-neutral-200 bg-white p-2 text-left text-neutral-800 shadow-sm"
    >
      {/* Left-aligned header with avatar hint */}
      <div className="flex items-center gap-1.5">
        <div className="h-4 w-4 shrink-0 rounded-sm bg-neutral-300" />
        <div className="flex-1 space-y-0.5">
          <div className="h-1.5 w-14 rounded-full bg-neutral-900" />
          <div className="h-1 w-10 rounded-full bg-neutral-500" />
          <div className="flex gap-1 pt-0.5">
            <div className="h-0.5 w-6 rounded-full bg-neutral-400" />
            <div className="h-0.5 w-6 rounded-full bg-neutral-400" />
          </div>
        </div>
      </div>

      {/* Section 1 */}
      <div className="space-y-0.5">
        <div className="border-b border-neutral-300 pb-0.5">
          <div className="h-1 w-9 rounded-full bg-neutral-800" />
        </div>
        <div className="flex justify-between pt-0.5">
          <div className="h-1 w-12 rounded-full bg-neutral-700" />
          <div className="h-0.5 w-5 rounded-full bg-neutral-400" />
        </div>
        <div className="h-0.5 w-full rounded-full bg-neutral-300" />
        <div className="h-0.5 w-5/6 rounded-full bg-neutral-300" />
      </div>

      {/* Section 2 */}
      <div className="space-y-0.5">
        <div className="border-b border-neutral-300 pb-0.5">
          <div className="h-1 w-8 rounded-full bg-neutral-800" />
        </div>
        <div className="flex gap-1 pt-0.5">
          <div className="h-0.5 w-6 rounded-full bg-neutral-600" />
          <div className="h-0.5 w-10 rounded-full bg-neutral-300" />
        </div>
        <div className="flex gap-1">
          <div className="h-0.5 w-5 rounded-full bg-neutral-600" />
          <div className="h-0.5 w-11 rounded-full bg-neutral-300" />
        </div>
      </div>
    </div>
  );
}

function AcademicSerifTemplatePreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-28 w-full flex-col gap-1.5 overflow-hidden rounded border border-neutral-200 bg-white p-2 text-neutral-900 shadow-sm"
      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      {/* Centered uppercase serif header */}
      <div className="flex flex-col items-center gap-0.5 text-center">
        <span className="text-[7px] font-bold uppercase tracking-wider leading-none text-black">
          STANISLAV BELYAEV
        </span>
        <span className="text-[4.5px] leading-none text-neutral-600">
          email • linkedin • github
        </span>
      </div>

      {/* Work Experience block */}
      <div className="space-y-0.5">
        <div className="border-b border-neutral-900 pb-0.5 text-[5.5px] font-bold leading-none text-black">
          Work Experience
        </div>
        <div className="flex justify-between pt-0.5 text-[4.5px] leading-none">
          <span className="font-bold text-black">Deep Learning Researcher</span>
          <span className="text-neutral-700">SF, US</span>
        </div>
        <div className="flex justify-between text-[4.5px] italic leading-none text-neutral-700">
          <span>Neuro</span>
          <span className="not-italic">2018 - 2019</span>
        </div>
        <div className="space-y-0.5 pl-1.5 pt-0.5">
          <div className="h-0.5 w-full rounded-full bg-neutral-400" />
          <div className="h-0.5 w-4/5 rounded-full bg-neutral-400" />
        </div>
      </div>

      {/* Education & Additional Info block */}
      <div className="space-y-0.5">
        <div className="border-b border-neutral-900 pb-0.5 text-[5.5px] font-bold leading-none text-black">
          Education
        </div>
        <div className="flex justify-between pt-0.5 text-[4.5px] leading-none">
          <span className="font-bold text-black">University</span>
          <span className="text-neutral-700">2020</span>
        </div>
      </div>

      <div className="space-y-0.5">
        <div className="border-b border-neutral-900 pb-0.5 text-[5.5px] font-bold leading-none text-black">
          Technical Skills
        </div>
        <div className="h-0.5 w-5/6 rounded-full bg-neutral-500" />
      </div>
    </div>
  );
}

export interface TemplatePickerProps {
  onSelect?: (templateId: CvTemplateId) => void;
}

export function TemplatePicker({ onSelect }: TemplatePickerProps) {
  const { resumeData, updateBasics } = useResumeStore();
  const { pdfSettings, updatePdfSettings } = usePdfSettingsStore();
  const { t } = useLanguage();

  const currentTemplate = resolveTemplateId(pdfSettings.template);

  const handleSelect = (targetTemplate: CvTemplateId) => {
    if (currentTemplate !== targetTemplate) {
      const { pdfPatch, nextAlignment } = buildTemplateSwitchPatch(
        targetTemplate,
        pdfSettings,
        resumeData.basics.alignment
      );
      if (pdfPatch.fontFamily) {
        loadFontStylesheet(pdfPatch.fontFamily);
      }
      updatePdfSettings(pdfPatch);
      if (nextAlignment) {
        updateBasics({ alignment: nextAlignment });
      }
    }
    onSelect?.(targetTemplate);
  };

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {CV_TEMPLATES.map((tpl) => {
        const isSelected = currentTemplate === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            data-testid={`template-option-${tpl.id}`}
            aria-pressed={isSelected}
            onClick={() => handleSelect(tpl.id)}
            className={`group relative flex flex-col gap-2 rounded-lg border p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-border bg-card hover:border-primary/50 hover:bg-accent/30'
            }`}
          >
            {isSelected && (
              <span className="absolute right-3 top-3 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                <Check className="h-2.5 w-2.5" />
              </span>
            )}

            {tpl.id === 'academic-serif' ? (
              <AcademicSerifTemplatePreview />
            ) : (
              <StandardTemplatePreview />
            )}

            <div className="space-y-0.5 px-0.5">
              <p className="text-xs font-semibold leading-tight text-foreground">
                {t(`controls.templates.${tpl.id}.name`)}
              </p>
              <p className="line-clamp-2 text-[10px] leading-snug text-muted-foreground">
                {t(`controls.templates.${tpl.id}.description`)}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
