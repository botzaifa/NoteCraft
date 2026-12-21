import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Terms & Conditions — NoteCraft",
  description:
    "Terms and conditions for using the NoteCraft Markdown to PDF web application.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      <SiteHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <article className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-8 sm:p-10 shadow-2xs">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Legal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">
            Last updated: December 21, 2026
          </p>

          <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                1. Acceptance of Terms
              </h2>
              <p className="mt-2">
                By accessing or using NoteCraft, you agree to be bound by these Terms &amp; Conditions. If you do not agree with any part of these terms, please discontinue use of the application.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                2. Purpose of the Service
              </h2>
              <p className="mt-2">
                NoteCraft is a free-to-use Markdown-to-PDF formatting and publishing tool created by Huzaifa Khan (botzaifa) to convert study notes, technical documentation, and formatted text into downloadable PDF documents. No account registration is required.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                3. User Content &amp; Responsibility
              </h2>
              <p className="mt-2">
                You retain full ownership and responsibility for any Markdown text, equations, images, or other content you paste, edit, or export using NoteCraft. You agree not to use the service to process unlawful, infringing, or malicious content.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                4. Local Storage &amp; Availability
              </h2>
              <p className="mt-2">
                Your drafts and document customization settings are stored locally in your browser via <code className="rounded bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 text-[13px]">localStorage</code>. Clearing your browser data or switching devices may remove local drafts. You are responsible for downloading and backing up your exported PDFs or Markdown source.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                5. Acceptable Use
              </h2>
              <p className="mt-2">
                You agree not to abuse, overload, or attempt to disrupt the PDF rendering endpoint or underlying server infrastructure through automated scraping, denial-of-service requests, or unauthorized probing.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                6. Disclaimer of Warranties &amp; Limitation of Liability
              </h2>
              <p className="mt-2">
                NoteCraft is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, express or implied. We do not guarantee uninterrupted availability or error-free rendering of arbitrary Markdown or LaTeX syntax. To the maximum extent permitted by law, NoteCraft and its creator shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                7. Changes to These Terms
              </h2>
              <p className="mt-2">
                We may update these Terms &amp; Conditions periodically to reflect improvements or changes to the service. Continued use of NoteCraft after updates take effect constitutes acceptance of the revised terms.
              </p>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
