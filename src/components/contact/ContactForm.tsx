"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  CONTACT_RECIPIENT_EMAIL,
  CONTACT_TOPICS,
  resolveContactTopic,
  validateContactPayload,
  type ContactTopic,
} from "@/lib/contact/schema";

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FormState {
  name: string;
  email: string;
  topic: ContactTopic | "";
  message: string;
  company: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  email: "",
  topic: "",
  message: "",
  company: "",
};

interface ContactFormProps {
  initialTopic?: ContactTopic;
}

export function ContactForm({ initialTopic }: ContactFormProps) {
  const [form, setForm] = useState<FormState>({
    ...EMPTY_FORM,
    topic: initialTopic ?? "",
  });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setServerError(null);

    const parsed = validateContactPayload(form);
    if (!parsed.ok) {
      setFieldError(parsed.error);
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setServerError(
          body.error ?? "Something went wrong while sending your message."
        );
        setStatus("error");
        return;
      }

      setForm(EMPTY_FORM);
      setStatus("success");
    } catch {
      setServerError("Network error while sending your message.");
      setStatus("error");
    }
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, topic: initialTopic ?? "" });
    setStatus("idle");
    setFieldError(null);
    setServerError(null);
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 sm:p-8 shadow-2xs">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <h2 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Send a Message
        </h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Spotted a rendering bug, LaTeX edge case, or have an idea for NoteCraft? Let me know below.
        </p>
      </div>

      {status === "success" ? (
        <div className="py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="mt-4 text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Message received
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Thank you for reaching out. Your message has been sent to{" "}
            <span className="font-medium text-neutral-900 dark:text-neutral-100">
              Huzaifa Khan (botzaifa)
            </span>
            .
          </p>
          <button
            type="button"
            onClick={resetForm}
            className="mt-6 inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-800 dark:text-neutral-200 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
              >
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                disabled={status === "submitting"}
                value={form.name}
                onChange={(e) =>
                  setForm((curr) => ({ ...curr, name: e.target.value }))
                }
                placeholder="Your name"
                className="mt-1.5 w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-400 dark:focus:border-neutral-600 focus:bg-white dark:focus:bg-neutral-950 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
              >
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                disabled={status === "submitting"}
                value={form.email}
                onChange={(e) =>
                  setForm((curr) => ({ ...curr, email: e.target.value }))
                }
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-400 dark:focus:border-neutral-600 focus:bg-white dark:focus:bg-neutral-950 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Topic
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CONTACT_TOPICS.map((option) => {
                const selected = form.topic === option;
                const isLast = option === "Other";
                return (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                      isLast ? "sm:col-span-2" : ""
                    } ${
                      selected
                        ? "border-neutral-900 dark:border-neutral-200 bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-900 dark:text-neutral-100"
                        : "border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300 dark:hover:border-neutral-700 hover:text-neutral-900 dark:hover:text-neutral-200"
                    } ${
                      status === "submitting"
                        ? "pointer-events-none opacity-60"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="topic"
                      value={option}
                      checked={selected}
                      disabled={status === "submitting"}
                      onChange={() =>
                        setForm((curr) => ({ ...curr, topic: option }))
                      }
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected
                          ? "border-neutral-900 dark:border-neutral-100"
                          : "border-neutral-300 dark:border-neutral-600"
                      }`}
                    >
                      {selected ? (
                        <span className="h-2 w-2 rounded-full bg-neutral-900 dark:bg-neutral-100" />
                      ) : null}
                    </span>
                    <span className="font-medium">{option}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              disabled={status === "submitting"}
              value={form.message}
              onChange={(e) =>
                setForm((curr) => ({ ...curr, message: e.target.value }))
              }
              placeholder="Tell me what you're working on, any Markdown/PDF issue you found, or what feature would help your workflow..."
              className="mt-1.5 min-h-[130px] w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900 px-3.5 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-400 dark:focus:border-neutral-600 focus:bg-white dark:focus:bg-neutral-950 focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Honeypot field */}
          <div
            className="absolute left-[-9999px] h-px w-px overflow-hidden"
            aria-hidden="true"
          >
            <label htmlFor="contact-company">Company</label>
            <input
              id="contact-company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.company}
              onChange={(e) =>
                setForm((curr) => ({ ...curr, company: e.target.value }))
              }
            />
          </div>

          {fieldError && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/60 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
            >
              {fieldError}
            </p>
          )}

          {status === "error" && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/60 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
            >
              {serverError ?? "Something went wrong."}{" "}
              <a
                href={`mailto:${CONTACT_RECIPIENT_EMAIL}`}
                className="font-medium underline"
              >
                Email directly
              </a>
              .
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 dark:border-neutral-800 pt-5">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Sent directly to Huzaifa Khan (botzaifa) · Usually reviewed within 1–2 days
            </p>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-5 py-2.5 text-sm font-medium text-white dark:text-neutral-900 transition-colors hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <span>
                {status === "submitting" ? "Sending..." : "Send Message"}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function ContactFormWithQuery() {
  const searchParams = useSearchParams();
  const initialTopic = resolveContactTopic(searchParams.get("topic"));
  return (
    <ContactForm key={initialTopic ?? "default"} initialTopic={initialTopic} />
  );
}
