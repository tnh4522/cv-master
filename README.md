# CV Master

<div align="center">

<img src="./public/logo.svg" alt="CV Master Logo" width="72" height="72" />

**An open-source, ATS-friendly CV & Resume Builder with real-time A4 WYSIWYG preview, multiple templates, Google Gemini AI assistance, and a stateless Chromium PDF export backend.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-2.1-FCC72B?logo=vitest&logoColor=black)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Getting Started](#getting-started) • [API Endpoints](#stateless-pdf-backend-api) • [Environment Variables](#environment-variables) • [Testing](#testing) • [Deployment](#deployment)

</div>

---

## Overview

**CV Master** is a modern, database-free web application for crafting clean, recruiter-ready resumes optimized for **Applicant Tracking Systems (ATS)**.

All resume content and styling preferences persist automatically in the browser (`localStorage`), while an integrated **stateless Express + Headless Chromium backend** renders print-accurate A4 PDFs locally (via Vite middleware or standalone Node.js) and in serverless environments such as **Vercel** (`@sparticuz/chromium`). Optional **Google Gemini AI** integration powers inline copy editing, full-CV translation, and job-targeted ATS evaluation—with deterministic local fallbacks so every workflow continues working offline without an API key.

---

## Features

### 1. Comprehensive Resume Content Management
- **Personal Information**: Full name, job title/headline, email, phone, date of birth, location, LinkedIn, GitHub, portfolio/website, and arbitrary custom fields with selectable icons and line-break controls.
- **Profile Photo Controls**: Direct file upload (`PNG`, `JPG`, `WebP` up to `2 MB`) or remote image URL, adjustable size (`40px–200px`), border radius (`0px–100px`), and show/hide toggle.
- **Rich Text Editing**: Powered by TipTap (`bold`, `italic`, bullet/ordered lists, links, undo/redo) with built-in AI writing controls.
- **12 Structured Resume Sections**:
  - **Summary** — Professional profile and career overview.
  - **Work Experience** — Company, role, date range, location, employment type (`Full-time`, `Part-time`, `Freelance`, `Internship`, `Remote`), link, and rich-text impact bullets.
  - **Projects** — Name, subtitle, date, demo/repository link, summary, and drag-and-drop reorderable technology tags.
  - **Research** — Paper/project title, role/authors, journal/conference/institution, date, DOI/URL, summary, and research topic tags.
  - **Education** — Institution, degree, field of study, dates, website, and honors/coursework notes.
  - **Technical Skills** — Grouped skill categories with reorderable tags and 3 layout modes (`Inline`, `Grid Col` 2-column, `Grid Row` single-column).
  - **Soft Skills** — Optional category grouping, one-click quick suggestions, and reorderable tags.
  - **Languages** — Proficiency level, certification (e.g., IELTS, TOEIC, DELF, JLPT), score, issue date, credential link, and AI-assisted proficiency descriptions.
  - **Certifications** — Credential name, issuer, date, verification URL, and summary.
  - **Awards** — Award title, issuing organization, date, link, and description.
  - **Volunteering** — Organization, role, date, location, and contributions.
  - **Interests** — Hobby/interest title with AI-assisted descriptions and keyword tag suggestions.

### 2. Templates, Layout & Real-Time A4 Preview
- **Multiple ATS-Ready Templates**:
  - **Standard ATS**: Clean single-column modern layout with contact icons, avatar support, and configurable header alignment (`Left`, `Center`, `Right`).
  - **Classic Academic**: Centered uppercase serif header (`Tinos`), bold horizontal section rules, compact LinkedIn/GitHub handles with full clickable links, and academic/research typography.
- **Interactive A4 Canvas (`210mm × 297mm`)**: Smooth zoom, pan, recenter, scroll-behavior toggle (pan vs. zoom), quick template switcher popover, and toggleable dashed **A4 Page Break Indicators** (automatically stripped during print/PDF export).
- **Fine-Grained Controls & Styling**:
  - **Section & Item Reordering**: Drag-and-drop (`@dnd-kit`) and quick move-up/move-down buttons for both top-level sections and individual entries, plus one-click reset to default order.
  - **Non-Destructive Visibility**: Hide/show individual items or entire sections from preview & PDF without deleting them, duplicate entries in one click, and rename any section heading.
  - **Typography & Spacing**: Curated Google Fonts browser across 6 categories (`ATS-Friendly`, `Sans-serif`, `Serif`, `Display`, `Monospace`, `Handwriting`), Font Size (`12–18px`), Line Height (`1.00–2.50rem`), Section Vertical Spacing, Item Vertical Spacing (`0–24px`), and independent per-side page margins (`Top`, `Bottom`, `Left`, `Right`: `0–80px`).

### 3. Google Gemini AI Assistant & ATS Review (`/review`)
- **Inline Editor AI Tools** (powered by `@google/genai` Interactions API):
  - **Improve Writing**: Refines bullets and summaries with stronger action verbs while preserving HTML tags.
  - **Fix Typos**: Corrects spelling, grammar, and punctuation in place.
  - **Customize Tone**: 6 presets — `Shorter`, `Longer`, `More Formal`, `More Informal`, `More Creative`, and `More Technical`.
- **AI CV Review & ATS Dashboard (`/review`)**:
  - Evaluates your resume against a target job title and job description (minimum 100 characters).
  - Displays circular gauges for **Overall Score** and **Job Fit %**, candidate fit level badge, and estimated improvement time.
  - Organized across 4 tabs: **Overview**, **Detailed Analysis**, **Recommendations** (prioritized), and **Improvements** (interactive checklist).
- **Offline Local Fallbacks**: When `VITE_GEMINI_API_KEY` is omitted or unreachable, deterministic local adapters keep all writing, translation, import, and review workflows functional.

### 4. Bilingual Support (English & Vietnamese)
- **Decoupled UI & CV Languages**:
  - **Interface Language (`EN` / `VI`)** defaults to English and controls application chrome (menus, buttons, tooltips, dialogs) without touching resume data.
  - **CV & AI Language (`EN` / `VI`)** independently controls CV section titles, template labels, and the response language of all AI writing and review tools.
- **Full-CV AI Translation**: Translate every resume section between English and Vietnamese while preserving formatting, HTML tags, dates, and URLs.

### 5. Import, Smart Merge & Modular JSON Workflows
- **Import CV**:
  - **CV Master JSON (`.json`)**: Zod-validated backup restoration with choice of **Replace** or **Merge** mode.
  - **PDF Resume (`.pdf`)**: Text extraction with live preview and structured field mapping.
  - **Image Resume (`.png`, `.jpg`, `.jpeg`)**: Vision-based extraction with a 6-signal heuristic validator.
- **Smart CV Merge**: Upload one or multiple `.json` files to fill missing personal info, merge new sections/items, and deduplicate skill keywords without overwriting existing edits—complete with a pre-merge diff preview.
- **Per-Section JSON Import & Export**: Paste or upload `.json` snippets (with sample templates) directly into any section, or export any individual section as an array or wrapped JSON object (optionally excluding hidden items).

### 6. Print-Accurate A4 PDF Export & Security
- **Stateless Chromium PDF Engine**: Renders A4 PDFs with exact fonts, margins, and pagination rules (`break-inside: avoid`, `break-after: avoid`), plus RFC 6266/5987 Unicode `Content-Disposition` filenames and automatic browser-print fallback.
- **Defense-in-Depth Hardening**:
  - Strict HTML/XSS sanitization strips `<script>`, `<iframe>`, `<object>`, `<embed>`, inline `on*` handlers, and dangerous URL protocols (`javascript:`, `vbscript:`, `data:text/html`) on both client and server.
  - SSRF/LFI request guard in the PDF renderer blocks `file://`, `localhost`, and private/cloud-metadata IP ranges.
- **Responsive & Accessible UI**: Desktop 3-column workspace (`SectionNavRail` + `EditorPanel` + `PreviewCanvas`), mobile `Content / Preview` tab switcher, and persisted Light/Dark theme.

---

## Architecture

CV Master uses a **zero-database** architecture:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         Browser (React + Vite)                          │
│  Zustand Stores (localStorage)  •  TipTap Editor  •  Live A4 Preview   │
│  Gemini AI Client (@google/genai) + Deterministic Offline Fallbacks     │
└─────────────────────────────┬───────────────────────────────────────────┘
                              │ POST /api/pdf (HTML or ResumeData JSON)
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│            Stateless PDF Backend (Express 5 + Zod + Puppeteer)          │
│  • Local Dev / Preview: Mounted via Vite plugin (server/vitePlugin.ts)  │
│  • Standalone Node.js:  server/index.ts (serves dist/ + API)            │
│  • Vercel Serverless:   api/pdf.ts, api/health.ts, api/upload-photo.ts  │
│  • Rendering Engine:    Local Chrome/Edge or @sparticuz/chromium        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript 5.6, Vite 5.4, React Router 6 |
| **UI & Styling** | Tailwind CSS 3.4, Radix UI Primitives, Lucide React, `cmdk` |
| **State Management** | Zustand 5 (with `localStorage` persistence) |
| **Forms & Validation** | React Hook Form 7, Zod 3 |
| **Rich Text & DnD** | TipTap 2, `@dnd-kit/core`, `@dnd-kit/sortable`, `react-zoom-pan-pinch` |
| **AI Integration** | Google GenAI SDK (`@google/genai` Interactions API) |
| **Stateless PDF Backend** | Express 5, `puppeteer-core`, `@sparticuz/chromium`, `tsx` |
| **Testing** | Vitest 2, Testing Library (`@testing-library/react`), Supertest, jsdom |

---

## Getting Started

### Prerequisites
- **Node.js** `18.x` or later (`20.x+` recommended)
- **npm** (or compatible package manager)
- *(Optional for local server-side PDF rendering)* Google Chrome, Microsoft Edge, or Chromium installed locally

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/tnh4522/cv-master.git
   cd cv-master
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**:
   Create a `.env.local` file in the project root:
   ```env
   VITE_GEMINI_API_KEY=your_google_gemini_api_key
   VITE_GEMINI_MODEL=gemini-3.8-flash
   ```
   > **Note:** No API key is required to run the app. Without `VITE_GEMINI_API_KEY`, CV Master automatically uses built-in local fallbacks for writing tools, translation, and ATS review.

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173). The stateless PDF backend routes (`/api/pdf`, `/api/health`, `/api/upload-photo`) are automatically mounted inside Vite's dev server.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with embedded stateless PDF backend middleware |
| `npm run server` | Run standalone Express PDF backend on `http://localhost:3001` |
| `npm run dev:server` | Run standalone backend in watch mode (`tsx watch`) |
| `npm run build` | Run TypeScript type check (`tsc -b`) and create production build in `dist/` |
| `npm start` | Build frontend and launch unified Express server serving `dist/` + PDF API |
| `npm run preview` | Preview production build with embedded PDF backend middleware |
| `npm test` | Run the full Vitest test suite once |
| `npm run test:watch` | Run Vitest in interactive watch mode |

