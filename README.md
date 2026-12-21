# NoteCraft

**NoteCraft** is a free-to-use, minimal Markdown-to-PDF studio built with Next.js. Turn ChatGPT or other AI study notes into clean, print-ready PDFs—no sign-up or account required.

## Features

- **Landing Page & Split-Screen Editor** — Clean landing page at `/` and a distraction-free, full-height editor at `/editor` with CodeMirror 6 syntax highlighting, undo/redo, word & character counts, and a discoverable Document Title field synced with live paper preview.
- **Two Distinct PDF Styles**
  - **Minimal** *(Default)*: Monochrome academic serif typesetting (`Source Serif 4`), hairline dividers, and classic booktabs tables.
  - **Aesthetic**: Soft pastel accents, `Lora` headings with `Plus Jakarta Sans` body, tinted callout cards, and framed display equations.
- **Light & Dark Modes (Website & PDF)**
  - Site-wide light/dark mode toggle (persisted locally) across `/`, `/how-to`, `/contact`, `/terms`, and `/privacy`.
  - Independent **`White | Dark`** PDF page toggle in the `/editor` top bar (and Settings drawer) — PDFs stay crisp white by default and can be exported edge-to-edge dark for screen reading.
- **Smart AI Cleanup ("Clean Notes")** — Detects pasted conversational intros/outros from ChatGPT and other AI tools, outer ` ```markdown ` fences, citation markers, and `\[...\]` / `\(...\)` math delimiters. Shows a diff preview before applying and preserves Undo recovery.
- **Full Markdown & LaTeX Support** — Headings, nested & task lists, GFM tables, blockquotes, syntax-highlighted code blocks, links, images, horizontal dividers, and KaTeX equations (including single-line flow expressions like `$$ Sources \rightarrow ETL \rightarrow DW \rightarrow Data\ Marts $$`).
- **Smart Pagination & Layout Controls** — Paper size (`A4`, `A5`, `Letter`), orientation (`Portrait` / `Landscape`), margins, font family, font size, line spacing, page numbers, running headers/footers, **New section in new page** (with automatic vertical centering for sparse pages), and multi-page Table of Contents splitting with **`Contents (Continued)`** headers.
- **Genuine Vector PDF Export** — Server-side headless Chromium rendering (`puppeteer-core`) using self-hosted `@fontsource` and KaTeX `.woff2` fonts for selectable, searchable text and crisp vector math.
- **Contact & Legal Pages** — Built-in `/contact` form (modeled with validation, honeypot protection, and optional Resend email delivery), `/how-to` guide, `/privacy`, `/terms`, `/sitemap.xml`, and `/robots.txt`.
- **Browser-Local Persistence** — Drafts and preferences are saved automatically in `localStorage` with zero login required.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Editor**: CodeMirror 6 (`@codemirror/*`)
- **Markdown & Math**: `unified`, `remark-parse`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-highlight`, `rehype-sanitize`, KaTeX
- **PDF Generation**: `puppeteer-core` + local Chromium
- **Fonts**: Self-hosted `@fontsource/inter`, `@fontsource/plus-jakarta-sans`, `@fontsource/lora`, `@fontsource/source-serif-4`, `@fontsource/jetbrains-mono`
- **Email (Optional)**: Resend REST API for `/api/contact`

## Getting Started

### Prerequisites

- Node.js 20+
- A local Chromium or Google Chrome executable (e.g. `/snap/bin/chromium`, `/usr/bin/chromium`, or `/usr/bin/google-chrome`). You can override the path with `PUPPETEER_EXECUTABLE_PATH`.

### Environment Variables

Copy `.env.example` to `.env.local` if you want to configure optional settings:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PUPPETEER_EXECUTABLE_PATH` | No | Path to Chromium/Chrome binary for PDF generation. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL used by `/sitemap.xml` and `/robots.txt`. |
| `RESEND_API_KEY` | No | Resend API key for delivering messages submitted on `/contact`. |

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

## Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page |
| `/editor` | Split-screen Markdown editor, live paper preview & PDF exporter |
| `/how-to` | Step-by-step tutorial and Markdown/LaTeX cheat sheet |
| `/contact` | Contact & feedback form |
| `/privacy` | Privacy Policy |
| `/terms` | Terms & Conditions |
| `/sitemap.xml` | Generated XML sitemap |
| `/robots.txt` | Generated robots.txt |
| `/api/export-pdf` | Server-side headless Chromium PDF generator |
| `/api/contact` | Contact form API endpoint |

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── contact/route.ts      # Contact form email endpoint
│   │   └── export-pdf/route.ts   # Server-side Chromium PDF export endpoint
│   ├── contact/page.tsx          # Contact & feedback page
│   ├── editor/page.tsx           # Split-screen editor workspace
│   ├── how-to/page.tsx           # User tutorial & Markdown/LaTeX guide
│   ├── privacy/page.tsx          # Privacy Policy page
│   ├── terms/page.tsx            # Terms & Conditions page
│   ├── robots.ts                 # /robots.txt generator
│   ├── sitemap.ts                # /sitemap.xml generator
│   ├── layout.tsx                # Fonts, KaTeX CSS & ThemeProvider
│   └── page.tsx                  # Landing page
├── components/
│   ├── contact/ContactForm.tsx   # Contact form component
│   ├── layout/Footer.tsx         # Shared footer with creator attribution
│   ├── layout/SiteHeader.tsx     # Shared navigation header
│   ├── CleanNotesModal.tsx       # Diff review modal for AI cleanup
│   ├── DocumentPreview.tsx       # Live paginated paper preview
│   ├── MarkdownEditor.tsx        # CodeMirror editor + title & empty state
│   ├── NoteCraftApp.tsx          # Editor top bar, state & export coordinator
│   ├── SettingsDrawer.tsx        # Document customization drawer
│   ├── ThemeProvider.tsx         # Website light/dark theme context
│   └── ThemeToggle.tsx           # Website light/dark toggle button
├── lib/
│   ├── contact/                  # Contact validation schema & email template
│   ├── clean-notes.ts            # AI filler cleanup & LaTeX delimiter normalizer
│   ├── document-styles.ts        # Minimal/Aesthetic & Light/Dark PDF CSS + @page rules
│   ├── markdown.ts               # Unified/Remark/Rehype + KaTeX compiler
│   ├── pdf-assets.ts             # Cached base64 font/KaTeX asset loader for PDF
│   └── sample-notes.ts           # Optional sample study notes template
└── types/
    └── document.ts               # Document settings, paper dimensions & defaults
```

## Created By

Created by **[Huzaifa Khan (botzaifa)](https://botzaifa.com)**.

- **Website**: [botzaifa.com](https://botzaifa.com)
- **GitHub**: [github.com/botzaifa](https://github.com/botzaifa)
- **LinkedIn**: [linkedin.com/in/botzaifa](https://www.linkedin.com/in/botzaifa/)
- **X**: [x.com/botzaifa](https://x.com/botzaifa)
- **Email**: [workwithhuzi@gmail.com](mailto:workwithhuzi@gmail.com)

## License

MIT — see [LICENSE](LICENSE).
