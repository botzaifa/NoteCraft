import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — NoteCraft",
  description: "How NoteCraft handles your notes, local browser storage, and PDF exports.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900">
      <header className="border-b border-neutral-200/90 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
          <div className="flex items-center gap-2">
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
            <span className="text-[14.5px] font-semibold tracking-tight">NoteCraft</span>
          </div>
          <span className="text-[12px] text-neutral-500">Privacy Policy</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        <article className="rounded-2xl border border-neutral-200/90 bg-white p-8 sm:p-10 shadow-2xs">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
            Privacy
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-neutral-900">
            Privacy Policy
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500">
            Last updated: December 21, 2026
          </p>

          <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-neutral-700">
            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                1. Overview
              </h2>
              <p className="mt-2">
                NoteCraft is designed to work without user accounts, sign-ups, or advertising trackers. Your study notes belong to you.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                2. Data Stored in Your Browser
              </h2>
              <p className="mt-2">
                While you edit notes or adjust layout preferences (such as paper size, font settings, and selected style), NoteCraft saves your document state directly inside your browser&rsquo;s <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px]">localStorage</code>. This data stays on your device and is not synced to any database.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                3. PDF Generation Processing
              </h2>
              <p className="mt-2">
                When you click <strong>Download PDF</strong>, your document title, Markdown content, and formatting settings are sent to NoteCraft&rsquo;s PDF rendering endpoint solely to render your PDF file in memory and stream it back to your browser. NoteCraft does not permanently store, archive, index, or sell the contents of your exported documents.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                4. External Images &amp; Links
              </h2>
              <p className="mt-2">
                If your Markdown includes external image URLs, both your browser preview and the PDF renderer may fetch those image URLs during rendering. Avoid embedding private or sensitive image URLs unless you intend for them to be loaded during PDF generation.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                5. Cookies &amp; Analytics
              </h2>
              <p className="mt-2">
                NoteCraft does not use third-party advertising cookies or cross-site tracking scripts. Standard server logs (such as request timestamps and status codes) may be recorded temporarily by the hosting environment for reliability and security monitoring.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                6. Managing Your Data
              </h2>
              <p className="mt-2">
                You can remove your locally saved notes and settings at any time by clicking <strong>Clear</strong> in the editor or clearing site storage in your browser settings.
              </p>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