---

## Project Structure

```text
cv-master/
├── api/                          # Vercel serverless function entrypoints
│   ├── health.ts                 # GET /api/health
│   ├── pdf.ts                    # POST /api/pdf
│   └── upload-photo.ts           # POST /api/upload-photo
├── server/                       # Stateless Express + Puppeteer PDF backend
│   ├── schemas/
│   │   └── pdfSchema.ts          # Zod schemas & per-side margin resolver
│   ├── services/
│   │   ├── academicSerifHtmlRenderer.ts
│   │   ├── htmlNormalizer.ts     # A4 CSS, XSS sanitizer, RFC 5987 headers
│   │   ├── pdfGenerator.ts       # Local Chrome/Edge & @sparticuz/chromium engine
│   │   └── resumeHtmlRenderer.ts # Server-side ResumeData -> HTML renderer
│   ├── app.ts                    # Express app factory (zero database)
│   ├── index.ts                  # Standalone production server entrypoint
│   └── vitePlugin.ts             # Vite dev/preview middleware plugin
├── src/
│   ├── components/
│   │   ├── controls/             # ControlsSheet, TemplatePicker, FontPicker, DndSections
│   │   ├── editor/               # BasicsEditor, SummaryEditor, SectionListEditor, RichTextEditor
│   │   ├── icons/                # Custom SVG & section icons
│   │   ├── layout/               # Header, CvLanguageSelector
│   │   ├── modals/               # SectionDialogs, Download, Import, Merge, AI Review, Translate, Section JSON
│   │   ├── preview/              # PreviewCanvas, ResumeSheet, templates/AcademicSerifTemplate
│   │   └── ui/                   # Radix UI primitives, form helpers, toast notifications
│   ├── context/                  # LanguageContext, ThemeContext, DialogContext
│   ├── lib/                      # i18n dictionaries, templates registry, config & utilities
│   ├── pages/                    # WorkspacePage (/), ReviewPage (/review)
│   ├── schemas/                  # Zod schemas for resume, sections, and JSON backups
│   ├── services/                 # aiService, pdfService, importService, mergeService, sectionJsonService, fontsService, photoService
│   ├── store/                    # Zustand stores (useResumeStore, usePdfSettingsStore, useReviewStore)
│   ├── test/                     # Automated Vitest test suites
│   └── types/                    # Shared TypeScript interfaces
├── docs/                         # Technical specifications & progress documentation
├── public/                       # Static assets (logo.svg)
├── vercel.json                   # Vercel rewrites & serverless function config
├── vite.config.ts                # Vite & Vitest configuration
├── tailwind.config.js            # Tailwind CSS configuration
└── tsconfig.json                 # TypeScript configuration
```

