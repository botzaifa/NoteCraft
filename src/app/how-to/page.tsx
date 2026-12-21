import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  Download,
  FilePlus2,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Type,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "How to Use NoteCraft — Markdown to PDF Guide",
  description:
    "Step-by-step tutorial on turning ChatGPT or other AI study notes and Markdown into formatted PDFs with NoteCraft.",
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
    notes: "Also supports \\(...\\) and \\[...\\] delimiters from ChatGPT and other AI tools.",
  },
  {
    element: "Flow Expressions",
    syntax: "$$ Sources \\rightarrow ETL \\rightarrow DW \\rightarrow Data\\ Marts $$",
    notes: "Single-line arrows render centered automatically.",
  },
];

export default function HowToPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        {/* Hero */}
        <section className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-7 sm:p-9 shadow-2xs">
          <span className="inline-flex items-center rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-2.5 py-0.5 text-[11.5px] font-medium text-neutral-600 dark:text-neutral-400">
            Getting Started Guide
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            How to turn ChatGPT or other AI notes into a clean PDF
          </h1>
          <p className="mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            NoteCraft is free to use and turns pasted ChatGPT, Claude, Gemini, or other AI study guides and raw Markdown into typeset, searchable PDFs. Follow these four quick steps to get started.
          </p>

          {/* 4-Step Quick Workflow */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                Step 1
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Copy &amp; Paste Your Notes
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Open the <Link href="/editor" className="underline underline-offset-2 text-neutral-900 dark:text-neutral-200">Editor</Link>, copy any Markdown response from ChatGPT or another AI tool, and click <strong>Paste from Clipboard</strong> (or press <kbd className="rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-1 py-0.5 font-mono text-[11px]">Ctrl+V</kbd> / <kbd className="rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-1 py-0.5 font-mono text-[11px]">⌘V</kbd>).
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                Step 2
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Give Your Document a Title
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Type a title in the <strong>Document Title</strong> field right above the editor (or click the title in the top bar). It appears at the top of Page 1, in running headers, and as your PDF filename.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                Step 3
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Clean Up Chat Filler
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                When NoteCraft detects greetings (&ldquo;Sure! Here&rsquo;s...&rdquo;), sign-offs (&ldquo;Hope this helps!&rdquo;), or outer <code className="rounded bg-neutral-200/70 dark:bg-neutral-800 px-1 text-[12px]">```markdown</code> wrappers, click <strong>Clean Notes</strong> to inspect the diff and apply.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                Step 4
              </div>
              <h2 className="mt-1 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Pick a Style &amp; Download PDF
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Switch between <strong>Minimal</strong> and <strong>Aesthetic</strong> at the top, optionally toggle <strong>Dark PDF</strong> above the paper preview, and click <strong>Download PDF</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Styles & Layout Controls */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-neutral-900 dark:text-neutral-100">
              <Type className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
              <h2 className="text-[16px] font-semibold">Minimal vs. Aesthetic</h2>
            </div>
            <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900 dark:text-neutral-100" />
                <div>
                  <strong className="text-neutral-900 dark:text-neutral-100">Minimal (Default):</strong>{" "}
                  Academic textbook typesetting using <em>Source Serif 4</em>, crisp monochrome dividers, italic quote rules, and clean booktabs tables.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5361A8] dark:text-[#8C9BF0]" />
                <div>
                  <strong className="text-neutral-900 dark:text-neutral-100">Aesthetic:</strong>{" "}
                  Editorial study-notes layout pairing <em>Lora</em> headings with <em>Plus Jakarta Sans</em> body text, soft indigo callout cards, tinted striped tables, and framed display equations.
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-neutral-900 dark:text-neutral-100">
              <SlidersHorizontal className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
              <h2 className="text-[16px] font-semibold">Layout &amp; Dark PDF Mode</h2>
            </div>
            <ul className="mt-3.5 space-y-3 text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start gap-2.5">
                <FilePlus2 className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-300" />
                <div>
                  <strong className="text-neutral-900 dark:text-neutral-100">New section in new page:</strong>{" "}
                  Starts every major section (<code className="rounded bg-neutral-100 dark:bg-neutral-800 px-1 text-[12px]">#</code> / <code className="rounded bg-neutral-100 dark:bg-neutral-800 px-1 text-[12px]">##</code>) on its own page and vertically centers sparse pages automatically.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Moon className="mt-0.5 h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-300" />
                <div>
                  <strong className="text-neutral-900 dark:text-neutral-100">White or Dark PDFs:</strong>{" "}
                  PDFs export with a crisp white background by default. Toggle <strong>Dark PDF</strong> above the preview (or in Settings) for a black background with light typography.
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* Clean Notes Explanation */}
        <section className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-7 shadow-2xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#475599] dark:text-[#8C9BF0]" />
            <h2 className="text-[17px] font-semibold text-neutral-900 dark:text-neutral-100">
              How &ldquo;Clean Notes&rdquo; Works Safely
            </h2>
          </div>
          <p className="mt-2.5 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            NoteCraft never alters your pasted text automatically. When you paste a response from ChatGPT or another AI tool, a prompt appears if conversational filler or wrapper formatting is detected. Clicking <strong>Clean Notes</strong> opens a diff view so you can review every removed line before applying:
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-neutral-700 dark:text-neutral-300">
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 px-4 py-3">
              <strong className="block text-neutral-900 dark:text-neutral-100">Removed safely</strong>
              <span className="mt-0.5 block text-neutral-600 dark:text-neutral-400">
                Intro greetings (&ldquo;Sure! Here&rsquo;s...&rdquo;), closing offers (&ldquo;Let me know if you need anything else!&rdquo;), outer <code className="text-[12px]">```markdown</code> fences, and AI source tokens.
              </span>
            </div>
            <div className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 px-4 py-3">
              <strong className="block text-neutral-900 dark:text-neutral-100">Always recoverable</strong>
              <span className="mt-0.5 block text-neutral-600 dark:text-neutral-400">
                Educational explanations, equations, tables, and inner code blocks are preserved. After applying, you can undo anytime with the <strong>Undo</strong> toast or <kbd className="rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-1 font-mono text-[11px]">Ctrl+Z</kbd>.
              </span>
            </div>
          </div>
        </section>

        {/* Markdown & LaTeX Cheat Sheet */}
        <section className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-7 shadow-2xs">
          <h2 className="text-[17px] font-semibold text-neutral-900 dark:text-neutral-100">
            Markdown &amp; LaTeX Cheat Sheet
          </h2>
          <p className="mt-1.5 text-[13.5px] text-neutral-500 dark:text-neutral-400">
            Everything below renders live in the paper preview and exports as searchable text and crisp vector math in your PDF.
          </p>

          <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Element</th>
                  <th className="px-4 py-2.5 font-semibold">Markdown Syntax</th>
                  <th className="px-4 py-2.5 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
                {CHEATSHEET_ROWS.map((row) => (
                  <tr key={row.element} className="align-top">
                    <td className="px-4 py-3 font-medium text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                      {row.element}
                    </td>
                    <td className="px-4 py-3">
                      <pre className="whitespace-pre-wrap font-mono text-[12px] text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900 rounded-md border border-neutral-200/70 dark:border-neutral-800 px-2.5 py-1.5">
                        {row.syntax}
                      </pre>
                    </td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-7 py-6 shadow-2xs">
          <div>
            <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
              Ready to create your study PDF?
            </h2>
            <p className="mt-0.5 text-[13.5px] text-neutral-500 dark:text-neutral-400">
              Free to use. Your notes and settings are automatically saved in your browser—no login required.
            </p>
          </div>
          <Link
            href="/editor"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-4 py-2 text-[13.5px] font-medium text-white dark:text-neutral-900 shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Open NoteCraft Editor</span>
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
