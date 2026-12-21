import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Download,
  FilePlus2,
  SlidersHorizontal,
  Sparkles,
  Type,
} from "lucide-react";

export const metadata: Metadata = {
  title: "How to Use NoteCraft — Markdown to PDF Guide",
  description:
    "Step-by-step tutorial on turning ChatGPT study notes and Markdown into formatted PDFs with NoteCraft.",
};

const CHEATSHEET_ROWS = [
  {
    element: "Headings",
    syntax: "# Main Heading\n## Section\n### Subsection",
    notes: "Automatically builds the Table of Contents when enabled.",
  },
  {
    element: "Emphasis",
    syntax: "**Bold text** and *italic text*",
    notes: "Standard Markdown emphasis.",
  },
  {
    element: "Lists & Nesting",
    syntax: "1. First item\n   - Nested bullet\n- [x] Completed task",
    notes: "Ordered, unordered, nested, and task lists.",
  },
  {
    element: "Callout / Quote",
    syntax: "> **Key Idea:** Keep formulas concise.",
    notes: "Renders as a pastel card in Aesthetic or an italic bar in Minimal.",
  },
  {
    element: "Tables",
    syntax: "| Term | Meaning |\n| :--- | :--- |\n| ETL | Extract, Transform, Load |",
    notes: "Long tables automatically repeat headers across page breaks.",
  },
  {
    element: "Code Blocks",
    syntax: "```python\ndef f(x):\n    return x * 2\n```",
    notes: "Syntax-highlighted with JetBrains Mono.",
  },
  {
    element: "Inline & Display Math",
    syntax: "Inline: $E = mc^2$\n\n$$\n\\int_0^1 x^2\\,dx = \\frac{1}{3}\n$$",
    notes: "Also supports ChatGPT's \\(...\\) and \\[...\\] delimiters.",
  },
  {
    element: "Flow Expressions",
    syntax: "$$ Sources \\rightarrow ETL \\rightarrow DW \\rightarrow Data\\ Marts $$",
    notes: "Single-line arrows render centered automatically.",
  },
];

