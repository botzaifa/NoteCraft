import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions — NoteCraft",
  description: "Terms and conditions for using the NoteCraft Markdown to PDF web application.",
};

export default function TermsPage() {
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
          <span className="text-[12px] text-neutral-500">Terms &amp; Conditions</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        <article className="rounded-2xl border border-neutral-200/90 bg-white p-8 sm:p-10 shadow-2xs">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
            Legal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-neutral-900">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500">
            Last updated: December 21, 2026
          </p>

          <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-neutral-700">
            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                1. Acceptance of Terms
              </h2>
              <p className="mt-2">
                By accessing or using NoteCraft, you agree to be bound by these Terms &amp; Conditions. If you do not agree with any part of these terms, please discontinue use of the application.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                2. Purpose of the Service
              </h2>
              <p className="mt-2">
                NoteCraft is a personal Markdown-to-PDF formatting and publishing tool designed to convert study notes, technical documentation, and formatted text into downloadable PDF documents. No account registration is required.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                3. User Content &amp; Responsibility
              </h2>
              <p className="mt-2">
                You retain full ownership and responsibility for any Markdown text, equations, images, or other content you paste, edit, or export using NoteCraft. You agree not to use the service to process unlawful, infringing, or malicious content.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                4. Local Storage &amp; Availability
              </h2>
              <p className="mt-2">
                Your drafts and document customization settings are stored locally in your browser via <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px]">localStorage</code>. Clearing your browser data or switching devices may remove local drafts. You are responsible for downloading and backing up your exported PDFs or Markdown source.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                5. Acceptable Use
              </h2>
              <p className="mt-2">
                You agree not to abuse, overload, or attempt to disrupt the PDF rendering endpoint or underlying server infrastructure through automated scraping, denial-of-service requests, or unauthorized probing.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                6. Disclaimer of Warranties &amp; Limitation of Liability
              </h2>
              <p className="mt-2">
                NoteCraft is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, express or implied. We do not guarantee uninterrupted availability or error-free rendering of arbitrary Markdown or LaTeX syntax. To the maximum extent permitted by law, NoteCraft shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900">
                7. Changes to These Terms
              </h2>
              <p className="mt-2">
                We may update these Terms &amp; Conditions periodically to reflect improvements or changes to the service. Continued use of NoteCraft after updates take effect constitutes acceptance of the revised terms.
              </p>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
