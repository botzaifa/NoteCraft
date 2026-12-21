import {
  DocumentSettings,
  getFontSizePt,
  getLineHeightValue,
  getMarginMm,
  getPaperDimensions,
} from "@/types/document";
import type { TocHeading } from "./markdown";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCssContent(str: string): string {
  return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ");
}

export function getPdfPageBackground(settings: DocumentSettings): string {
  if (!settings.darkPdf) return "#ffffff";
  return settings.style === "aesthetic" ? "#0E1017" : "#0A0B0D";
}

export function resolveFontFamilies(settings: DocumentSettings): {
  heading: string;
  body: string;
  mono: string;
} {
  const mono = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  if (settings.fontFamily === "inter") {
    const sans = "'Inter', system-ui, -apple-system, sans-serif";
    return { heading: sans, body: sans, mono };
  }
  if (settings.fontFamily === "lora") {
    const serif = "'Lora', Georgia, serif";
    return { heading: serif, body: serif, mono };
  }
  if (settings.fontFamily === "source-serif") {
    const serif = "'Source Serif 4', Georgia, serif";
    return { heading: serif, body: serif, mono };
  }

  if (settings.style === "aesthetic") {
    return {
      heading: "'Lora', Georgia, serif",
      body: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      mono,
    };
  }
  return {
    heading: "'Source Serif 4', Georgia, serif",
    body: "'Source Serif 4', Georgia, serif",
    mono,
  };
}

export function buildDocumentHeaderHtml(
  title: string,
  settings: DocumentSettings,
  headings: TocHeading[]
): string {
  const parts: string[] = [];

  if (settings.showTitle && title.trim()) {
    const safeTitle = escapeHtml(title.trim());
    if (settings.style === "aesthetic") {
      parts.push(`
        <header class="nc-doc-title-block nc-title-aesthetic">
          <div class="nc-doc-title" role="heading" aria-level="1">${safeTitle}</div>
          <div class="nc-doc-title-rule"></div>
        </header>
      `);
    } else {
      parts.push(`
        <header class="nc-doc-title-block nc-title-minimal">
          <div class="nc-doc-title" role="heading" aria-level="1">${safeTitle}</div>
        </header>
      `);
    }
  }

  if (settings.showTableOfContents && headings.length > 0) {
    const items = headings
      .map((h) => {
        const cls = `nc-toc-item nc-toc-level-${h.level}`;
        const safeText = escapeHtml(h.text);
        const safeId = escapeHtml(h.id);
        return `<li class="${cls}"><a href="#${safeId}"><span class="nc-toc-text">${safeText}</span><span class="nc-toc-leader" aria-hidden="true"></span><span class="nc-toc-page" data-toc-target="${safeId}"></span></a></li>`;
      })
      .join("\n");

    parts.push(`
      <nav class="nc-toc" aria-label="Table of Contents">
        <div class="nc-toc-title">Contents</div>
        <ul class="nc-toc-list">
          ${items}
        </ul>
      </nav>
    `);
  }

  return parts.join("\n");
}

