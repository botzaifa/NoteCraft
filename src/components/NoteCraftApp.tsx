"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Download,
  Eye,
  FilePlus2,
  Loader2,
  Moon,
  PencilLine,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import {
  DEFAULT_SETTINGS,
  DocumentSettings,
  NoteDocumentState,
  PdfStyleId,
} from "@/types/document";
import { SAMPLE_MARKDOWN, SAMPLE_TITLE } from "@/lib/sample-notes";
import {
  MarkdownEditor,
  MarkdownEditorHandle,
} from "@/components/MarkdownEditor";
import { DocumentPreview } from "@/components/DocumentPreview";
import { CleanNotesModal } from "@/components/CleanNotesModal";
import { SettingsDrawer } from "@/components/SettingsDrawer";

const STORAGE_KEY = "notecraft:document:v1";

type MobileTab = "editor" | "preview";

interface RecoveryToast {
  message: string;
  previousMarkdown: string;
}

export function NoteCraftApp() {
  const editorRef = useRef<MarkdownEditorHandle>(null);

  const [title, setTitle] = useState<string>("");
  const [markdown, setMarkdown] = useState<string>("");
  const [settings, setSettings] = useState<DocumentSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("editor");

  const [isCleanModalOpen, setIsCleanModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [toast, setToast] = useState<RecoveryToast | null>(null);

  // Hydrate saved state from localStorage on client mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<NoteDocumentState>;
        if (typeof parsed.title === "string") setTitle(parsed.title);
        if (typeof parsed.markdown === "string") setMarkdown(parsed.markdown);
        if (parsed.settings && typeof parsed.settings === "object") {
          setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
        }
      }
    } catch {
      // ignore corrupted localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save changes to localStorage silently
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        const payload: NoteDocumentState = {
          title,
          markdown,
          settings,
          updatedAt: Date.now(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // ignore quota errors
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [title, markdown, settings, hydrated]);

  // Auto-dismiss recovery toast after 9 seconds
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 9000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateSettings = useCallback((patch: Partial<DocumentSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectStyle = useCallback(
    (style: PdfStyleId) => {
      updateSettings({ style });
    },
    [updateSettings]
  );

  const handleApplyCleanNotes = useCallback(
    (cleaned: string) => {
      const previous = markdown;
      editorRef.current?.replaceContentWithHistory(cleaned);
      setMarkdown(cleaned);
      setIsCleanModalOpen(false);
      setToast({
        message: "Applied Clean Notes.",
        previousMarkdown: previous,
      });
    },
    [markdown]
  );

  const handleClearAll = useCallback(() => {
    if (!markdown) return;
    const previous = markdown;
    editorRef.current?.replaceContentWithHistory("");
    setMarkdown("");
    setToast({
      message: "Cleared editor content.",
      previousMarkdown: previous,
    });
  }, [markdown]);

  const handleRestorePrevious = useCallback(() => {
    if (!toast) return;
    const prev = toast.previousMarkdown;
    editorRef.current?.replaceContentWithHistory(prev);
    setMarkdown(prev);
    setToast(null);
  }, [toast]);

  const handleLoadSample = useCallback(() => {
    editorRef.current?.replaceContentWithHistory(SAMPLE_MARKDOWN);
    setMarkdown(SAMPLE_MARKDOWN);
    if (!title.trim() || title === "Untitled Notes") {
      setTitle(SAMPLE_TITLE);
    }
  }, [title]);

  const handleDownloadPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const res = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          markdown,
          settings,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `PDF export failed (${res.status})`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const safeName =
        title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "notecraft-notes";

      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : "Could not export PDF."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#FAFAFA] dark:bg-[#0B0B0E] text-neutral-900 dark:text-neutral-100">
      {/* Top Navigation */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 sm:px-5">
        {/* Left: Logo + Editable Document Title */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 overflow-hidden">
          {/* NoteCraft Logo -> Home */}
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs">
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
            <span className="hidden sm:inline text-[14.5px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              NoteCraft
            </span>
          </Link>

          <span className="hidden sm:inline shrink-0 text-neutral-300 dark:text-neutral-700">/</span>

          {/* Editable Document Name */}
          <div className="hidden sm:block min-w-0 flex-1 max-w-[260px] md:max-w-[320px]">
            {isEditingTitle ? (
              <input
                type="text"
                value={title}
                autoFocus
                placeholder="Untitled Document"
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === "Escape") {
                    setIsEditingTitle(false);
                  }
                }}
                aria-label="Document title"
                className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2 py-1 text-[13.5px] font-medium text-neutral-900 dark:text-neutral-100 focus:border-neutral-500 focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingTitle(true)}
                title="Click to edit document title"
                className="group flex w-full items-center gap-1.5 rounded-md border border-transparent bg-neutral-50/70 dark:bg-neutral-900/70 px-2 py-1 text-left text-[13.5px] font-medium text-neutral-800 dark:text-neutral-200 hover:border-neutral-200 dark:hover:border-neutral-700 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/80 transition-colors cursor-pointer"
              >
                <span className={`truncate ${!title.trim() ? "text-neutral-400 dark:text-neutral-500" : ""}`}>
                  {title.trim() || "Untitled Document"}
                </span>
                <PencilLine className="h-3 w-3 shrink-0 text-neutral-400 opacity-70 group-hover:opacity-100 transition-opacity" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Style Toggle + PDF Color Toggle + Section Break Toggle + Mobile Switcher + Settings + Download PDF */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Compact Style Segmented Toggle (Desktop) */}
          <div
            className="hidden lg:inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 p-0.5"
            role="group"
            aria-label="PDF Design Style"
          >
            {(["minimal", "aesthetic"] as PdfStyleId[]).map((styleId) => {
              const active = settings.style === styleId;
              return (
                <button
                  key={styleId}
                  type="button"
                  onClick={() => handleSelectStyle(styleId)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium capitalize transition-all cursor-pointer ${
                    active
                      ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                      : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                  }`}
                >
                  {styleId}
                </button>
              );
            })}
          </div>

          {/* PDF Page Color Toggle: White / Dark (Desktop) */}
          <div
            className="hidden lg:inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 p-0.5"
            role="group"
            aria-label="PDF Page Theme"
          >
            <button
              type="button"
              onClick={() => updateSettings({ darkPdf: false })}
              aria-pressed={!settings.darkPdf}
              title="White PDF pages (default)"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                !settings.darkPdf
                  ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
              }`}
            >
              <Sun className="h-3 w-3" />
              <span>White</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ darkPdf: true })}
              aria-pressed={settings.darkPdf}
              title="Dark PDF pages"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                settings.darkPdf
                  ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                  : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
              }`}
            >
              <Moon className="h-3 w-3" />
              <span>Dark</span>
            </button>
          </div>

          {/* New Section on New Page Toggle (Desktop) */}
          <button
            type="button"
            onClick={() =>
              updateSettings({ sectionPageBreak: !settings.sectionPageBreak })
            }
            aria-pressed={settings.sectionPageBreak}
            title="Start each new section on a new page"
            className={`hidden xl:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-all cursor-pointer ${
              settings.sectionPageBreak
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 shadow-xs"
                : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100"
            }`}
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>New section in new page</span>
          </button>

          {/* Responsive Editor/Preview Switcher */}
          <div className="flex lg:hidden items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 p-0.5">
            <button
              type="button"
              onClick={() => setMobileTab("editor")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                mobileTab === "editor"
                  ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400"
              }`}
            >
              <PencilLine className="h-3 w-3" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                mobileTab === "preview"
                  ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs"
                  : "text-neutral-600 dark:text-neutral-400"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-2.5 sm:px-3 py-1.5 text-[13px] font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting || !markdown.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-3 sm:px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-medium text-white dark:text-neutral-900 shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="hidden sm:inline">Generating...</span>
                <span className="sm:hidden">PDF...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Pane: Markdown Editor */}
        <section
          className={`h-full w-full lg:w-[46%] xl:w-[45%] border-r border-neutral-200/90 dark:border-neutral-800 flex-col ${
            mobileTab === "editor" ? "flex" : "hidden lg:flex"
          }`}
          aria-label="Markdown Editor Workspace"
        >
          <MarkdownEditor
            ref={editorRef}
            title={title}
            onTitleChange={setTitle}
            value={markdown}
            onChange={setMarkdown}
            onOpenCleanNotes={() => setIsCleanModalOpen(true)}
            onClearAll={handleClearAll}
            onLoadSample={handleLoadSample}
          />
        </section>

        {/* Right Pane: Compact Mobile Controls + Full-Height Document Preview */}
        <section
          className={`h-full w-full lg:w-[54%] xl:w-[55%] flex-col min-w-0 ${
            mobileTab === "preview" ? "flex" : "hidden lg:flex"
          }`}
          aria-label="Document Style and Preview"
        >
          {/* Compact Top Controls for Mobile / Tablet (< xl) */}
          <div className="flex xl:hidden flex-wrap items-center justify-between gap-2 border-b border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3.5 py-2">
            <div className="flex items-center gap-2">
              <div
                className="inline-flex lg:hidden items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 p-0.5"
                role="group"
                aria-label="PDF Design Style"
              >
                {(["minimal", "aesthetic"] as PdfStyleId[]).map((styleId) => {
                  const active = settings.style === styleId;
                  return (
                    <button
                      key={styleId}
                      type="button"
                      onClick={() => handleSelectStyle(styleId)}
                      aria-pressed={active}
                      className={`rounded-md px-2.5 py-1 text-[12px] font-medium capitalize transition-all cursor-pointer ${
                        active
                          ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                          : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
                      }`}
                    >
                      {styleId}
                    </button>
                  );
                })}
              </div>

              <div
                className="inline-flex lg:hidden items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900 p-0.5"
                role="group"
                aria-label="PDF Page Theme"
              >
                <button
                  type="button"
                  onClick={() => updateSettings({ darkPdf: false })}
                  aria-pressed={!settings.darkPdf}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                    !settings.darkPdf
                      ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  <Sun className="h-3 w-3" />
                  <span>White</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ darkPdf: true })}
                  aria-pressed={settings.darkPdf}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                    settings.darkPdf
                      ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  <Moon className="h-3 w-3" />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                updateSettings({ sectionPageBreak: !settings.sectionPageBreak })
              }
              aria-pressed={settings.sectionPageBreak}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                settings.sectionPageBreak
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
                  : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              }`}
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>New section in new page</span>
            </button>
          </div>

          {/* Live Paginated Paper Preview */}
          <div className="flex-1 min-h-0">
            <DocumentPreview
              title={title}
              markdown={markdown}
              settings={settings}
            />
          </div>
        </section>
      </main>

      {/* Modals & Drawers */}
      <CleanNotesModal
        isOpen={isCleanModalOpen}
        markdown={markdown}
        onClose={() => setIsCleanModalOpen(false)}
        onApply={handleApplyCleanNotes}
      />

      <SettingsDrawer
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdate={updateSettings}
        onReset={() => setSettings(DEFAULT_SETTINGS)}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Recoverable Action Toast */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-40 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-900 px-3.5 py-2.5 text-[12.5px] text-white shadow-lg">
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={handleRestorePrevious}
            className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[12px] font-semibold text-white hover:bg-white/25 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {/* PDF Export Error Toast */}
      {exportError && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12.5px] text-rose-800 shadow-lg">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
