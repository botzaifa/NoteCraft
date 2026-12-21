# NoteCraft

**NoteCraft** is a free-to-use Markdown-to-PDF converter built with Next.js. Paste ChatGPT or other AI study notes, clean out chat filler, and export searchable PDFs with no sign-up required.

## Features

- **Landing Page & Split-Screen Editor**: Clean homepage at `/` and a full-height editor at `/editor` (no footer) with CodeMirror 6 syntax highlighting, undo/redo, word and character counts, and a Document Title input synced with live paper sheets.
- **Minimal & Aesthetic Styles**
  - **Minimal** *(default)*: Monochrome academic serif typesetting (`Source Serif 4`), hairline dividers, and booktabs tables.
  - **Aesthetic**: Soft slate-indigo accents, `Lora` headings with `Plus Jakarta Sans` body, tinted callout boxes, and framed display equations.
- **Independent Website & PDF Themes**
  - Site-wide light/dark mode toggle (saved locally) on `/`, `/how-to`, `/contact`, `/privacy`, and `/terms`.
  - Separate **`White | Dark`** PDF page toggle in the `/editor` top bar and Settings drawer. PDFs export white by default and can be switched to edge-to-edge dark pages.
- **Clean Notes (AI Filler Cleanup)**: Detects pasted conversational intros and outros from ChatGPT and other AI tools, outer ` ```markdown ` fences, citation markers, and `\[...\]` / `\(...\)` math delimiters. Shows a diff preview before applying and supports Undo recovery.
- **Full Markdown & LaTeX Support**: Headings, nested and task lists, GFM tables, blockquotes, syntax-highlighted code blocks, links, images, horizontal dividers, and KaTeX equations (including single-line flow expressions like `$$ Sources \rightarrow ETL \rightarrow DW \rightarrow Data\ Marts $$`).
- **Smart Pagination & Layout Settings**: Paper size (`A4`, `A5`, `Letter`), orientation (`Portrait` / `Landscape`), margins, font family, font size, line spacing, page numbers, running headers/footers, **New section in new page** (with automatic vertical centering for sparse pages), and multi-page Table of Contents splitting with **`Contents (Continued)`** headers.
- **Vector PDF Export**: Server-side headless Chromium rendering (`puppeteer-core`) using self-hosted `@fontsource` and KaTeX `.woff2` fonts for selectable, searchable text.
- **Additional Pages**: `/how-to` guide, `/contact` form with optional Resend email delivery, `/privacy`, `/terms`, `/sitemap.xml`, and `/robots.txt`.
- **Browser-Local Storage**: Drafts and settings persist in `localStorage` with no login required.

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
- A local Chromium or Google Chrome executable (e.g. `/snap/bin/chromium`, `/usr/bin/chromium`, or `/usr/bin/google-chrome`). Override with `PUPPETEER_EXECUTABLE_PATH` if needed.

### Environment Variables

Copy `.env.example` to `.env.local` for optional configuration:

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
| `/editor` | Split-screen Markdown editor, live paper preview, and PDF exporter |
| `/how-to` | Guide and Markdown/LaTeX cheat sheet |
| `/contact` | Contact and feedback form |
| `/privacy` | Privacy Policy |
| `/terms` | Terms & Conditions |
| `/sitemap.xml` | Generated XML sitemap |
| `/robots.txt` | Generated robots.txt |
| `/api/export-pdf` | Server-side headless Chromium PDF generator |
| `/api/contact` | Contact form API endpoint |

## Project Structure

See [AGENTS.md](AGENTS.md) for the full directory layout, architecture notes, and contributor guidelines.

## Created By

Created by **[Huzaifa Khan (botzaifa)](https://botzaifa.com)**.

- **GitHub**: [github.com/botzaifa](https://github.com/botzaifa)
- **LinkedIn**: [linkedin.com/in/botzaifa](https://www.linkedin.com/in/botzaifa/)
- **X**: [x.com/botzaifa](https://x.com/botzaifa)
- **Email**: [workwithhuzi@gmail.com](mailto:workwithhuzi@gmail.com)

## License

MIT. See [LICENSE](LICENSE).
