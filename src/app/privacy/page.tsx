import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy — NoteCraft",
  description:
    "How NoteCraft handles your notes, local browser storage, and PDF exports.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      <SiteHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <article className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-8 sm:p-10 shadow-2xs">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Privacy
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            Privacy Policy
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500 dark:text-neutral-400">
            Last updated: December 21, 2026
          </p>

          <div className="mt-8 space-y-6 text-[14.5px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                1. Overview
              </h2>
              <p className="mt-2">
                NoteCraft is created by Huzaifa Khan (botzaifa) and is designed to work without user accounts, sign-ups, or advertising trackers. Your study notes belong to you.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                2. Data Stored in Your Browser
              </h2>
              <p className="mt-2">
                While you edit notes or adjust layout preferences (such as paper size, font settings, theme, and selected style), NoteCraft saves your state directly inside your browser&rsquo;s <code className="rounded bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 text-[13px]">localStorage</code>. This data stays on your device and is not synced to any database.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                3. PDF Generation &amp; Contact Messages
              </h2>
              <p className="mt-2">
                When you click <strong>Download PDF</strong>, your document title, Markdown content, and formatting settings are sent to NoteCraft&rsquo;s PDF rendering endpoint solely to render your PDF file in memory and stream it back to your browser. If you submit the Contact form, your name, email, topic, and message are sent solely to deliver your inquiry to the developer.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                4. External Images &amp; Links
              </h2>
              <p className="mt-2">
                If your Markdown includes external image URLs, both your browser preview and the PDF renderer may fetch those image URLs during rendering. Avoid embedding private or sensitive image URLs unless you intend for them to be loaded during PDF generation.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                5. Cookies &amp; Analytics
              </h2>
              <p className="mt-2">
                NoteCraft does not use third-party advertising cookies or cross-site tracking scripts. Standard server logs (such as request timestamps and status codes) may be recorded temporarily by the hosting environment for reliability and security monitoring.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100">
                6. Managing Your Data
              </h2>
              <p className="mt-2">
                You can remove your locally saved notes and settings at any time by clicking <strong>Clear</strong> in the editor or clearing site storage in your browser settings.
              </p>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
