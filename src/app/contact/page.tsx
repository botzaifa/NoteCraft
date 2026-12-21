import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import {
  ContactForm,
  ContactFormWithQuery,
} from "@/components/contact/ContactForm";
import { CONTACT_RECIPIENT_EMAIL } from "@/lib/contact/schema";

export const metadata: Metadata = {
  title: "Contact — NoteCraft",
  description:
    "Contact Huzaifa Khan (botzaifa), report a NoteCraft bug, or suggest new PDF styles and Markdown features.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-neutral-500 dark:text-neutral-400"
        >
          <Link
            href="/"
            className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          >
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-neutral-900 dark:text-neutral-100">
            Contact
          </span>
        </nav>

        <header className="mt-4 pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Support &amp; Suggestions
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-4xl">
            Contact &amp; Feedback
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
            Run into a LaTeX or PDF layout issue, or have a suggestion for NoteCraft? Leave a note here or reach out directly.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <Suspense fallback={<ContactForm />}>
              <ContactFormWithQuery />
            </Suspense>
          </div>

          <aside className="space-y-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 lg:col-span-4 shadow-2xs">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Direct Contact
            </h2>
            <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              NoteCraft is created and maintained by{" "}
              <strong className="font-medium text-neutral-900 dark:text-neutral-100">
                Huzaifa Khan
              </strong>{" "}
              (botzaifa). You can reach out directly via portfolio, social links, or email.
            </p>

            <dl className="space-y-3 border-t border-neutral-200 dark:border-neutral-800 pt-4 text-xs">
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">
                  Developer Website
                </dt>
                <dd className="mt-0.5 font-medium">
                  <a
                    href="https://botzaifa.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-900 dark:text-neutral-100 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 hover:decoration-neutral-900 dark:hover:decoration-neutral-100"
                  >
                    botzaifa.com ↗
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">Email</dt>
                <dd className="mt-0.5 font-medium">
                  <a
                    href={`mailto:${CONTACT_RECIPIENT_EMAIL}`}
                    className="text-neutral-900 dark:text-neutral-100 hover:underline break-all"
                  >
                    {CONTACT_RECIPIENT_EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-neutral-500 dark:text-neutral-400">
                  Socials
                </dt>
                <dd className="mt-1 flex flex-wrap gap-3 font-medium">
                  <a
                    href="https://github.com/botzaifa"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://www.linkedin.com/in/botzaifa/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href="https://x.com/botzaifa"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                  >
                    X ↗
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
