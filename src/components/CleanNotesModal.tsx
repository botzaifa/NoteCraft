"use client";

import React, { useMemo, useState } from "react";
import { Check, RemoveFormatting, X, CheckCircle2 } from "lucide-react";
import { cleanChatGptNotes } from "@/lib/clean-notes";

interface CleanNotesModalProps {
  isOpen: boolean;
  markdown: string;
  onClose: () => void;
  onApply: (cleanedMarkdown: string) => void;
}

type ViewTab = "diff" | "cleaned";

interface DiffLine {
  type: "kept" | "removed" | "added";
  text: string;
}

/**
 * Simple LCS-based line diff so users can inspect exact removed/modified lines
 * before accepting Clean Notes changes.
 */
function computeLineDiff(before: string, after: string): DiffLine[] {
  const a = before.split("\n");
  const b = after.split("\n");

  // Guard for very large documents: fall back to prefix/suffix diff
  if (a.length * b.length > 180000) {
    let prefix = 0;
    while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) {
      prefix++;
    }
    let suffix = 0;
    while (
      suffix < a.length - prefix &&
      suffix < b.length - prefix &&
      a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
    ) {
      suffix++;
    }
    const out: DiffLine[] = [];
    for (let i = 0; i < prefix; i++) out.push({ type: "kept", text: a[i] });
    for (let i = prefix; i < a.length - suffix; i++)
      out.push({ type: "removed", text: a[i] });
    for (let i = prefix; i < b.length - suffix; i++)
      out.push({ type: "added", text: b[i] });
    for (let i = a.length - suffix; i < a.length; i++)
      out.push({ type: "kept", text: a[i] });
    return out;
  }

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: "kept", text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "removed", text: a[i] });
      i++;
    } else {
      result.push({ type: "added", text: b[j] });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: "removed", text: a[i++] });
  }
  while (j < n) {
    result.push({ type: "added", text: b[j++] });
  }

  return result;
}

export function CleanNotesModal({
  isOpen,
  markdown,
  onClose,
  onApply,
}: CleanNotesModalProps) {
  const [tab, setTab] = useState<ViewTab>("diff");

  const result = useMemo(() => cleanChatGptNotes(markdown), [markdown]);
  const diffLines = useMemo(
    () => (result.changed ? computeLineDiff(result.original, result.cleaned) : []),
    [result]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clean-notes-title"
    >
      <div className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FC] dark:bg-[#1E2540] text-[#475599] dark:text-[#A5B4FC]">
              <RemoveFormatting className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="clean-notes-title"
                className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100"
              >
                Clean Notes
              </h2>
              <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
                Review changes before applying. Your original notes remain recoverable.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!result.changed ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-[14px] font-semibold text-neutral-900 dark:text-neutral-100">
                Your notes already look clean
              </h3>
              <p className="mt-1 max-w-md text-[13px] text-neutral-500 dark:text-neutral-400">
                No conversational greetings, closing prompts, or outer Markdown wrappers were detected. Nothing was modified.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary of detected cleanup */}
              <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 p-3.5">
                <div className="text-[11.5px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Detected Cleanup ({result.changes.length})
                </div>
                <ul className="mt-2 space-y-1.5">
                  {result.changes.map((c) => (
                    <li key={c.id} className="flex items-start gap-2 text-[12.5px]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F5D95] dark:text-[#818CF8]" />
                      <div>
                        <span className="font-medium text-neutral-800 dark:text-neutral-200">{c.label}</span>
                        <span className="text-neutral-500 dark:text-neutral-400">: {c.detail}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* View Tabs */}
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => setTab("diff")}
                    className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                      tab === "diff"
                        ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs"
                        : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                    }`}
                  >
                    Changes Highlighted
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("cleaned")}
                    className={`rounded-md px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                      tab === "cleaned"
                        ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs"
                        : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                    }`}
                  >
                    Cleaned Result
                  </button>
                </div>
                <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  {result.removedLines > 0
                    ? `${result.removedLines} line${result.removedLines === 1 ? "" : "s"} trimmed`
                    : "Formatting normalized"}
                </span>
              </div>

              {/* Diff or Cleaned Code View */}
              {tab === "diff" ? (
                <div className="max-h-[340px] overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono text-[12px] leading-relaxed">
                  {diffLines.map((line, idx) => (
                    <div
                      key={idx}
                      className={`flex gap-3 px-3 py-0.5 whitespace-pre-wrap break-words ${
                        line.type === "removed"
                          ? "bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 line-through decoration-rose-400/70"
                          : line.type === "added"
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300"
                            : "text-neutral-700 dark:text-neutral-300"
                      }`}
                    >
                      <span className="w-3 shrink-0 select-none text-neutral-400 dark:text-neutral-500">
                        {line.type === "removed"
                          ? "−"
                          : line.type === "added"
                            ? "+"
                            : " "}
                      </span>
                      <span className="min-w-0 flex-1">{line.text || " "}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="max-h-[340px] overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900 p-3.5 font-mono text-[12px] leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap break-words">
                  {result.cleaned}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/70 px-5 py-3.5">
          {!result.changed ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-neutral-900 dark:bg-neutral-100 px-4 py-2 text-[13px] font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              Done
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-[13px] font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Keep Original
              </button>
              <button
                type="button"
                onClick={() => onApply(result.cleaned)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-4 py-2 text-[13px] font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Apply Clean Notes</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
