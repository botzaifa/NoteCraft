# AGENTS.md

Context and guidelines for working on **NoteCraft** (created by Huzaifa Khan / botzaifa).

## Overview

NoteCraft is a free-to-use Next.js (App Router, TypeScript, Tailwind CSS v4) web app that converts pasted ChatGPT or other AI study notes (and raw Markdown with LaTeX math) into downloadable, searchable multi-page PDFs.

- `/` is a simple landing page.
- `/editor` is the full-height split-screen Markdown editor + paginated paper preview (no footer).
- All user drafts and preferences live in browser `localStorage`; there is no authentication or database.

## Strict Copy & Design Guidelines

1. **Never use em dashes (`—`).** Use periods, commas, colons, or parentheses instead across all UI text, metadata, docs, comments, and sample notes.
2. **Keep the page title minimal.** Root/home/editor `<title>` is `"NoteCraft"`. Subpages use `"<Page> | NoteCraft"`.
3. **Avoid AI-cliche UI and copy.**
   - Do not use `<Sparkles />` icons, glowing gradients, pulsing green-dot hero pills, or filler buzzwords ("seamless", "effortless", "beautiful print-ready", "in seconds").
   - Write direct, concise, practical copy. Mention ChatGPT *or other AI tools* and note that NoteCraft is *free to use*.
4. **Keep `/editor` uncluttered and footer-free.**
   - Do not render `Footer` on `/editor`.
   - Do not place website dark mode or `How to` links inside the `/editor` top bar.
   - All other pages (`/`, `/how-to`, `/contact`, `/privacy`, `/terms`) render `SiteHeader` and `Footer`.
5. **Footer creator attribution.**
   - Link `Huzaifa Khan (botzaifa)` directly to `https://botzaifa.com` instead of listing a separate `botzaifa.com` link item.
   - Bottom right reads `Created by botzaifa`.
6. **Defaults and mode separation.**
   - First-load editor and preview start **empty** (with Document Title input above the editor). Do not preload sample notes automatically.
   - Default PDF style is **`minimal`** (not `aesthetic`).
   - Default PDF theme is **White** (`darkPdf: false`), independent from the website's light/dark theme (`notecraft:theme`).
   - Never run **Clean Notes** automatically. Only prompt after paste when filler/wrappers are detected, show a diff modal, and keep Undo recovery.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── contact/route.ts      # POST handler for /contact (Resend API + honeypot)
│   │   └── export-pdf/route.ts   # POST handler: headless Chromium PDF export
│   ├── contact/page.tsx          # Contact & feedback page
│   ├── editor/page.tsx           # Split-screen workspace (no footer)
│   ├── how-to/page.tsx           # User guide & Markdown/LaTeX cheat sheet
│   ├── privacy/page.tsx          # Privacy Policy
│   ├── terms/page.tsx            # Terms & Conditions
│   ├── globals.css               # Tailwind v4 + @custom-variant dark
│   ├── icon.svg                  # App favicon
│   ├── layout.tsx                # Self-hosted fonts, KaTeX CSS, ThemeProvider, zero-flash script
│   ├── page.tsx                  # Landing page
│   ├── robots.ts                 # /robots.txt
│   └── sitemap.ts                # /sitemap.xml
├── components/
│   ├── contact/ContactForm.tsx   # Client contact form with validation
│   ├── layout/Footer.tsx         # Shared footer (excluded on /editor)
│   ├── layout/SiteHeader.tsx     # Shared top nav for non-editor pages
│   ├── CleanNotesModal.tsx       # Line-diff review modal before applying cleanup
│   ├── DocumentPreview.tsx       # Live paginated paper preview + empty state
│   ├── MarkdownEditor.tsx        # CodeMirror 6 editor, title input, paste detection, dark theme compartments
│   ├── NoteCraftApp.tsx          # /editor header, localStorage sync, PDF export trigger
│   ├── SettingsDrawer.tsx        # Paper, typography, Dark PDF, TOC, header/footer & section break controls
│   ├── ThemeProvider.tsx         # Website light/dark theme context (`notecraft:theme`)
│   └── ThemeToggle.tsx           # Sun/Moon toggle for non-editor pages
├── lib/
│   ├── contact/
│   │   ├── email.ts              # HTML & plain-text contact email templates
│   │   └── schema.ts             # Contact form validation & recipient config
│   ├── clean-notes.ts            # Outer fence unwrapping, intro/outro removal, LaTeX delimiter & flowchart normalizer
│   ├── document-styles.ts        # Shared Minimal/Aesthetic & White/Dark PDF CSS + @page rules
│   ├── markdown.ts               # unified/remark/rehype pipeline (GFM, sanitize, slug, section breaks, KaTeX, highlight)
│   ├── pdf-assets.ts             # In-memory base64 @fontsource + KaTeX woff2 loader for offline PDF export
│   └── sample-notes.ts           # Optional template loaded only when clicking "Try Sample" / "Load Sample"
└── types/
    └── document.ts               # DocumentSettings, DEFAULT_SETTINGS, paper & margin helpers
