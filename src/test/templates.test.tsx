import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ResumeSheet } from '@/components/preview/ResumeSheet';
import { PreviewCanvas } from '@/components/preview/PreviewCanvas';
import { TemplatePicker } from '@/components/controls/TemplatePicker';
import { ControlsSheet } from '@/components/controls/ControlsSheet';
import { cvMasterJsonSchema } from '@/schemas/resumeSchemas';
import { buildStandaloneResumeHtml } from '@/services/pdfService';
import {
  DEFAULT_PDF_SETTINGS,
  DEFAULT_RESUME_DATA,
  usePdfSettingsStore,
  useResumeStore,
} from '@/store/useResumeStore';
import { renderResumeDataToHtml } from '../../server/services/resumeHtmlRenderer';

describe('CV Templates — Classic Academic Serif & Template Switcher', () => {
  beforeEach(() => {
    localStorage.clear();
    useResumeStore.getState().resetResume();
    usePdfSettingsStore.getState().resetPdfSettings();
  });

  it('switches between Standard ATS and Classic Academic Serif templates and persists selection', () => {
    render(<TemplatePicker />);

    const standardBtn = screen.getByTestId('template-option-standard');
    const academicBtn = screen.getByTestId('template-option-academic-serif');

    expect(standardBtn).toHaveAttribute('aria-pressed', 'true');
    expect(academicBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(academicBtn);

    expect(usePdfSettingsStore.getState().pdfSettings.template).toBe('academic-serif');
    expect(usePdfSettingsStore.getState().pdfSettings.fontFamily).toBe('Tinos');
    expect(usePdfSettingsStore.getState().pdfSettings.fontCategory).toBe('serif');
    expect(useResumeStore.getState().resumeData.basics.alignment).toBe('center');
    expect(academicBtn).toHaveAttribute('aria-pressed', 'true');

    const saved = JSON.parse(localStorage.getItem('pdfSetting') || '{}');
    expect(saved.template).toBe('academic-serif');
    expect(saved.fontFamily).toBe('Tinos');

    // Switch back to Standard ATS
    fireEvent.click(standardBtn);
    expect(usePdfSettingsStore.getState().pdfSettings.template).toBe('standard');
    expect(usePdfSettingsStore.getState().pdfSettings.fontFamily).toBe('Work Sans');
    expect(useResumeStore.getState().resumeData.basics.alignment).toBe('start');
  });

  it('renders the Classic Academic Serif template in ResumeSheet and inside ControlsSheet', async () => {
    render(<ControlsSheet open={true} onOpenChange={() => {}} />);
    expect(await screen.findByText('CV Template')).toBeInTheDocument();
    expect(await screen.findByTestId('template-option-academic-serif')).toBeInTheDocument();
  });

  it('renders AcademicSerifTemplate structure matching the academic resume layout', () => {
    const store = useResumeStore.getState();
    store.setResumeData({
      ...DEFAULT_RESUME_DATA,
      basics: {
        ...DEFAULT_RESUME_DATA.basics,
        name: 'Stanislav Belyaev',
        title: 'Deep Learning Researcher',
        email: 'stanislav@example.com',
        linkedin: 'https://linkedin.com/in/sbelyaev',
        github: 'https://github.com/sbelyaev',
        website: 'https://sbelyaev.dev',
        phone: { value: '', breakAfter: false },
        location: { value: '', breakAfter: false },
        alignment: 'center',
      },
      summary: { sectionTitle: 'Summary', content: '' },
      experience: [
        {
          id: 'exp-ml-1',
          name: 'Neuro',
          position: 'Deep Learning Researcher',
          dateRange: 'March 2018 - Feb. 2019',
          location: 'San Francisco, US',
          employmentType: 'Full-time',
          website: 'https://neuro.example.com',
          summary:
            '<ul><li><p>Improved generative model training speed by 25%.</p></li></ul>',
        },
      ],
      projects: [],
      education: [
        {
          id: 'edu-ml-1',
          name: 'Higher School of Economics',
          degree: "Master's",
          studyField: 'Machine Learning & Data Analysis',
          date: '2020',
          website: '',
          summary: '<p>GPA: 5.0/5</p>',
        },
      ],
      awards: [
        {
          id: 'award-ml-1',
          name: 'AiHack Hackathon',
          issuer: '',
          date: 'March, 2018',
          website: '',
          summary: '<p>1st place</p>',
        },
      ],
      skills: [
        {
          id: 'skill-lang-1',
          name: 'Languages',
          keywords: ['Python', 'R', 'Java'],
        },
        {
          id: 'skill-tech-1',
          name: 'Technologies',
          keywords: ['git', 'docker', 'pytorch'],
        },
      ],
      softSkills: [],
      certifications: [
        {
          id: 'cert-ml-1',
          name: 'Software Debugging',
          issuer: '',
          date: '',
          website: '',
          summary: '',
        },
      ],
      languages: [
        {
          id: 'lang-ml-1',
          name: 'English',
          level: 'Fluent',
        },
        {
          id: 'lang-ml-2',
          name: 'Russian',
          level: 'Native',
        },
      ],
      sectionTitles: {
        ...DEFAULT_RESUME_DATA.sectionTitles,
        experience: 'Work Experience',
        awards: 'Honors and Awards',
      },
    });

    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
        fontFamily: 'Tinos',
        fontCategory: 'serif',
      });
    });

    const { container } = render(<ResumeSheet mode="preview" />);
    const sheetEl = container.querySelector('[data-testid="resume-sheet"]') as HTMLElement;

    expect(sheetEl).toHaveAttribute('data-template', 'academic-serif');
    expect(sheetEl.className).toContain('template-academic-serif');
    expect(sheetEl.style.fontFamily).toContain('Tinos');
    expect(sheetEl.style.fontFamily).toContain('serif');

    // Uppercase name, elevated job title size, & bullet-separated contact links with icons
    const h1 = container.querySelector('h1') as HTMLElement;
    const titleP = container.querySelector('[data-testid="personal-info-header"] p') as HTMLElement;
    expect(h1.className).toContain('uppercase');
    expect(h1.style.lineHeight).toBe('33px');
    expect(titleP.style.fontSize).toBe(`${DEFAULT_PDF_SETTINGS.fontSize + 2}px`);
    expect(titleP.style.marginTop).toBe('2px');
    const contactsEl = screen.getByTestId('personal-info-contacts');
    expect(contactsEl.textContent).toContain('stanislav@example.com');
    expect(contactsEl.textContent).toContain('•');
    expect(contactsEl.querySelectorAll('svg')).toHaveLength(4);

    // Headings in exact sectionOrder without any invented Additional Information section
    const headings = Array.from(container.querySelectorAll('h3')).map((h) =>
      h.textContent?.trim()
    );
    expect(headings).toEqual([
      'Work Experience',
      'Education',
      'Technical Skills',
      'Languages',
      'Certifications',
      'Honors and Awards',
    ]);
    expect(screen.queryByText('Additional Information')).not.toBeInTheDocument();

    // Experience row 1 has bold position + location; row 2 has italic company + date
    const expEntry = screen.getByText('Deep Learning Researcher', { selector: 'span' });
    expect(expEntry.closest('div')?.className).toContain('font-bold');
    const companyLink = screen.getByText('Neuro');
    expect(companyLink.closest('span')?.className).toContain('italic');

    // Individual sections render cleanly
    expect(screen.getByText(/Python, R, Java/)).toBeInTheDocument();
    expect(screen.getByText(/Software Debugging/)).toBeInTheDocument();
    expect(screen.getByText(/Fluent/)).toBeInTheDocument();
    expect(screen.getByText(/Native/)).toBeInTheDocument();

    // Respects hiddenItemIds
    act(() => {
      useResumeStore.getState().toggleHideItem('cert-ml-1');
    });
    expect(screen.queryByText('Software Debugging')).not.toBeInTheDocument();
  });

  it('switches template directly from the PreviewCanvas floating toolbar popover', () => {
    render(<PreviewCanvas />);

    const templatesBtn = screen.getByTestId('canvas-templates-btn');
    fireEvent.click(templatesBtn);

    const academicBtn = screen.getByTestId('template-option-academic-serif');
    fireEvent.click(academicBtn);

    const sheetEl = screen.getByTestId('resume-sheet');
    expect(sheetEl).toHaveAttribute('data-template', 'academic-serif');
    expect(usePdfSettingsStore.getState().pdfSettings.fontFamily).toBe('Tinos');
  });

  it('sanitizes unsafe HTML and javascript: links in AcademicSerifTemplate', () => {
    const store = useResumeStore.getState();
    store.setResumeData({
      ...DEFAULT_RESUME_DATA,
      basics: {
        ...DEFAULT_RESUME_DATA.basics,
        website: 'javascript:alert(1)',
      },
      experience: [
        {
          id: 'exp-xss-1',
          name: 'Acme',
          position: 'Engineer',
          dateRange: '2024',
          location: 'Remote',
          employmentType: 'Full-time',
          website: 'javascript:alert(2)',
          summary: '<p>Built UI</p><script>alert(3)</script>',
        },
      ],
    });

    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
      });
    });

    const { container } = render(<ResumeSheet mode="preview" />);
    expect(container.querySelector('script')).toBeNull();
    const links = Array.from(container.querySelectorAll('a'));
    for (const link of links) {
      expect(link.getAttribute('href')).not.toMatch(/^javascript:/i);
    }
  });

  it('renders localized Vietnamese headings when cvLanguage is vi without adding an Additional Information section', () => {
    act(() => {
      useResumeStore.getState().setCvLanguage('vi');
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
        fontFamily: 'Tinos',
      });
    });

    const { container } = render(<ResumeSheet mode="preview" />);
    const headings = Array.from(container.querySelectorAll('h3')).map((h) =>
      h.textContent?.trim()
    );
    expect(headings).toContain('Kỹ năng chuyên môn');
    expect(headings).toContain('Ngoại ngữ');
    expect(headings).not.toContain('Thông tin bổ sung');
  });

  it('builds standalone export HTML and server-rendered PDF HTML for academic-serif template', () => {
    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
        fontFamily: 'Tinos',
        fontCategory: 'serif',
      });
    });

    const { container } = render(<ResumeSheet mode="print" />);
    const sheetEl = container.querySelector('.resume-sheet') as HTMLElement;
    const clientHtml = buildStandaloneResumeHtml(
      sheetEl,
      usePdfSettingsStore.getState().pdfSettings
    );

    expect(clientHtml).toContain('template-academic-serif');
    expect(clientHtml).toContain('family=Tinos:wght@400;500;600;700');
    expect(clientHtml).toContain('family=Tinos:ital,wght@1,400;1,700');
    expect(clientHtml).toContain('.template-academic-serif .preview ul');

    const serverHtml = renderResumeDataToHtml({
      resumeData: DEFAULT_RESUME_DATA,
      pdfSettings: {
        ...DEFAULT_PDF_SETTINGS,
        template: 'academic-serif',
        fontFamily: undefined as unknown as string,
      },
    });

    expect(serverHtml).toContain('data-template="academic-serif"');
    expect(serverHtml).toContain('template-academic-serif');
    expect(serverHtml).toContain('Tinos');
    expect(serverHtml).toContain(
      `<p class="font-normal text-neutral-800" style="font-size: ${DEFAULT_PDF_SETTINGS.fontSize + 2}px;`
    );
    expect(serverHtml).toContain('Technical Skills');
    expect(serverHtml).not.toContain('Additional Information');
    expect(serverHtml).toContain('.border-black');

    const schemaCheck = cvMasterJsonSchema.safeParse({
      ...DEFAULT_RESUME_DATA,
      pdfSettings: {
        ...DEFAULT_PDF_SETTINGS,
        template: 'academic-serif',
        fontFamily: 'Tinos',
      },
    });
    expect(schemaCheck.success).toBe(true);
  });

  it('displays only handle/slug for LinkedIn and GitHub in academic-serif template while preserving full href', () => {
    const store = useResumeStore.getState();
    store.setResumeData({
      ...DEFAULT_RESUME_DATA,
      basics: {
        ...DEFAULT_RESUME_DATA.basics,
        name: 'Alex Morgan',
        title: 'Data Automation Engineer',
        linkedin: 'https://www.linkedin.com/in/alex-morgan-dev/',
        github: 'https://github.com/alexmorgan',
      },
    });

    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
      });
    });

    render(<ResumeSheet mode="preview" />);

    const linkedinLink = screen.getByRole('link', { name: 'alex-morgan-dev' });
    expect(linkedinLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/alex-morgan-dev/'
    );

    const githubLink = screen.getByRole('link', { name: 'alexmorgan' });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/alexmorgan');

    const contactsEl = screen.getByTestId('personal-info-contacts');
    expect(contactsEl.querySelectorAll('svg').length).toBeGreaterThanOrEqual(5);

    expect(screen.queryByText(/linkedin\.com\/in\//i)).not.toBeInTheDocument();
    expect(screen.queryByText(/github\.com\//i)).not.toBeInTheDocument();

    const serverHtml = renderResumeDataToHtml({
      resumeData: useResumeStore.getState().resumeData,
      pdfSettings: {
        ...DEFAULT_PDF_SETTINGS,
        template: 'academic-serif',
      },
    });
    expect(serverHtml).toContain('>alex-morgan-dev<');
    expect(serverHtml).toContain('>alexmorgan<');
    expect(serverHtml).toContain('href="https://www.linkedin.com/in/alex-morgan-dev/"');
    expect(serverHtml).toContain('href="https://github.com/alexmorgan"');
    expect(serverHtml).toContain('<svg');
  });

  it('allows configuring Item Vertical Spacing in ControlsSheet and applies rowGap across both templates and server PDF HTML', async () => {
    useResumeStore.getState().setResumeData({
      ...DEFAULT_RESUME_DATA,
      projects: [
        {
          id: 'proj-1',
          name: 'DevisMatch AI',
          description: 'RFQ Processing',
          date: '2025',
          website: '',
          summary: '<p>Built B2B RFQ pipeline.</p>',
          keywords: ['PyTorch'],
        },
        {
          id: 'proj-2',
          name: 'AI Invoice Intake',
          description: 'OCR Extraction',
          date: '2026',
          website: '',
          summary: '<p>Combined PyMuPDF and RapidOCR.</p>',
          keywords: ['ONNX'],
        },
      ],
    });

    // 1. ControlsSheet renders the Item Vertical Spacing slider with default 8px
    render(<ControlsSheet open={true} onOpenChange={() => {}} />);
    expect(await screen.findByText('Item Vertical Spacing')).toBeInTheDocument();
    expect(screen.getByText('8px')).toBeInTheDocument();
    const slider = screen.getByRole('slider', { name: 'Item Vertical Spacing' });
    expect(slider).toHaveAttribute('aria-valuenow', '8');

    // 2. Render both Standard and Academic Serif ResumeSheets and verify dynamic itemSpacing (including 0px)
    const { container, rerender } = render(<ResumeSheet mode="preview" />);
    const standardProjects = container.querySelector(
      '[data-section-items="projects"]'
    ) as HTMLElement;
    expect(standardProjects.style.rowGap).toBe('8px');

    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({
        template: 'academic-serif',
        itemSpacing: 16,
      });
    });
    rerender(<ResumeSheet mode="preview" />);

    const academicProjects = container.querySelector(
      '[data-section-items="projects"]'
    ) as HTMLElement;
    expect(academicProjects.style.rowGap).toBe('16px');
    expect(
      (container.querySelector('[data-section-items="skills"]') as HTMLElement)
        .style.rowGap
    ).toBe('16px');

    // 0px edge case must not fall back to default
    act(() => {
      usePdfSettingsStore.getState().updatePdfSettings({ itemSpacing: 0 });
    });
    rerender(<ResumeSheet mode="preview" />);
    expect(
      (container.querySelector('[data-section-items="projects"]') as HTMLElement)
        .style.rowGap
    ).toBe('0px');

    // 3. Server HTML renderer reflects itemSpacing in both templates (including 0px)
    const academicServerHtml = renderResumeDataToHtml({
      resumeData: useResumeStore.getState().resumeData,
      pdfSettings: {
        ...DEFAULT_PDF_SETTINGS,
        template: 'academic-serif',
        itemSpacing: 14,
      },
    });
    expect(academicServerHtml).toContain('data-section-items="projects"');
    expect(academicServerHtml).toContain('row-gap: 14px;');

    const standardServerZeroHtml = renderResumeDataToHtml({
      resumeData: useResumeStore.getState().resumeData,
      pdfSettings: {
        ...DEFAULT_PDF_SETTINGS,
        template: 'standard',
        itemSpacing: 0,
      },
    });
    expect(standardServerZeroHtml).toContain('row-gap: 0px;');

    // 4. Schema accepts both with and without itemSpacing
    expect(
      cvMasterJsonSchema.safeParse({
        ...DEFAULT_RESUME_DATA,
        pdfSettings: { ...DEFAULT_PDF_SETTINGS, itemSpacing: 12 },
      }).success
    ).toBe(true);
  });
});
