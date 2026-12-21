import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Moon, RemoveFormatting } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "NoteCraft",
  description:
    "Free to use. Paste ChatGPT or other AI study notes, strip chat filler, preview real pages, and download PDFs with LaTeX math.",
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Free to use · No sign-up · Works in your browser
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-[42px] sm:leading-[1.12]">
                Turn ChatGPT or other AI notes into study-ready PDFs.
              </h1>

              <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Paste Markdown, clean out chat filler, pick Minimal or Aesthetic, and export multi-page PDFs with LaTeX math and tables.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/editor"
                  className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-5 py-2.5 text-sm font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                >
                  <span>Open Editor</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/how-to"
                  className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  How it works
                </Link>
              </div>
            </div>

            {/* Side-by-side preview */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/70 px-4 py-2">
                  <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                    notes.md
                  </span>
                  <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                    A4 PDF
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 dark:divide-neutral-800">
                  <div className="p-4 font-mono text-[11.5px] leading-relaxed text-neutral-600 dark:text-neutral-400 bg-white dark:bg-[#111216]">
                    <div className="text-neutral-900 dark:text-neutral-100 font-semibold">
                      # Data Warehousing
                    </div>
                    <div className="mt-2">
                      Flow: <span className="text-[#5260AD] dark:text-[#A5B4FC]">$$ Sources \rightarrow ETL \rightarrow DW $$</span>
                    </div>
                    <div className="mt-2 italic text-neutral-500">
                      &gt; Note: OLAP favors read-heavy queries.
                    </div>
                    <div className="mt-2 text-neutral-400">
                      | Layer | Latency |
                    </div>
                  </div>

                  <div className="bg-[#F3F4F6] dark:bg-[#0B0C0F] p-4">
                    <div className="rounded-[2px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3.5">
                      <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-1 text-[8px] text-neutral-400">
                        <span>Data Warehousing</span>
                        <span>NoteCraft</span>
                      </div>
                      <div className="mt-2 text-[12px] font-bold text-neutral-900 dark:text-neutral-100 font-serif">
                        Data Warehousing
                      </div>
                      <div className="mt-2 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 py-1.5 text-center text-[9.5px] italic text-neutral-700 dark:text-neutral-300 font-serif">
                        Sources → ETL → DW
                      </div>
                      <div className="mt-2 border-l-2 border-neutral-800 dark:border-neutral-300 pl-2 text-[8.5px] italic text-neutral-600 dark:text-neutral-400">
                        Note: OLAP favors read-heavy queries.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Row */}
        <section className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/60">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
            <div>
              <RemoveFormatting className="h-4.5 w-4.5 text-neutral-700 dark:text-neutral-300" />
              <h2 className="mt-3 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Clean AI Filler
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Strip greetings, sign-offs, and outer Markdown fences after reviewing the diff.
              </p>
            </div>

            <div>
              <FileText className="h-4.5 w-4.5 text-neutral-700 dark:text-neutral-300" />
              <h2 className="mt-3 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                Minimal &amp; Aesthetic
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Switch between monochrome textbook typesetting and soft editorial notes.
              </p>
            </div>

            <div>
              <Moon className="h-4.5 w-4.5 text-neutral-700 dark:text-neutral-300" />
              <h2 className="mt-3 text-[14.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                White or Dark PDFs
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Exports white pages by default, or flip to Dark PDF for reading on a screen.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-neutral-200 dark:border-neutral-800 pt-10">
            <div>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                Free to use, no account needed.
              </h2>
              <p className="mt-0.5 text-[13.5px] text-neutral-500 dark:text-neutral-400">
                Supports LaTeX math, tables, code blocks, and searchable multi-page PDFs.
              </p>
            </div>
            <Link
              href="/editor"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-4.5 py-2 text-[13.5px] font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
            >
              <span>Open Editor</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