export default function HowToPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-neutral-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
            </div>
            <span className="text-[14.5px] font-semibold tracking-tight text-neutral-900">
              NoteCraft
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 py-1.5 text-[13px] font-medium text-white shadow-xs hover:bg-neutral-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Editor</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 space-y-8">
        {/* Hero */}
        <section className="rounded-2xl border border-neutral-200/90 bg-white p-7 sm:p-9 shadow-2xs">
          <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11.5px] font-medium text-neutral-600">
            Getting Started Guide
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            How to turn ChatGPT notes into a clean PDF
          </h1>
          <p className="mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-neutral-600">
            NoteCraft is built for students and researchers who want study notes that look like a real typeset document—not a raw chat transcript. Follow the steps below to go from raw Markdown to a multi-page PDF in seconds.
          </p>

          {/* 4-Step Quick Workflow */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Step 1
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900">
                Copy &amp; Paste Your Notes
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">
                Copy any Markdown study guide from ChatGPT and click <strong>Paste from Clipboard</strong> (or press <kbd className="rounded border border-neutral-200 bg-white px-1 py-0.5 font-mono text-[11px]">Ctrl+V</kbd> / <kbd className="rounded border border-neutral-200 bg-white px-1 py-0.5 font-mono text-[11px]">⌘V</kbd>) in the left editor.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Step 2
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900">
                Give Your Document a Title
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">
                Type a title in the <strong>Document Title</strong> field right above the editor (or click the title in the top bar). It appears at the top of Page 1, in running headers, and as the PDF filename.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Step 3
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900">
                Clean Up Chat Filler
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">
                If NoteCraft detects greetings (&ldquo;Sure! Here&rsquo;s...&rdquo;), sign-offs (&ldquo;Hope this helps!&rdquo;), or outer <code className="rounded bg-neutral-200/70 px-1 text-[12px]">```markdown</code> wrappers, click <strong>Clean Notes</strong> to inspect the diff and apply.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Step 4
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900">
                Pick a Style &amp; Download PDF
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">
                Switch between <strong>Minimal</strong> and <strong>Aesthetic</strong> at the top, watch the live paginated preview update, and click <strong>Download PDF</strong> when ready.
              </p>
            </div>
          </div>
        </section>

        {/* Styles & Layout Controls */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-neutral-900">
              <Type className="h-4 w-4 text-neutral-500" />
              <h2 className="text-[16px] font-semibold">Minimal vs. Aesthetic</h2>
            </div>
            <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-neutral-600">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
                <div>
                  <strong className="text-neutral-900">Minimal (Default):</strong>{" "}
                  Classic academic textbook typesetting using <em>Source Serif 4</em>, crisp monochrome dividers, italic quote rules, and clean booktabs tables.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5361A8]" />
                <div>
                  <strong className="text-neutral-900">Aesthetic:</strong>{" "}
                  Editorial study-notes layout pairing <em>Lora</em> headings with <em>Plus Jakarta Sans</em> body text, soft indigo callout cards, tinted striped tables, and framed display equations.
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-neutral-900">
              <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
              <h2 className="text-[16px] font-semibold">Layout &amp; Page Controls</h2>
            </div>
            <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-neutral-600">
              <li className="flex items-start gap-2.5">
                <FilePlus2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700" />
                <div>
                  <strong className="text-neutral-900">New section in new page:</strong>{" "}
                  Starts every major section (<code className="rounded bg-neutral-100 px-1 text-[12px]">#</code> / <code className="rounded bg-neutral-100 px-1 text-[12px]">##</code>) on its own page and vertically centers sparse pages so short sections look balanced.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700" />
                <div>
                  <strong className="text-neutral-900">Settings Drawer:</strong>{" "}
                  Customize paper size (<strong>A4</strong>, <strong>A5</strong>, <strong>Letter</strong>), orientation, margins, font family, font size, line spacing, page numbers, headers/footers, and automatic Table of Contents.
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* Clean Notes Explanation */}
        <section className="rounded-2xl border border-neutral-200/90 bg-white p-7 shadow-2xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#475599]" />
            <h2 className="text-[17px] font-semibold text-neutral-900">
              How &ldquo;Clean Notes&rdquo; Works Safely
            </h2>
          </div>
          <p className="mt-2.5 text-[14px] leading-relaxed text-neutral-600">
            NoteCraft never alters your pasted text automatically. When you paste a ChatGPT response, a prompt appears if conversational filler or wrapper formatting is detected. Clicking <strong>Clean Notes</strong> opens a diff view so you can review every removed line before applying:
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-neutral-700">
            <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 px-4 py-3">
              <strong className="block text-neutral-900">Removed safely</strong>
              <span className="mt-0.5 block text-neutral-600">
                Intro greetings (&ldquo;Sure! Here&rsquo;s...&rdquo;), closing offers (&ldquo;Let me know if you need anything else!&rdquo;), outer <code className="text-[12px]">```markdown</code> fences, and AI source tokens.
              </span>
            </div>
            <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 px-4 py-3">
              <strong className="block text-neutral-900">Always recoverable</strong>
              <span className="mt-0.5 block text-neutral-600">
                Educational explanations, equations, tables, and inner code blocks are preserved. After applying, you can undo anytime with the <strong>Undo</strong> toast or <kbd className="rounded border border-neutral-200 bg-white px-1 font-mono text-[11px]">Ctrl+Z</kbd>.
              </span>
            </div>
          </div>
        </section>

        {/* Markdown & LaTeX Cheat Sheet */}
        <section className="rounded-2xl border border-neutral-200/90 bg-white p-7 shadow-2xs">
          <h2 className="text-[17px] font-semibold text-neutral-900">
            Markdown &amp; LaTeX Cheat Sheet
          </h2>
          <p className="mt-1.5 text-[13.5px] text-neutral-500">
            Everything below renders live in the paper preview and exports as searchable text and crisp vector math in your PDF.
          </p>

          <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Element</th>
                  <th className="px-4 py-2.5 font-semibold">Markdown Syntax</th>
                  <th className="px-4 py-2.5 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80">
                {CHEATSHEET_ROWS.map((row) => (
                  <tr key={row.element} className="align-top">
                    <td className="px-4 py-3 font-medium text-neutral-900 whitespace-nowrap">
                      {row.element}
                    </td>
                    <td className="px-4 py-3">
                      <pre className="whitespace-pre-wrap font-mono text-[12px] text-neutral-700 bg-neutral-50 rounded-md border border-neutral-200/70 px-2.5 py-1.5">
                        {row.syntax}
                      </pre>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-neutral-200/90 bg-white px-7 py-6 shadow-2xs">
          <div>
            <h2 className="text-[16px] font-semibold text-neutral-900">
              Ready to create your study PDF?
            </h2>
            <p className="mt-0.5 text-[13.5px] text-neutral-500">
              Your notes and settings are automatically saved in your browser—no login required.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-[13.5px] font-medium text-white shadow-xs hover:bg-neutral-800 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Open NoteCraft Editor</span>
          </Link>
        </section>
      </main>
    </div>
  );
}