---

## Stateless PDF Backend API

The backend requires **no database** and exposes the following endpoints (available under both `/api/*` and root aliases):

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` (or `/health`) | Returns service health, stateless/database-free status, and Chromium availability. |
| `POST` | `/api/pdf` (or `/pdf`) | Renders an A4 PDF binary (`application/pdf`) from either pre-rendered `htmlContent` or structured `resumeData` + `pdfSettings` JSON (max payload `15 MB`). |
| `POST` | `/api/upload-photo` (or `/upload-photo`) | Validates and echoes base64 image data URLs (`PNG`, `JPEG`, `WebP`, `<= 2 MB`) statelessly. |

---

## Environment Variables

All environment variables are optional and can be defined in `.env.local` (for local development) or your hosting provider's environment settings:

| Variable | Required | Default | Description |
|---|:---:|---|---|
| `VITE_GEMINI_API_KEY` | No | — | Google Gemini API key for `@google/genai` Interactions API features. |
| `VITE_GEMINI_MODEL` | No | `gemini-3.8-flash` | Gemini model identifier used for writing tools, translation, and ATS review. |
| `VITE_GOOGLE_FONTS_API_KEY` | No | — | Optional Google Fonts API key for dynamic catalog fetching (falls back to built-in curated catalog). |
| `VITE_PDF_API_URL` | No | `/api/pdf` | Override URL for an external PDF rendering endpoint. |
| `VITE_PHOTO_UPLOAD_URL` | No | — | Optional remote photo upload endpoint (defaults to local base64 Data URL persistence). |
| `PORT` | No | `3001` | Port used by the standalone Express backend (`npm run server` / `npm start`). |
| `PUPPETEER_EXECUTABLE_PATH` | No | Auto-detected | Explicit path to Chrome, Edge, or Chromium binary for local headless PDF generation (`CHROME_PATH` and `EDGE_PATH` are also checked). |

---

## Testing

Run the full automated test suite with Vitest:

```bash
# Run all tests once
npm test

