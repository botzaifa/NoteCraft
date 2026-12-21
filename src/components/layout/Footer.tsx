import Link from "next/link";

const DEVELOPER_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/botzaifa",
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/botzaifa/",
    external: true,
  },
  {
    label: "X",
    href: "https://x.com/botzaifa",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:workwithhuzi@gmail.com",
    external: false,
  },
] as const;

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Identity */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900">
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
              <span className="text-[14.5px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                NoteCraft
              </span>
            </Link>

            <p className="mt-3 max-w-sm text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
              A minimal Markdown-to-PDF studio for turning ChatGPT or other AI
              study notes and LaTeX equations into clean, print-ready PDFs.
            </p>
            <p className="mt-2.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
              Free to use · Browser-local drafts · No login or account required
            </p>
          </div>

          {/* Workspace */}
          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Workspace
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>
                <Link
                  href="/editor"
                  className="font-medium text-neutral-900 dark:text-neutral-100 hover:underline"
                >
                  Open PDF Editor
                </Link>
              </li>
              <li>
                <Link
                  href="/how-to"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  How-To Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Contact &amp; Feedback
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Resources
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>
                <Link
                  href="/"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                >
                  Sitemap
                </a>
              </li>
            </ul>
          </div>

          {/* Creator Attribution */}
          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Creator
            </p>
            <p className="mt-3 text-xs font-medium text-neutral-900 dark:text-neutral-100">
              <a
                href="https://botzaifa.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700"
              >
                Huzaifa Khan{" "}
                <span className="font-normal text-neutral-500 dark:text-neutral-400">
                  (botzaifa)
                </span>
              </a>
            </p>
            <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              <Link
                href="/contact?topic=bug"
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700"
              >
                Found a bug? Reach out
              </Link>
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              {DEVELOPER_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[10px]">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Attribution Bar */}
        <div className="mt-8 flex flex-col gap-2.5 border-t border-neutral-200/80 dark:border-neutral-800 pt-6 text-xs text-neutral-500 dark:text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            <span>© {currentYear} NoteCraft</span>
            <span aria-hidden="true">·</span>
            <Link
              href="/privacy"
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              Terms
            </Link>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 shrink-0">
            Created by{" "}
            <a
              href="https://botzaifa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-neutral-900 dark:text-neutral-100 hover:underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700"
            >
              botzaifa
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