export function buildDocumentCss(
  settings: DocumentSettings,
  options: { mode: "preview" | "pdf"; title: string }
): string {
  const fonts = resolveFontFamilies(settings);
  const fontSizePt = getFontSizePt(settings.fontSize);
  const lineHeight = getLineHeightValue(settings.lineSpacing);
  const isAesthetic = settings.style === "aesthetic";
  const isDark = Boolean(settings.darkPdf);
  const pageBg = getPdfPageBackground(settings);

  const paper = getPaperDimensions(settings.paperSize, settings.orientation);
  const sideMarginMm = getMarginMm(settings.margins, settings.paperSize);
  const topBottomMm =
    settings.showHeaderFooter || settings.showPageNumbers
      ? Math.max(sideMarginMm, 18)
      : sideMarginMm;

  const mutedColor = isDark
    ? isAesthetic
      ? "#94A0B8"
      : "#9CA3AF"
    : isAesthetic
      ? "#6B7488"
      : "#5C5C5C";
  const headerRuleColor = isDark
    ? isAesthetic
      ? "#252C3F"
      : "#2A2A32"
    : isAesthetic
      ? "#E3E8F2"
      : "#DCDCDC";
  const topRightColor = isDark
    ? isAesthetic
      ? "#8B9AEF"
      : "#9CA3AF"
    : isAesthetic
      ? "#6C7AE0"
      : mutedColor;
  const safeTitleCss = escapeCssContent(options.title.trim() || "NoteCraft Notes");

  const pageCss =
    options.mode === "pdf"
      ? `
    @page {
      size: ${paper.widthMm}mm ${paper.heightMm}mm;
      margin: ${topBottomMm}mm ${sideMarginMm}mm ${topBottomMm}mm ${sideMarginMm}mm;
      background: ${pageBg};

      ${
        settings.showHeaderFooter
          ? `
      @top-left {
        content: "${safeTitleCss}";
        font-family: ${fonts.body};
        font-size: 7.75pt;
        font-weight: 500;
        color: ${mutedColor};
        vertical-align: bottom;
        padding-bottom: 6pt;
        border-bottom: 0.5pt solid ${headerRuleColor};
      }
      @top-right {
        content: "NoteCraft";
        font-family: ${fonts.body};
        font-size: 7.5pt;
        font-weight: 600;
        letter-spacing: 0.04em;
        color: ${topRightColor};
        vertical-align: bottom;
        padding-bottom: 6pt;
        border-bottom: 0.5pt solid ${headerRuleColor};
      }
      @bottom-left {
        content: "";
        border-top: 0.5pt solid ${headerRuleColor};
        padding-top: 6pt;
        vertical-align: top;
      }
      `
          : ""
      }

      ${
        settings.showPageNumbers
          ? isAesthetic
            ? `
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: ${fonts.body};
        font-size: 7.75pt;
        font-weight: 500;
        color: ${mutedColor};
        vertical-align: top;
        padding-top: 6pt;
        ${settings.showHeaderFooter ? `border-top: 0.5pt solid ${headerRuleColor};` : ""}
      }
      `
            : `
      @bottom-center {
        content: counter(page) " / " counter(pages);
        font-family: ${fonts.body};
        font-size: 8pt;
        color: ${mutedColor};
        vertical-align: top;
        padding-top: 6pt;
        ${settings.showHeaderFooter ? `border-top: 0.5pt solid ${headerRuleColor};` : ""}
      }
      `
          : settings.showHeaderFooter
          ? `
      @bottom-right {
        content: "";
        border-top: 0.5pt solid ${headerRuleColor};
        padding-top: 6pt;
        vertical-align: top;
      }
      `
          : ""
      }
    }

    @media print {
      html, body {
        background: ${pageBg} !important;
        margin: 0;
        padding: 0;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  `
      : "";

  const themeCss = isAesthetic
    ? isDark
      ? `
    .nc-doc {
      --nc-text: #DCE1EE;
      --nc-heading: #F4F6FC;
      --nc-muted: #939FB8;
      --nc-accent: #8C9BF0;
      --nc-accent-strong: #AAB6F8;
      --nc-accent-bg: #161A27;
      --nc-accent-border: #2B334D;
      --nc-border: #262D42;
      --nc-code-bg: #151822;
      --nc-code-border: #282F42;
    }

    .nc-doc-title-block.nc-title-aesthetic {
      margin-bottom: 1.25em;
    }

    .nc-doc-title {
      font-family: ${fonts.heading};
      font-size: 2.05em;
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: -0.02em;
      color: var(--nc-heading);
      margin: 0;
    }

    .nc-doc-title-rule {
      margin-top: 0.55em;
      width: 48px;
      height: 3px;
      border-radius: 999px;
      background: #6E7EE0;
    }

    .nc-doc .nc-toc {
      background: var(--nc-accent-bg);
      border: 1px solid var(--nc-accent-border);
      border-radius: 8px;
      padding: 0.9em 1.15em;
      margin-bottom: 1.5em;
    }

    .nc-doc .nc-toc-title {
      font-family: ${fonts.body};
      font-size: 0.74em;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--nc-accent);
      margin-bottom: 0.5em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc .nc-toc-list { list-style: none; margin: 0; padding: 0; }
    .nc-doc .nc-toc-item { margin: 0.2em 0; line-height: 1.4; break-inside: avoid; page-break-inside: avoid; }
    .nc-doc .nc-toc-item a { color: var(--nc-text); text-decoration: none; border: none; }
    .nc-doc .nc-toc-level-1 { font-weight: 600; font-size: 0.92em; }
    .nc-doc .nc-toc-level-2 { padding-left: 1em; font-size: 0.88em; color: var(--nc-muted); }
    .nc-doc .nc-toc-level-3 { padding-left: 2em; font-size: 0.84em; color: var(--nc-muted); }

    .nc-doc h1 {
      font-family: ${fonts.heading};
      font-size: 1.58em;
      font-weight: 700;
      line-height: 1.25;
      color: var(--nc-heading);
      margin: 1.3em 0 0.55em;
      padding-bottom: 0.28em;
      border-bottom: 1.5px solid var(--nc-accent-border);
      letter-spacing: -0.015em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h2 {
      font-family: ${fonts.heading};
      font-size: 1.26em;
      font-weight: 700;
      line-height: 1.3;
      color: var(--nc-accent-strong);
      margin: 1.25em 0 0.45em;
      padding-left: 0.55em;
      border-left: 3px solid #7C8AD6;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h3 {
      font-family: ${fonts.body};
      font-size: 1.05em;
      font-weight: 700;
      line-height: 1.35;
      color: var(--nc-heading);
      margin: 1.05em 0 0.35em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h4 {
      font-family: ${fonts.body};
      font-size: 0.95em;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--nc-accent);
      margin: 0.95em 0 0.3em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc blockquote {
      margin: 1em 0;
      padding: 0.78em 1.05em;
      background: var(--nc-accent-bg);
      border-left: 3.5px solid #7C8AD6;
      border-radius: 0 8px 8px 0;
      color: #DCE1EE;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc blockquote p:first-child { margin-top: 0; }
    .nc-doc blockquote p:last-child { margin-bottom: 0; }
    .nc-doc strong { font-weight: 700; color: #FFFFFF; }
    .nc-doc a { color: var(--nc-accent-strong); text-decoration: underline; text-decoration-color: #49568C; text-underline-offset: 2px; }
    .nc-doc hr { border: 0; height: 1px; background: linear-gradient(90deg, transparent, var(--nc-accent-border), transparent); margin: 1.35em 0; }

    .nc-doc table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.05em 0;
      font-size: 0.91em;
      border: 1px solid var(--nc-border);
    }
    .nc-doc thead th {
      background: #1A2033;
      color: #F1F5FF;
      font-weight: 700;
      text-align: left;
      padding: 0.58em 0.8em;
      border-bottom: 1px solid var(--nc-accent-border);
    }
    .nc-doc tbody td { padding: 0.52em 0.8em; border-bottom: 1px solid #202638; vertical-align: top; }
    .nc-doc tbody tr:nth-child(even) td { background: #131724; }
    .nc-doc tbody tr:last-child td { border-bottom: 0; }

    .nc-doc :not(pre) > code {
      font-family: ${fonts.mono};
      font-size: 0.86em;
      background: #1D2336;
      color: #BFC9FA;
      padding: 0.14em 0.38em;
      border-radius: 4px;
    }

    .nc-doc pre {
      font-family: ${fonts.mono};
      font-size: 0.83em;
      line-height: 1.55;
      background: var(--nc-code-bg);
      border: 1px solid var(--nc-code-border);
      border-radius: 8px;
      padding: 0.85em 1em;
      margin: 1em 0;
      color: #E2E8F0;
      white-space: pre-wrap;
      word-break: break-word;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .katex-display {
      margin: 0.95em 0;
      padding: 0.65em 0.9em;
      background: #141825;
      border: 1px solid #252C42;
      border-radius: 8px;
      overflow-x: auto;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .hljs-keyword, .nc-doc .hljs-selector-tag { color: #A5B4FC; font-weight: 600; }
    .nc-doc .hljs-string, .nc-doc .hljs-attr { color: #6EE7B7; }
    .nc-doc .hljs-number, .nc-doc .hljs-literal { color: #FDBA74; }
    .nc-doc .hljs-title, .nc-doc .hljs-function { color: #93C5FD; font-weight: 600; }
    .nc-doc .hljs-comment { color: #64748B; font-style: italic; }
    .nc-doc .hljs-built_in, .nc-doc .hljs-type { color: #D8B4FE; }
  `
      : `
    .nc-doc {
      --nc-text: #272C38;
      --nc-heading: #181C26;
      --nc-muted: #646F84;
      --nc-accent: #5361A8;
      --nc-accent-strong: #3E4C8C;
      --nc-accent-bg: #F3F5FB;
      --nc-accent-border: #D6DDF0;
      --nc-warm-bg: #FAF7F0;
      --nc-warm-border: #E5D4B3;
      --nc-border: #E4E8F1;
      --nc-code-bg: #F6F7FA;
      --nc-code-border: #E4E7EF;
    }

    .nc-doc-title-block.nc-title-aesthetic {
      margin-bottom: 1.25em;
    }

    .nc-doc-title {
      font-family: ${fonts.heading};
      font-size: 2.05em;
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: -0.02em;
      color: var(--nc-heading);
      margin: 0;
    }

    .nc-doc-title-rule {
      margin-top: 0.55em;
      width: 48px;
      height: 3px;
      border-radius: 999px;
      background: #5361A8;
    }

    .nc-doc .nc-toc {
      background: var(--nc-accent-bg);
      border: 1px solid var(--nc-accent-border);
      border-radius: 8px;
      padding: 0.9em 1.15em;
      margin-bottom: 1.5em;
    }

    .nc-doc .nc-toc-title {
      font-family: ${fonts.body};
      font-size: 0.74em;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--nc-accent);
      margin-bottom: 0.5em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc .nc-toc-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .nc-doc .nc-toc-item {
      margin: 0.2em 0;
      line-height: 1.4;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .nc-toc-item a {
      color: var(--nc-text);
      text-decoration: none;
      border: none;
    }

    .nc-doc .nc-toc-level-1 { font-weight: 600; font-size: 0.92em; }
    .nc-doc .nc-toc-level-2 { padding-left: 1em; font-size: 0.88em; color: var(--nc-muted); }
    .nc-doc .nc-toc-level-3 { padding-left: 2em; font-size: 0.84em; color: var(--nc-muted); }

    .nc-doc h1 {
      font-family: ${fonts.heading};
      font-size: 1.58em;
      font-weight: 700;
      line-height: 1.25;
      color: var(--nc-heading);
      margin: 1.3em 0 0.55em;
      padding-bottom: 0.28em;
      border-bottom: 1.5px solid var(--nc-accent-border);
      letter-spacing: -0.015em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h2 {
      font-family: ${fonts.heading};
      font-size: 1.26em;
      font-weight: 700;
      line-height: 1.3;
      color: var(--nc-accent-strong);
      margin: 1.25em 0 0.45em;
      padding-left: 0.55em;
      border-left: 3px solid #7C8AD6;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h3 {
      font-family: ${fonts.body};
      font-size: 1.05em;
      font-weight: 700;
      line-height: 1.35;
      color: var(--nc-heading);
      margin: 1.05em 0 0.35em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h4 {
      font-family: ${fonts.body};
      font-size: 0.95em;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--nc-accent);
      margin: 0.95em 0 0.3em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc blockquote {
      margin: 1em 0;
      padding: 0.78em 1.05em;
      background: var(--nc-accent-bg);
      border-left: 3.5px solid #5E6EC2;
      border-radius: 0 8px 8px 0;
      color: #2C3446;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc blockquote p:first-child { margin-top: 0; }
    .nc-doc blockquote p:last-child { margin-bottom: 0; }

    .nc-doc strong {
      font-weight: 700;
      color: #161B26;
    }

    .nc-doc a {
      color: var(--nc-accent-strong);
      text-decoration: underline;
      text-decoration-color: #B4BFE8;
      text-underline-offset: 2px;
    }

    .nc-doc hr {
      border: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--nc-accent-border), transparent);
      margin: 1.35em 0;
    }

    .nc-doc table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.05em 0;
      font-size: 0.91em;
      border: 1px solid var(--nc-border);
    }

    .nc-doc thead th {
      background: #EEF2FA;
      color: #222B45;
      font-weight: 700;
      text-align: left;
      padding: 0.58em 0.8em;
      border-bottom: 1px solid var(--nc-accent-border);
    }

    .nc-doc tbody td {
      padding: 0.52em 0.8em;
      border-bottom: 1px solid #EDF0F6;
      vertical-align: top;
    }

    .nc-doc tbody tr:nth-child(even) td {
      background: #FAFBFD;
    }

    .nc-doc tbody tr:last-child td {
      border-bottom: 0;
    }

    .nc-doc :not(pre) > code {
      font-family: ${fonts.mono};
      font-size: 0.86em;
      background: #EEF1F8;
      color: #364375;
      padding: 0.14em 0.38em;
      border-radius: 4px;
    }

    .nc-doc pre {
      font-family: ${fonts.mono};
      font-size: 0.83em;
      line-height: 1.55;
      background: var(--nc-code-bg);
      border: 1px solid var(--nc-code-border);
      border-radius: 8px;
      padding: 0.85em 1em;
      margin: 1em 0;
      white-space: pre-wrap;
      word-break: break-word;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .katex-display {
      margin: 0.95em 0;
      padding: 0.65em 0.9em;
      background: #FAFBFD;
      border: 1px solid #E9EDF6;
      border-radius: 8px;
      overflow-x: auto;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .hljs-keyword,
    .nc-doc .hljs-selector-tag { color: #5260AD; font-weight: 600; }
    .nc-doc .hljs-string,
    .nc-doc .hljs-attr { color: #2D7A5E; }
    .nc-doc .hljs-number,
    .nc-doc .hljs-literal { color: #B46028; }
    .nc-doc .hljs-title,
    .nc-doc .hljs-function { color: #2B5B84; font-weight: 600; }
    .nc-doc .hljs-comment { color: #7C879B; font-style: italic; }
    .nc-doc .hljs-built_in,
    .nc-doc .hljs-type { color: #6E4E9E; }
  `
    : isDark
      ? `
    .nc-doc {
      --nc-text: #E4E4E7;
      --nc-heading: #FFFFFF;
      --nc-muted: #A1A1AA;
      --nc-border: #2E2E36;
      --nc-rule: #E4E4E7;
    }

    .nc-doc-title-block.nc-title-minimal {
      margin-bottom: 1.45em;
      padding-bottom: 0.7em;
      border-bottom: 1.5px solid #E4E4E7;
    }

    .nc-doc-title {
      font-family: ${fonts.heading};
      font-size: 1.95em;
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: -0.015em;
      color: var(--nc-heading);
      margin: 0;
    }

    .nc-doc .nc-toc {
      border-top: 1px solid #D4D4D8;
      border-bottom: 1px solid #3F3F46;
      padding: 0.75em 0;
      margin-bottom: 1.45em;
    }

    .nc-doc .nc-title-minimal + .nc-toc {
      border-top: 0;
      padding-top: 0.15em;
    }

    .nc-doc .nc-toc-title {
      font-family: ${fonts.heading};
      font-size: 0.85em;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--nc-heading);
      margin-bottom: 0.45em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc .nc-toc-list { list-style: none; margin: 0; padding: 0; }
    .nc-doc .nc-toc-item { margin: 0.16em 0; line-height: 1.38; break-inside: avoid; page-break-inside: avoid; }
    .nc-doc .nc-toc-item a { color: var(--nc-text); text-decoration: none; }
    .nc-doc .nc-toc-level-1 { font-weight: 600; font-size: 0.92em; }
    .nc-doc .nc-toc-level-2 { padding-left: 1.1em; font-size: 0.88em; color: #D4D4D8; }
    .nc-doc .nc-toc-level-3 { padding-left: 2.2em; font-size: 0.84em; color: #A1A1AA; }

    .nc-doc h1 {
      font-family: ${fonts.heading};
      font-size: 1.48em;
      font-weight: 700;
      line-height: 1.24;
      color: var(--nc-heading);
      margin: 1.3em 0 0.5em;
      padding-bottom: 0.22em;
      border-bottom: 1px solid #D4D4D8;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h2 {
      font-family: ${fonts.heading};
      font-size: 1.22em;
      font-weight: 700;
      line-height: 1.28;
      color: var(--nc-heading);
      margin: 1.18em 0 0.4em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h3 {
      font-family: ${fonts.heading};
      font-size: 1.05em;
      font-weight: 600;
      font-style: italic;
      line-height: 1.32;
      color: #F4F4F5;
      margin: 1em 0 0.32em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h4 {
      font-family: ${fonts.heading};
      font-size: 0.96em;
      font-weight: 700;
      color: #E4E4E7;
      margin: 0.9em 0 0.25em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc blockquote {
      margin: 0.95em 0;
      padding: 0.15em 0 0.15em 1em;
      border-left: 2px solid #A1A1AA;
      color: #D4D4D8;
      font-style: italic;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc blockquote p:first-child { margin-top: 0; }
    .nc-doc blockquote p:last-child { margin-bottom: 0; }
    .nc-doc strong { font-weight: 700; color: #FFFFFF; }
    .nc-doc a { color: #F4F4F5; text-decoration: underline; text-decoration-color: #71717A; text-underline-offset: 2px; }
    .nc-doc hr { border: 0; border-top: 1px solid #3F3F46; margin: 1.25em 0; }

    .nc-doc table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.05em 0;
      font-size: 0.91em;
      border-top: 1.5px solid #E4E4E7;
      border-bottom: 1.5px solid #E4E4E7;
    }

    .nc-doc thead th {
      font-weight: 700;
      text-align: left;
      padding: 0.5em 0.65em;
      border-bottom: 1px solid #A1A1AA;
      color: #FFFFFF;
    }

    .nc-doc tbody td {
      padding: 0.45em 0.65em;
      border-bottom: 1px solid #27272A;
      vertical-align: top;
    }

    .nc-doc tbody tr:last-child td { border-bottom: 0; }

    .nc-doc :not(pre) > code {
      font-family: ${fonts.mono};
      font-size: 0.85em;
      background: #1C1C22;
      color: #F4F4F5;
      padding: 0.1em 0.32em;
      border-radius: 3px;
    }

    .nc-doc pre {
      font-family: ${fonts.mono};
      font-size: 0.82em;
      line-height: 1.52;
      background: #131318;
      border: 1px solid #2B2B34;
      border-radius: 3px;
      padding: 0.8em 0.95em;
      margin: 0.95em 0;
      color: #E4E4E7;
      white-space: pre-wrap;
      word-break: break-word;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .katex-display {
      margin: 0.9em 0;
      padding: 0.2em 0;
      overflow-x: auto;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .hljs-keyword, .nc-doc .hljs-selector-tag { color: #FFFFFF; font-weight: 700; }
    .nc-doc .hljs-string, .nc-doc .hljs-attr { color: #D4D4D8; }
    .nc-doc .hljs-number, .nc-doc .hljs-literal { color: #E4E4E7; }
    .nc-doc .hljs-title, .nc-doc .hljs-function { color: #FAFAFA; font-weight: 600; }
    .nc-doc .hljs-comment { color: #9CA3AF; font-style: italic; }
  `
      : `
    .nc-doc {
      --nc-text: #1B1B1B;
      --nc-heading: #0A0A0A;
      --nc-muted: #555555;
      --nc-border: #D4D4D8;
      --nc-rule: #18181B;
    }

    .nc-doc-title-block.nc-title-minimal {
      margin-bottom: 1.45em;
      padding-bottom: 0.7em;
      border-bottom: 1.5px solid #111111;
    }

    .nc-doc-title {
      font-family: ${fonts.heading};
      font-size: 1.95em;
      font-weight: 700;
      line-height: 1.18;
      letter-spacing: -0.015em;
      color: var(--nc-heading);
      margin: 0;
    }

    .nc-doc .nc-toc {
      border-top: 1px solid #222222;
      border-bottom: 1px solid #C4C4C4;
      padding: 0.75em 0;
      margin-bottom: 1.45em;
    }

    .nc-doc .nc-title-minimal + .nc-toc {
      border-top: 0;
      padding-top: 0.15em;
    }

    .nc-doc .nc-toc-title {
      font-family: ${fonts.heading};
      font-size: 0.85em;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--nc-heading);
      margin-bottom: 0.45em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc .nc-toc-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .nc-doc .nc-toc-item {
      margin: 0.16em 0;
      line-height: 1.38;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .nc-toc-item a {
      color: var(--nc-text);
      text-decoration: none;
    }

    .nc-doc .nc-toc-level-1 { font-weight: 600; font-size: 0.92em; }
    .nc-doc .nc-toc-level-2 { padding-left: 1.1em; font-size: 0.88em; color: #3A3A3A; }
    .nc-doc .nc-toc-level-3 { padding-left: 2.2em; font-size: 0.84em; color: #555555; }

    .nc-doc h1 {
      font-family: ${fonts.heading};
      font-size: 1.48em;
      font-weight: 700;
      line-height: 1.24;
      color: var(--nc-heading);
      margin: 1.3em 0 0.5em;
      padding-bottom: 0.22em;
      border-bottom: 1px solid #262626;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h2 {
      font-family: ${fonts.heading};
      font-size: 1.22em;
      font-weight: 700;
      line-height: 1.28;
      color: var(--nc-heading);
      margin: 1.18em 0 0.4em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h3 {
      font-family: ${fonts.heading};
      font-size: 1.05em;
      font-weight: 600;
      font-style: italic;
      line-height: 1.32;
      color: #1F1F1F;
      margin: 1em 0 0.32em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc h4 {
      font-family: ${fonts.heading};
      font-size: 0.96em;
      font-weight: 700;
      color: #2A2A2A;
      margin: 0.9em 0 0.25em;
      break-after: avoid;
      page-break-after: avoid;
    }

    .nc-doc blockquote {
      margin: 0.95em 0;
      padding: 0.15em 0 0.15em 1em;
      border-left: 2px solid #2E2E2E;
      color: #2C2C2C;
      font-style: italic;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc blockquote p:first-child { margin-top: 0; }
    .nc-doc blockquote p:last-child { margin-bottom: 0; }

    .nc-doc strong {
      font-weight: 700;
      color: #0A0A0A;
    }

    .nc-doc a {
      color: #111111;
      text-decoration: underline;
      text-decoration-color: #888888;
      text-underline-offset: 2px;
    }

    .nc-doc hr {
      border: 0;
      border-top: 1px solid #C8C8C8;
      margin: 1.25em 0;
    }

    .nc-doc table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.05em 0;
      font-size: 0.91em;
      border-top: 1.5px solid #111111;
      border-bottom: 1.5px solid #111111;
    }

    .nc-doc thead th {
      font-weight: 700;
      text-align: left;
      padding: 0.5em 0.65em;
      border-bottom: 1px solid #262626;
      color: #0A0A0A;
    }

    .nc-doc tbody td {
      padding: 0.45em 0.65em;
      border-bottom: 1px solid #EAEAEA;
      vertical-align: top;
    }

    .nc-doc tbody tr:last-child td {
      border-bottom: 0;
    }

    .nc-doc :not(pre) > code {
      font-family: ${fonts.mono};
      font-size: 0.85em;
      background: #F4F4F5;
      color: #18181B;
      padding: 0.1em 0.32em;
      border-radius: 3px;
    }

    .nc-doc pre {
      font-family: ${fonts.mono};
      font-size: 0.82em;
      line-height: 1.52;
      background: #FAFAFA;
      border: 1px solid #DFDFE2;
      border-radius: 3px;
      padding: 0.8em 0.95em;
      margin: 0.95em 0;
      white-space: pre-wrap;
      word-break: break-word;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .katex-display {
      margin: 0.9em 0;
      padding: 0.2em 0;
      overflow-x: auto;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .hljs-keyword,
    .nc-doc .hljs-selector-tag { color: #111111; font-weight: 700; }
    .nc-doc .hljs-string,
    .nc-doc .hljs-attr { color: #383838; }
    .nc-doc .hljs-number,
    .nc-doc .hljs-literal { color: #2A2A2A; }
    .nc-doc .hljs-title,
    .nc-doc .hljs-function { color: #0F0F0F; font-weight: 600; }
    .nc-doc .hljs-comment { color: #6E6E6E; font-style: italic; }
  `;

  return `
    ${pageCss}

    .nc-doc {
      font-family: ${fonts.body};
      font-size: ${fontSizePt}pt;
      line-height: ${lineHeight};
      color: var(--nc-text);
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .nc-doc > *:first-child {
      margin-top: 0 !important;
    }

    ${
      options.mode === "pdf"
        ? `
    .nc-doc .nc-section-break {
      break-before: page;
      page-break-before: always;
      margin-top: 0 !important;
    }
    .nc-doc .nc-centered-page {
      display: flex;
      flex-direction: column;
      justify-content: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .nc-doc .nc-centered-page-break {
      break-before: page;
      page-break-before: always;
    }
    .nc-doc .nc-centered-page > *:first-child {
      margin-top: 0 !important;
    }
    `
        : ""
    }

    .nc-doc .nc-toc-continued {
      margin-top: 0;
      padding-top: 1.05em;
    }

    .nc-doc .nc-toc-item a {
      display: flex;
      align-items: baseline;
      width: 100%;
      gap: 0.35em;
    }

    .nc-doc .nc-toc-text {
      flex: 0 1 auto;
      min-width: 0;
    }

    .nc-doc .nc-toc-leader {
      flex: 1 1 auto;
      min-width: 1.2em;
      border-bottom: 1px dotted ${
        isDark
          ? isAesthetic
            ? "#3E4A6B"
            : "#52525B"
          : isAesthetic
            ? "#C3CBE0"
            : "#B8B8BE"
      };
      transform: translateY(-0.18em);
    }

    .nc-doc .nc-toc-page {
      flex: 0 0 auto;
      min-width: 1.5em;
      text-align: right;
      font-variant-numeric: tabular-nums;
      color: var(--nc-muted);
      font-weight: 500;
    }

    .nc-doc p {
      margin: 0.65em 0;
      orphans: 2;
      widows: 2;
    }

    .nc-doc ul,
    .nc-doc ol {
      margin: 0.55em 0;
      padding-left: 1.55em;
    }

    .nc-doc ul { list-style-type: disc; }
    .nc-doc ul ul { list-style-type: circle; }
    .nc-doc ul ul ul { list-style-type: square; }
    .nc-doc ol { list-style-type: decimal; }

    .nc-doc li {
      margin: 0.24em 0;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc li > p {
      margin: 0.2em 0;
    }

    .nc-doc li > ul,
    .nc-doc li > ol {
      margin: 0.2em 0;
    }

    .nc-doc input[type="checkbox"] {
      margin-right: 0.45em;
      accent-color: ${isAesthetic ? (isDark ? "#8C9BF0" : "#5361A8") : isDark ? "#F4F4F5" : "#111111"};
    }

    .nc-doc pre code {
      background: transparent !important;
      padding: 0 !important;
      color: inherit;
      font-size: inherit;
    }

    .nc-doc thead {
      display: table-header-group;
    }

    .nc-doc tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 1em auto;
      border-radius: ${isAesthetic ? "6px" : "2px"};
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .nc-doc .katex {
      font-size: 1.04em;
    }

    ${themeCss}
  `;
}
