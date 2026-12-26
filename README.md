<div align="center">

<img src="./public/logo.svg" alt="CV Master Logo" width="76" height="76" />

# CV Master

**Open-source, ATS-friendly CV & Resume Builder with real-time A4 WYSIWYG preview, multi-template rendering, Google Gemini AI assistance, and a stateless Chromium PDF engine.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5.3-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-77_Tests_Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](#license)

<p>
  <a href="#key-highlights">Highlights</a> •
  <a href="#templates">Templates</a> •
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#api-reference">API Reference</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#testing">Testing</a>
</p>

</div>

---

## Key Highlights

**CV Master** is a local-first, database-free resume workspace built to produce crisp, recruiter-ready A4 documents that parse reliably across modern **Applicant Tracking Systems (ATS)**.

| Pillar | What You Get |
|---|---|
| **Local-First & Zero Database** | All resume data, styling preferences, and theme settings persist automatically in `localStorage`. No accounts, no tracking, and zero server-side data storage. |
| **Print-Accurate A4 PDF Engine** | Stateless Express 5 + `puppeteer-core` backend renders pixel-accurate A4 PDFs via local Chrome/Edge or `@sparticuz/chromium` on Vercel Serverless, with automatic browser-print fallback. |
| **Multi-Template & WYSIWYG Canvas** | Live `210mm × 297mm` A4 preview with zoom/pan, dashed multi-page break indicators, drag-and-drop section/item reordering, and granular typography, spacing, and per-side margin controls. |
| **Google Gemini AI + Offline Fallbacks** | Inline copy editing (*Improve Writing*, *Fix Typos*, 6 *Customize Tone* presets), full-CV translation, and a 4-tab ATS Review Dashboard (`/review`) powered by `@google/genai` with deterministic offline fallbacks. |
| **Decoupled Bilingual UX (EN / VI)** | Application UI language (`EN` / `VI`, English default) operates independently from CV content & AI response language (`EN` / `VI`). |
| **Modular Import, Merge & JSON** | Import from PDF, Image, or JSON; smart-merge multiple `.json` backups without overwriting existing edits; import/export any individual section as JSON. |

---

## Templates

Switch seamlessly between ATS-optimized templates from either the **Controls & Styling** drawer or the floating **Preview Canvas** toolbar—both templates share client/server HTML parity for identical browser previews and PDF exports.

| Template | ID | Default Font | Header & Visual Style | Best Suited For |
|---|---|---|---|---|
| **Standard ATS** | `standard` | `Work Sans` | Clean single-column modern layout, optional profile photo, contact icons, configurable alignment (`Left` / `Center` / `Right`). | Software engineering, product, design, and general industry roles. |
| **Classic Academic** | `academic-serif` | `Tinos` | Centered uppercase serif header, bold horizontal section rules, compact handle-only LinkedIn & GitHub links with full clickable URLs. | Academic CVs, research positions, ML/data science, and formal corporate roles. |

---

## Features

### Resume Content & Structured Sections

CV Master provides rich-text editing via **TipTap** (`bold`, `italic`, bullet/ordered lists, links, undo/redo) across **Personal Information** (including profile photo upload `PNG/JPG/WebP ≤ 2 MB`, adjustable size `40–200px`, border radius `0–100px`, LinkedIn, GitHub, portfolio, date of birth, and custom icon fields) plus **12 structured sections**:

| Section | Key Capabilities |
|---|---|
| **Summary** | Rich-text professional profile with inline AI refinement tools. |
| **Work Experience** | Company, position, date range, location, employment type (`Full-time`, `Part-time`, `Freelance`, `Internship`, `Remote`), website, and rich-text impact bullets. |
| **Projects** | Name, subtitle, date, live/repo URL, summary, and drag-and-drop reorderable technology tags. |
| **Research** | Paper/project title, role/authors, journal/conference/institution, date, DOI/URL, summary, and research topic tags. |
| **Education** | Institution, degree, field of study, date range, website, and honors/coursework notes. |
| **Technical Skills** | Categorized skill groups with reorderable tags and 3 layout modes: `Inline`, `Grid Col` (2 columns), and `Grid Row` (1 column). |
| **Soft Skills** | Optional grouping, one-click quick suggestions, and reorderable tags. |
| **Languages** | Proficiency level, certificate (IELTS, TOEIC, DELF, JLPT, etc.), score, issue date, credential URL, and AI-assisted descriptions. |
| **Certifications** | Credential name, issuer, date, verification URL, and summary. |
| **Awards** | Title, issuer, date, link, and description. |
| **Volunteering** | Organization, role, date, location, and contributions. |
| **Interests** | Hobby title with AI-assisted descriptions and tag suggestions. |

### Layout, Typography & Canvas Controls
- **Live A4 Canvas (`794px × 1122.5px`)**: Smooth zoom, pan, recenter, scroll-mode toggle (pan vs. zoom), and toggleable **A4 Page Break Indicators** (automatically stripped from print and exported PDFs).
- **Drag-and-Drop & Non-Destructive Editing**: Reorder both top-level sections and individual entries via `@dnd-kit` or move-up/move-down buttons, reset section order in one click, rename any section title, duplicate items, and hide/show individual entries or entire sections without deleting data.
- **Typography & Spacing**: Google Fonts browser across 6 curated categories (`ATS-Friendly`, `Sans-serif`, `Serif`, `Display`, `Monospace`, `Handwriting`), Font Size (`12–18px`), Line Height (`1.00–2.50rem`), Section Vertical Spacing, Item Vertical Spacing (`0–24px`), and independent per-side page margins (`Top`, `Bottom`, `Left`, `Right`: `0–80px`).

### AI Writing Assistant & ATS Review (`/review`)
- **Inline Rich-Text AI Toolbar** (`@google/genai` Interactions API):
  - **Improve Writing** — Strengthens phrasing with action verbs while preserving HTML tags.
  - **Fix Typos** — Corrects spelling, grammar, and punctuation in place.
  - **Customize Tone** — 6 presets: `Shorter`, `Longer`, `More Formal`, `More Informal`, `More Creative`, and `More Technical`.
- **AI CV Review & ATS Evaluation (`/review`)**:
  - Analyzes your resume against a target job title and job description (minimum 100 characters).
  - Visualizes **Overall Score** and **Job Fit %** via SVG gauges alongside a candidate fit badge and estimated improvement time.
  - Presents actionable insights across 4 tabs: **Overview**, **Detailed Analysis**, **Recommendations**, and **Improvements** (interactive checklist).
- **Full-CV Translation**: Translates all sections between English and Vietnamese while keeping HTML structure, dates, contact details, and links intact.
- **Graceful Offline Fallbacks**: If `VITE_GEMINI_API_KEY` is not set or the API is unavailable, deterministic local adapters handle every AI workflow seamlessly.

### Import, Smart Merge & Modular JSON
- **Import CV**: Restore Zod-validated CVMaster `.json` backups (in **Replace** or **Merge** mode), extract and map text from `.pdf` resumes with live extracted-text preview, or parse resume images (`.png`, `.jpg`, `.jpeg`) gated by a 6-signal heuristic validator.
- **Smart CV Merge**: Upload one or multiple `.json` files to fill missing personal fields, append new sections/entries, and deduplicate skill tags into your active CV with a live pre-merge diff preview.
- **Per-Section JSON Import & Export**: Paste or upload `.json` payloads (with sample templates) into any section, or export any single section as an array or wrapped object (with an option to exclude hidden items).

---

## Architecture

CV Master operates with **zero database dependencies**. The stateless Express 5 PDF backend runs transparently across three environments using a single shared application factory ([`server/app.ts`](./server/app.ts)):

```mermaid
flowchart LR
    subgraph Browser["Browser Client (React 18 + Vite)"]
        UI["Workspace & /review UI\n(TipTap • DnD Kit • Tailwind)"]
        Store["Zustand Stores\n(localStorage persistence)"]
        AI["Gemini AI Adapter\n(@google/genai + Offline Fallback)"]
        UI <--> Store
        UI <--> AI
    end

    subgraph Backend["Stateless PDF Backend (Express 5 + Zod)"]
        API["/api/pdf • /api/health • /api/upload-photo"]
        Norm["HTML Normalizer & Renderer\n(XSS Strip • A4 CSS • RFC 5987)"]
        PDF["Headless Chromium Engine\n(Local Chrome/Edge or @sparticuz/chromium)"]
        API --> Norm --> PDF
    end

    subgraph Runtimes["Deployment Targets"]
        Vite["Vite Dev / Preview Middleware\n(server/vitePlugin.ts)"]
        Node["Standalone Node.js Server\n(server/index.ts)"]
        Vercel["Vercel Serverless Functions\n(api/*.ts + vercel.json)"]
    end

    UI -- "POST /api/pdf\n(htmlContent or resumeData JSON)" --> API
    PDF -- "application/pdf binary" --> UI
    Backend --- Vite
    Backend --- Node
    Backend --- Vercel
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend Core** | React `18.3`, TypeScript `5.6`, Vite `5.4`, React Router `6` |
| **UI & Design System** | Tailwind CSS `3.4`, Radix UI Primitives, Lucide React, `cmdk` |
| **State & Validation** | Zustand `5`, React Hook Form `7.5`, Zod `3.23` |
| **Editors & Interaction** | TipTap `2.9`, `@dnd-kit/core`, `@dnd-kit/sortable`, `react-zoom-pan-pinch` |
| **AI Integration** | Google GenAI SDK (`@google/genai` `2.32`, Interactions API) |
| **Stateless PDF Engine** | Express `5.3`, `puppeteer-core` `25.17`, `@sparticuz/chromium`, `tsx` |
| **Testing** | Vitest `2.1`, React Testing Library `16`, Supertest `7.3`, jsdom |

---

## Getting Started

### Prerequisites
- **Node.js** `18.x` or later (`20.x+` recommended)
- **npm** (or a compatible package manager)
- *(Optional for local server-side PDF rendering)* Google Chrome, Microsoft Edge, or Chromium installed locally

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/tnh4522/cv-master.git
cd cv-master

# 2. Install dependencies
npm install

# 3. Start development server (includes embedded stateless PDF backend)
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

To enable live Google Gemini AI features, create a `.env.local` file in the project root:

```env
VITE_GEMINI_API_KEY=your_google_gemini_api_key
VITE_GEMINI_MODEL=gemini-3.8-flash
```

> **Tip:** `VITE_GEMINI_API_KEY` is completely optional. Without it, CV Master automatically falls back to built-in deterministic processors for writing assistance, translation, and ATS scoring.

### Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server with embedded stateless PDF backend middleware (`/api/*`). |
| `npm run server` | Run the standalone Express PDF backend on `http://localhost:3001`. |
| `npm run dev:server` | Run the standalone backend in watch mode via `tsx watch`. |
| `npm run build` | Type-check (`tsc -b`) and compile production assets into `dist/`. |
| `npm start` | Build frontend assets and start a single Express server serving both `dist/` and the PDF API. |
| `npm run preview` | Preview the production Vite build with embedded PDF backend middleware. |
| `npm test` | Run all Vitest test suites once. |
| `npm run test:watch` | Run Vitest in interactive watch mode. |

---

## API Reference

All endpoints are stateless, require no database, and are exposed under both `/api/*` and root aliases.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` *(alias: `/health`)* | Returns service health, `database: "none"`, `stateless: true`, and Chromium availability. |
| `POST` | `/api/pdf` *(alias: `/pdf`)* | Generates an A4 PDF binary (`application/pdf`) from either `htmlContent` or structured `resumeData` + `pdfSettings` JSON (max body: `15 MB`). |
| `POST` | `/api/upload-photo` *(alias: `/upload-photo`)* | Validates base64 image Data URLs (`PNG`, `JPEG`, `WebP`, `≤ 2 MB`) and echoes the sanitized URL statelessly. |

### Example: Generate PDF from Structured JSON

```bash
curl -X POST http://localhost:3001/api/pdf \
  -H "Content-Type: application/json" \
  -o resume.pdf \
  -d '{
    "resumeData": {
      "basics": {
        "name": "Alex Morgan",
        "title": "Senior Software Engineer",
        "email": "alex.morgan@example.com"
      },
      "summary": {
        "sectionTitle": "Summary",
        "content": "<p>Full-stack engineer focused on scalable web systems.</p>"
      }
    },
    "pdfSettings": {
      "template": "academic-serif",
      "fontFamily": "Tinos",
      "itemSpacing": 8,
      "margin": { "TOP": 24, "BOTTOM": 24, "LEFT": 28, "RIGHT": 28 }
    },
    "fileName": "Alex Morgan-Senior Software Engineer.pdf"
  }'
```

**Response headers:**
- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="Alex Morgan-Senior Software Engineer.pdf"; filename*=UTF-8''...`
- `Cache-Control: no-store, no-cache, must-revalidate`

---

## Environment Variables

Every environment variable is optional:

| Variable | Default | Description |
|---|---|---|
| `VITE_GEMINI_API_KEY` | — | Google Gemini API key for `@google/genai` Interactions API features. |
| `VITE_GEMINI_MODEL` | `gemini-3.8-flash` | Gemini model used for writing tools, translation, and ATS review. |
| `VITE_GOOGLE_FONTS_API_KEY` | — | Optional Google Fonts API key for dynamic catalog loading (falls back to curated built-in catalog). |
| `VITE_PDF_API_URL` | `/api/pdf` | Override URL for an external PDF rendering backend. |
| `VITE_PHOTO_UPLOAD_URL` | — | Optional remote photo upload endpoint (defaults to local base64 Data URL storage). |
| `PORT` | `3001` | Port for the standalone Express server (`npm run server` / `npm start`). |
| `PUPPETEER_EXECUTABLE_PATH` | Auto-detected | Explicit Chrome, Edge, or Chromium binary path for local PDF rendering (`CHROME_PATH` and `EDGE_PATH` are also supported). |

---

## Security & Privacy

- **Zero Server Storage**: No database is configured; resumes stay in the user's browser and PDF requests are rendered purely in memory with `Cache-Control: no-store`.
- **XSS & HTML Sanitization**: Rich-text HTML and export payloads strip `<script>`, `<iframe>`, `<object>`, `<embed>`, inline `on*` event attributes, and unsafe URI schemes (`javascript:`, `vbscript:`, `data:text/html`) on both client and server.
- **SSRF & LFI Protection**: Headless Chromium subresource interception (`isSafeExternalResourceUrl`) blocks `file://`, `localhost`, loopback, link-local cloud metadata (`169.254.169.254`), and private RFC 1918 networks.
- **No Hardcoded Secrets**: All API keys are injected strictly through environment variables and `.env.local` is gitignored.

---

## Project Structure

```text
cv-master/
├── api/                           # Vercel serverless functions (health, pdf, upload-photo)
├── server/
│   ├── schemas/pdfSchema.ts       # Zod payload validation & per-side margin resolver
│   ├── services/
│   │   ├── academicSerifHtmlRenderer.ts
│   │   ├── htmlNormalizer.ts      # A4 CSS, XSS sanitizer, RFC 5987 Content-Disposition
│   │   ├── pdfGenerator.ts        # Local Chrome/Edge & @sparticuz/chromium PDF renderer
│   │   └── resumeHtmlRenderer.ts  # Server-side ResumeData -> HTML renderer
│   ├── app.ts                     # Shared stateless Express app factory
│   ├── index.ts                   # Standalone production server (serves dist/ + API)
│   └── vitePlugin.ts              # Vite dev/preview middleware plugin
├── src/
│   ├── components/
│   │   ├── controls/              # ControlsSheet, TemplatePicker, FontPicker, DndSections
│   │   ├── editor/                # BasicsEditor, SummaryEditor, SectionListEditor, RichTextEditor
│   │   ├── icons/                 # Custom SVG & section icons
│   │   ├── layout/                # Header, CvLanguageSelector
│   │   ├── modals/                # SectionDialogs, Download, Import, Merge, AI Review, Translate, Section JSON
│   │   ├── preview/               # PreviewCanvas, ResumeSheet, templates/AcademicSerifTemplate
│   │   └── ui/                    # Radix UI primitives, form wrappers, toast system
│   ├── context/                   # LanguageContext, ThemeContext, DialogContext
│   ├── lib/                       # i18n dictionaries, templates registry, config & utilities
│   ├── pages/                     # WorkspacePage (/), ReviewPage (/review)
│   ├── schemas/                   # Zod schemas for resume, sections, and backups
│   ├── services/                  # aiService, pdfService, importService, mergeService, sectionJsonService, fontsService, photoService
│   ├── store/                     # Zustand stores (useResumeStore, usePdfSettingsStore, useReviewStore)
│   ├── test/                      # Automated Vitest test suites (8 suites, 77 tests)
│   └── types/                     # Shared TypeScript definitions
├── docs/                          # Technical architecture specs & implementation logs
├── public/                        # Static assets (logo.svg)
└── vercel.json                    # Vercel rewrites & serverless runtime configuration
```

---

## Testing

Run the full automated test suite (currently **8 test files / 77 passing tests**, including end-to-end Headless Chromium PDF generation):

```bash
npm test
```

| Test Suite | Coverage |
|---|---|
| `phase2.test.tsx` | Zustand stores, Zod schemas, `localStorage` persistence, legacy DOB deduplication, custom fields, and `ResumeSheet` rendering. |
| `phase3.test.tsx` | PDF/Image/JSON import workflows, 6-signal image heuristic validator, photo validation, and Smart CV Merge. |
| `phase4.test.tsx` | Gemini AI adapter, 6 tone presets, empty-resume guard clauses, `/review` dashboard, full-CV translation, and independent UI vs. CV languages. |
| `phase5.test.tsx` | Full CRUD lifecycle across all sections (`research`, `softSkills`, `interests`, etc.), desktop/mobile responsiveness, theme persistence, A4 pagination & stripping, offline resilience, XSS sanitization, and UI language switching. |
| `dnd-sections.test.tsx` | Drag-and-drop & button-based reordering for sections and items, plus order reset. |
| `section-json.test.tsx` | Modular per-section JSON parsing, sample templates, error handling, and array/wrapped JSON exports. |
| `templates.test.tsx` | Standard ATS vs. Classic Academic switching, handle-only social links, item vertical spacing (`0–24px`), client/server HTML parity, and XSS hardening. |
| `pdf-backend.test.tsx` | Stateless Express routes (`/api/health`, `/api/pdf`, `/api/upload-photo`), HTML normalization, RFC 5987 Unicode filenames, SSRF/LFI blocking, and real Chromium A4 PDF binary output. |

---

## Deployment

### Vercel (Recommended)

CV Master ships with [`vercel.json`](./vercel.json) and serverless functions under [`api/`](./api/) preconfigured for `@sparticuz/chromium` (`maxDuration: 60s`).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tnh4522/cv-master)

1. Import the repository into [Vercel](https://vercel.com/).
2. Optionally configure `VITE_GEMINI_API_KEY` in **Project Settings → Environment Variables**.
3. Deploy — Vite builds the SPA and Vercel deploys `/api/pdf`, `/api/health`, and `/api/upload-photo` automatically.

### Self-Hosted Node.js

```bash
npm install
npm start
```

Builds the frontend to `dist/` and starts a unified Express server serving both the SPA and the stateless PDF API on `http://localhost:3001` (override with `PORT`).

---

## Contributing

Contributions, bug reports, and feature requests are welcome:

1. Fork the repository and create a branch (`git checkout -b feat/your-feature`).
2. Make your changes and add or update tests under `src/test/`.
3. Verify the build and test suite pass:
   ```bash
   npm run build && npm test
   ```
4. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`).
5. Push your branch and open a Pull Request.

---

## License

Released under the **MIT License**. Free for personal and commercial use.