# Watch mode
npm run test:watch
```

### Test Suites (`src/test/`)
- **`phase2.test.tsx`**: Zustand stores, Zod validation schemas, `localStorage` hydration, legacy DOB deduplication, custom fields, and `ResumeSheet` rendering.
- **`phase3.test.tsx`**: PDF/Image/JSON import workflows, 6-signal image heuristic validator, profile photo validation, and Smart CV Merge.
- **`phase4.test.tsx`**: Gemini AI service adapter, 6 tone presets, empty-resume guard clauses, `/review` dashboard, full-CV translation, and independent UI vs. CV language handling.
- **`phase5.test.tsx`**: Full CRUD across all sections (`experience` through `research`, `softSkills`, `interests`), responsive desktop/mobile layouts, theme persistence, A4 page-break rendering & stripping, offline resilience, XSS sanitization, and UI language switching.
- **`dnd-sections.test.tsx`**: Section drag-and-drop/button reordering, reset order, and per-section item reordering.
- **`section-json.test.tsx`**: Modular per-section JSON parsing, sample loading, validation errors, and array/wrapped JSON export.
- **`templates.test.tsx`**: Standard ATS vs. Classic Academic Serif switching, handle-only social links, item vertical spacing (`0–24px`), client/server HTML parity, and XSS safety.
- **`pdf-backend.test.tsx`**: Stateless Express API endpoints (`/api/health`, `/api/pdf`, `/api/upload-photo`), HTML normalization, RFC 5987 Unicode filenames, SSRF/LFI URL blocking, and headless Chromium A4 PDF generation.

---

## Deployment

### Deploying to Vercel

CV Master includes a preconfigured [`vercel.json`](./vercel.json) and serverless functions under [`api/`](./api/):

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com/).
2. Configure optional environment variables (such as `VITE_GEMINI_API_KEY`) in the Vercel project settings.
3. Deploy — Vercel builds the Vite frontend and deploys `/api/pdf`, `/api/health`, and `/api/upload-photo` automatically using `@sparticuz/chromium` with a `60s` max duration.

### Self-Hosting (Single Node.js Server)

```bash
npm install
npm start
```

This builds `dist/` and starts the Express server serving both the SPA frontend and the stateless PDF API on `http://localhost:3001` (configurable via `PORT`).

---

## Contributing

Contributions, bug reports, and feature requests are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Make your changes and add/update tests.
4. Verify the build and tests pass (`npm run build && npm test`).
5. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`git commit -m "feat: add your feature"`).
6. Push your branch and open a Pull Request.

---

## License

This project is open-source and available under the **MIT License**.
