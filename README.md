# NoteCraft

**NoteCraft** is a minimal, Notion/Linear-inspired Markdown to PDF studio built with Next.js. Paste study notes or AI responses from ChatGPT, clean up conversational filler, choose between **Minimal** (academic typesetting) and **Aesthetic** (editorial pastel study notes), preview true paginated paper sheets live, and export searchable, selectable multi-page PDFs with crisp LaTeX math and syntax-highlighted code.

## Features

- **Split-Screen Workspace** — CodeMirror 6 Markdown editor with syntax highlighting, undo/redo, word & character count, and a Document Title field synced with live paginated A4/A5/Letter paper sheets.
- **Two Distinct PDF Styles**
  - **Minimal** *(Default)*: Pure monochrome academic serif typesetting (`Source Serif 4`), hairline dividers, and classic booktabs tables.
  - **Aesthetic**: Soft pastel accents, `Lora` headings with `Plus Jakarta Sans` body, tinted callout boxes, and styled equation cards.
- **Smart ChatGPT Cleanup ("Clean Notes")** — Detects pasted conversational intros/outros, outer ` ```markdown ` fences, citation tokens, and `\[...\]` / `\(...\)` math delimiters, letting you inspect a diff and accept or reject changes safely.
- **Full Markdown & LaTeX Support** — Headings, nested lists, task lists, GFM tables, blockquotes, syntax-highlighted code blocks, links, images, horizontal rules, and KaTeX equations (including single-line flow expressions like `$$ Sources \rightarrow ETL \rightarrow DW $$`).
- **Document Customization** — Paper size (`A4`, `A5`, `Letter`), orientation (`Portrait` / `Landscape`), margins, font family, font size, line spacing, page numbers, table of contents (with automatic multi-page TOC continuation), running headers/footers, and **New section in new page** (with automatic vertical centering for sparse section pages).
- **Genuine Vector PDF Export** — Server-side headless Chromium rendering (`puppeteer-core`) with self-hosted `@fontsource` and KaTeX `.woff2` fonts for selectable, searchable text and faithful page breaks.
- **Local Persistence** — Automatically preserves your current document and settings in `localStorage` without requiring login or registration.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Editor**: CodeMirror 6 (`@codemirror/*`)
- **Markdown & Math**: `unified`, `remark-parse`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-highlight`, `rehype-sanitize`, KaTeX
- **PDF Generation**: `puppeteer-core` + local Chromium
- **Fonts**: Self-hosted `@fontsource/inter`, `@fontsource/plus-jakarta-sans`, `@fontsource/lora`, `@fontsource/source-serif-4`, `@fontsource/jetbrains-mono`

## Getting Started

### Prerequisites

- Node.js 20+
- A local Chromium or Google Chrome executable (e.g. `/snap/bin/chromium`, `/usr/bin/chromium`, or `/usr/bin/google-chrome`). You can also set `PUPPETEER_EXECUTABLE_PATH` in `.env.local` (see `.env.example`).

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Project Structure

```text
src/
├── app/
│   ├── api/export-pdf/route.ts   # Server-side Chromium PDF export endpoint
│   ├── how-to/page.tsx           # User tutorial & Markdown/LaTeX guide
│   ├── privacy/page.tsx          # Privacy Policy page
│   ├── terms/page.tsx            # Terms & Conditions page
│   ├── robots.ts                 # /robots.txt generator
│   ├── sitemap.ts                # /sitemap.xml generator
│   ├── layout.tsx                # Self-hosted font & KaTeX CSS imports
│   └── page.tsx                  # Main workspace route
├── components/
│   ├── CleanNotesModal.tsx       # Diff review modal for ChatGPT cleanup
│   ├── DocumentPreview.tsx       # Live paginated paper preview
│   ├── MarkdownEditor.tsx        # CodeMirror editor + title & empty state
│   ├── NoteCraftApp.tsx          # Top navigation, state & export coordinator
│   └── SettingsDrawer.tsx        # Document customization drawer
├── lib/
│   ├── clean-notes.ts            # ChatGPT cleanup & LaTeX delimiter normalizer
│   ├── document-styles.ts        # Shared Minimal & Aesthetic CSS + @page rules
│   ├── markdown.ts               # Unified/Remark/Rehype + KaTeX compiler
│   ├── pdf-assets.ts             # Cached base64 font/KaTeX asset loader for PDF
│   └── sample-notes.ts           # Optional sample study notes template
└── types/
    └── document.ts               # Document settings, paper dimensions & defaults
```

## License

MIT — see [LICENSE](LICENSE).