```

## Architecture & Key Invariants

- **Markdown & LaTeX Pipeline (`src/lib/markdown.ts`, `src/lib/clean-notes.ts`)**
  - Order matters: `normalizeChatGptMathDelimiters` -> `remarkParse` -> `remarkGfm` -> `remarkMath` -> `remarkRehype` -> `rehypeRaw` -> `rehypeSanitize` -> `rehypeSlug` -> `rehypeCollectHeadings` -> `rehypeSectionPageBreaks` -> `rehypeKatex` -> `rehypeHighlight` -> `rehypeStringify`.
  - Keep `rehypeKatex` and `rehypeHighlight` **after** `rehypeSanitize` so KaTeX and `hljs-*` output is not stripped.
  - When replacing `\[` / `\]` with `$$` in JavaScript `.replace()`, always use a replacer function `() => "$$"` (a literal `"$$"` replacement string outputs a single `"$"`).
  - `normalizeChatGptMathDelimiters` unindents 4-space indented math lines and promotes standalone single-line `$$...$$` flow expressions (such as `$$ Sources \rightarrow ETL \rightarrow DW \rightarrow Data\ Marts $$`) into multiline display math blocks.
  - `unwrapOuterMarkdownFence` tracks inner fenced code blocks (e.g., ```` ```python ````) so wrapping fences around full Markdown responses are cleanly unwrapped without breaking on internal blocks.

- **Document Title & TOC Styling (`src/lib/document-styles.ts`)**
  - The document title renders as `<div class="nc-doc-title" role="heading" aria-level="1">`, never `<h1>`, so `.nc-doc h1` border/padding rules do not create a duplicate line under the title.
  - `.nc-doc .nc-title-minimal + .nc-toc` suppresses the duplicate top border on Contents when directly following the Minimal title rule.
  - Running page header shows the document title on top-left and **`NoteCraft`** on top-right.

- **Preview & PDF Pagination Parity (`src/components/DocumentPreview.tsx`, `src/app/api/export-pdf/route.ts`)**
  - Overflowing `.nc-toc` blocks are explicitly split into separate `<nav class="nc-toc">` and `<nav class="nc-toc nc-toc-continued">` elements with top padding and a **`Contents (Continued)`** title in both preview and Chromium PDF export.
  - When `sectionPageBreak` is enabled:
    - If a TOC spills onto page 2+, the first actual section heading starts on page 3+.
    - Pages whose content uses less than 60% of printable height (and are not continuations) are vertically centered.
  - In `mode === "pdf"`, `@page` sets `background: ${pageBg}` so Dark PDF mode paints edge-to-edge with no white margin borders.

- **Self-Hosted Fonts (`src/app/layout.tsx`, `src/lib/pdf-assets.ts`)**
  - Browser UI imports `@fontsource/*` and `katex/dist/katex.min.css` directly.
  - `/api/export-pdf` embeds cached base64 latin `.woff2` fonts and KaTeX `.woff2` fonts into standalone HTML so Chromium renders with zero external network requests.
  - `puppeteer-core` is listed in `serverExternalPackages` inside `next.config.ts`.

- **CodeMirror Theming (`src/components/MarkdownEditor.tsx`)**
  - Website light/dark theme updates reconfigure CodeMirror via `Compartment` effects so editor state and undo history are preserved when switching themes.

## Environment Variables

See `.env.example`:
- `PUPPETEER_EXECUTABLE_PATH`: Optional path to local Chromium/Chrome binary.
- `NEXT_PUBLIC_SITE_URL`: Optional canonical URL for `/sitemap.xml` and `/robots.txt`.
- `RESEND_API_KEY`: Optional API key for `/api/contact` email delivery.

## Commands

```bash
npm run dev      # Start dev server
npx tsc --noEmit # Typecheck
npm run build    # Production build
npm run start    # Serve production build
```

## Storage Keys

- `notecraft:document:v1` : Current `{ title, markdown, settings, updatedAt }`
- `notecraft:theme` : `"light"` | `"dark"` (website UI theme)
- `notecraft:hide-paste-hint` : `"1"` when the editor paste tip is dismissed

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
