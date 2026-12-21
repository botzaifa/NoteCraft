"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  keymap,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  redo,
  redoDepth,
  undo,
  undoDepth,
} from "@codemirror/commands";
import { markdown as markdownLang } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import {
  ClipboardPaste,
  Eraser,
  FileText,
  Redo2,
  RemoveFormatting,
  Undo2,
  X,
} from "lucide-react";
import { cleanChatGptNotes } from "@/lib/clean-notes";
import { getWordAndCharCount } from "@/lib/markdown";
import { useSiteTheme } from "./ThemeProvider";

export interface MarkdownEditorHandle {
  replaceContentWithHistory: (nextText: string) => void;
  focus: () => void;
}

interface MarkdownEditorProps {
  title: string;
  onTitleChange: (title: string) => void;
  value: string;
  onChange: (value: string) => void;
  onOpenCleanNotes: () => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

const notecraftHighlightStyle = HighlightStyle.define([
  { tag: tags.heading1, color: "#111827", fontWeight: "700", fontSize: "1.12em" },
  { tag: tags.heading2, color: "#1F2937", fontWeight: "700", fontSize: "1.05em" },
  { tag: tags.heading3, color: "#374151", fontWeight: "600" },
  { tag: tags.heading4, color: "#4B5563", fontWeight: "600" },
  { tag: tags.strong, fontWeight: "700", color: "#111827" },
  { tag: tags.emphasis, fontStyle: "italic", color: "#374151" },
  { tag: tags.link, color: "#4F5D95", textDecoration: "underline" },
  { tag: tags.url, color: "#6B7280" },
  { tag: tags.monospace, color: "#374151", backgroundColor: "#F3F4F6", borderRadius: "3px" },
  { tag: tags.quote, color: "#4B5563", fontStyle: "italic" },
  { tag: tags.list, color: "#5361A8", fontWeight: "600" },
  { tag: tags.processingInstruction, color: "#6B7280" },
  { tag: tags.meta, color: "#6B7280" },
  { tag: tags.keyword, color: "#5260AD" },
  { tag: tags.string, color: "#2D7A5E" },
  { tag: tags.comment, color: "#9CA3AF", fontStyle: "italic" },
  { tag: tags.number, color: "#B46028" },
]);

const notecraftDarkHighlightStyle = HighlightStyle.define([
  { tag: tags.heading1, color: "#F4F4F5", fontWeight: "700", fontSize: "1.12em" },
  { tag: tags.heading2, color: "#E4E4E7", fontWeight: "700", fontSize: "1.05em" },
  { tag: tags.heading3, color: "#D4D4D8", fontWeight: "600" },
  { tag: tags.heading4, color: "#A1A1AA", fontWeight: "600" },
  { tag: tags.strong, fontWeight: "700", color: "#FFFFFF" },
  { tag: tags.emphasis, fontStyle: "italic", color: "#D4D4D8" },
  { tag: tags.link, color: "#93C5FD", textDecoration: "underline" },
  { tag: tags.url, color: "#9CA3AF" },
  { tag: tags.monospace, color: "#E4E4E7", backgroundColor: "#27272A", borderRadius: "3px" },
  { tag: tags.quote, color: "#A1A1AA", fontStyle: "italic" },
  { tag: tags.list, color: "#818CF8", fontWeight: "600" },
  { tag: tags.processingInstruction, color: "#71717A" },
  { tag: tags.meta, color: "#71717A" },
  { tag: tags.keyword, color: "#A5B4FC" },
  { tag: tags.string, color: "#6EE7B7" },
  { tag: tags.comment, color: "#71717A", fontStyle: "italic" },
  { tag: tags.number, color: "#FDBA74" },
]);

const notecraftDarkEditorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "#111216",
      color: "#E4E4E7",
      fontSize: "13.5px",
    },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": {
      overflow: "auto",
      fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
      lineHeight: "1.7",
    },
    ".cm-content": {
      padding: "20px 24px 48px",
      caretColor: "#F4F4F5",
    },
    ".cm-line": { padding: "0 2px" },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#F4F4F5",
      borderLeftWidth: "1.5px",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor: "#27304F",
      },
    ".cm-activeLine": { backgroundColor: "#181920" },
    ".cm-placeholder": { color: "#71717A", fontStyle: "normal" },
  },
  { dark: true }
);

const notecraftEditorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "#FFFFFF",
    color: "#1F2328",
    fontSize: "13.5px",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    lineHeight: "1.7",
  },
  ".cm-content": {
    padding: "20px 24px 48px",
    caretColor: "#111827",
  },
  ".cm-line": {
    padding: "0 2px",
  },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "#111827",
    borderLeftWidth: "1.5px",
  },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
    {
      backgroundColor: "#E5EBFB",
    },
  ".cm-activeLine": {
    backgroundColor: "#FAFAFB",
  },
  ".cm-placeholder": {
    color: "#9CA3AF",
    fontStyle: "normal",
  },
});

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  function MarkdownEditor(
    {
      title,
      onTitleChange,
      value,
      onChange,
      onOpenCleanNotes,
      onClearAll,
      onLoadSample,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const themeCompartmentRef = useRef(new Compartment());
    const highlightCompartmentRef = useRef(new Compartment());
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const { theme } = useSiteTheme();
    const isDarkSite = theme === "dark";

    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);
    const [showPasteHint, setShowPasteHint] = useState(true);
    const [cleanPromptReady, setCleanPromptReady] = useState(false);

    useEffect(() => {
      try {
        if (localStorage.getItem("notecraft:hide-paste-hint") === "1") {
          setShowPasteHint(false);
        }
      } catch {
        // ignore storage errors
      }
    }, []);

    useEffect(() => {
      if (!containerRef.current) return;

      const updateHistoryFlags = (state: EditorState) => {
        setCanUndo(undoDepth(state) > 0);
        setCanRedo(redoDepth(state) > 0);
      };

      const startState = EditorState.create({
        doc: value,
        extensions: [
          history(),
          keymap.of([
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          markdownLang({ codeLanguages: languages }),
          highlightCompartmentRef.current.of(
            syntaxHighlighting(
              isDarkSite ? notecraftDarkHighlightStyle : notecraftHighlightStyle
            )
          ),
          themeCompartmentRef.current.of(
            isDarkSite ? notecraftDarkEditorTheme : notecraftEditorTheme
          ),
          EditorView.lineWrapping,
          cmPlaceholder(""),
          EditorView.updateListener.of((update) => {
            updateHistoryFlags(update.state);
            if (update.docChanged) {
              const nextVal = update.state.doc.toString();
              onChangeRef.current(nextVal);

              const wasPaste = update.transactions.some((tr) =>
                tr.isUserEvent("input.paste")
              );
              if (wasPaste) {
                const check = cleanChatGptNotes(nextVal);
                setCleanPromptReady(check.changed);
              } else if (!nextVal.trim()) {
                setCleanPromptReady(false);
              }
            }
          }),
        ],
      });

      const view = new EditorView({
        state: startState,
        parent: containerRef.current,
      });

      viewRef.current = view;
      updateHistoryFlags(startState);

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Reconfigure CodeMirror theme dynamically when website dark mode changes
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({
        effects: [
          themeCompartmentRef.current.reconfigure(
            isDarkSite ? notecraftDarkEditorTheme : notecraftEditorTheme
          ),
          highlightCompartmentRef.current.reconfigure(
            syntaxHighlighting(
              isDarkSite ? notecraftDarkHighlightStyle : notecraftHighlightStyle
            )
          ),
        ],
      });
    }, [isDarkSite]);

    // Sync external value changes (e.g., initial localStorage hydration)
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const current = view.state.doc.toString();
      if (current !== value) {
        view.dispatch({
          changes: { from: 0, to: current.length, insert: value },
        });
      }
    }, [value]);

    useImperativeHandle(ref, () => ({
      replaceContentWithHistory: (nextText: string) => {
        const view = viewRef.current;
        if (!view) {
          onChangeRef.current(nextText);
          return;
        }
        const current = view.state.doc.toString();
        if (current === nextText) return;
        view.dispatch({
          changes: { from: 0, to: current.length, insert: nextText },
        });
        view.focus();
      },
      focus: () => {
        viewRef.current?.focus();
      },
    }));

    const handleUndo = () => {
      const view = viewRef.current;
      if (!view) return;
      undo(view);
      view.focus();
    };

    const handleRedo = () => {
      const view = viewRef.current;
      if (!view) return;
      redo(view);
      view.focus();
    };

    const dismissHint = () => {
      setShowPasteHint(false);
      try {
        localStorage.setItem("notecraft:hide-paste-hint", "1");
      } catch {
        // ignore
      }
    };

    const handlePasteFromClipboard = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const view = viewRef.current;
          if (view) {
            const current = view.state.doc.toString();
            view.dispatch({
              changes: { from: 0, to: current.length, insert: text },
            });
            view.focus();
          } else {
            onChangeRef.current(text);
          }
          const check = cleanChatGptNotes(text);
          setCleanPromptReady(check.changed);
          return;
        }
      } catch {
        // Fallback: focus editor so user can press Ctrl+V / Cmd+V
      }
      viewRef.current?.focus();
    };

    const stats = getWordAndCharCount(value);

    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#111216]">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/70 px-3.5 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-600 dark:text-neutral-400 transition-colors hover:bg-neutral-200/60 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-600 dark:text-neutral-400 transition-colors hover:bg-neutral-200/60 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <Redo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>

            <div className="mx-1.5 h-4 w-px bg-neutral-200 dark:bg-neutral-800" />

            <button
              type="button"
              onClick={() => {
                setCleanPromptReady(false);
                onOpenCleanNotes();
              }}
              disabled={!value.trim()}
              title="Clean pasted AI greetings, sign-offs, and outer fences"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                cleanPromptReady
                  ? "border-[#D4DCF3] bg-[#F3F6FD] text-[#3D4B8C] dark:border-[#394575] dark:bg-[#1C233D] dark:text-[#A5B4FC] font-semibold hover:bg-[#E8EEFB] dark:hover:bg-[#242D4D]"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              }`}
            >
              <RemoveFormatting className="h-3.5 w-3.5" />
              <span>Clean Notes</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {!value.trim() && (
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-600 dark:text-neutral-300 transition-colors hover:bg-neutral-200/60 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Load Sample</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearAll}
              disabled={!value}
              title="Clear all content"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-500 dark:text-neutral-400 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Paste-triggered Clean Notes Prompt */}
        {cleanPromptReady ? (
          <div className="flex items-center justify-between gap-2 border-b border-[#DCE3F5] dark:border-[#2C3554] bg-[#F4F7FD] dark:bg-[#171D30] px-4 py-1.5 text-[12px] text-[#344075] dark:text-[#C7D2FE]">
            <p className="leading-snug">
              AI intro/outro or formatting wrapper detected.{" "}
              <button
                type="button"
                onClick={() => {
                  setCleanPromptReady(false);
                  onOpenCleanNotes();
                }}
                className="font-semibold underline underline-offset-2 hover:text-[#1F2957] dark:hover:text-white cursor-pointer"
              >
                Clean Notes
              </button>{" "}
              to strip filler?
            </p>
            <button
              type="button"
              onClick={() => setCleanPromptReady(false)}
              aria-label="Dismiss clean notes prompt"
              className="rounded p-0.5 text-[#6673A8] dark:text-[#94A3D8] hover:bg-[#E5ECFA] dark:hover:bg-[#232B47] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : showPasteHint ? (
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200/70 dark:border-neutral-800/80 bg-[#FAFBFD] dark:bg-neutral-900/40 px-4 py-1.5 text-[12px] text-neutral-600 dark:text-neutral-400">
            <p className="leading-snug">
              <span className="font-medium text-neutral-800 dark:text-neutral-200">Tip:</span> Paste Markdown, ChatGPT, or other AI responses directly below.
            </p>
            <button
              type="button"
              onClick={dismissHint}
              aria-label="Dismiss tip"
              className="rounded p-0.5 text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {/* Notion-style Document Title Field */}
        <div className="border-b border-neutral-100 dark:border-neutral-800/90 bg-white dark:bg-[#111216] px-6 pt-4 pb-3">
          <label
            htmlFor="editor-doc-title"
            className="block text-[10.5px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-1"
          >
            Document Title
          </label>
          <input
            id="editor-doc-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Add a document title (optional)..."
            className="w-full bg-transparent text-[18px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-300 dark:placeholder:text-neutral-600 focus:outline-none"
          />
        </div>

        {/* CodeMirror Editor Surface + Empty State */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <div
            ref={containerRef}
            className="h-full overflow-hidden"
            aria-label="Markdown Editor"
          />

          {!value && (
            <div
              onClick={() => viewRef.current?.focus()}
              className="absolute inset-0 flex cursor-text flex-col items-center justify-center px-6 text-center"
            >
              <div className="max-w-sm rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/50 px-6 py-7">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 shadow-2xs">
                  <ClipboardPaste className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-[14px] font-semibold text-neutral-800 dark:text-neutral-100">
                  Paste your study notes here
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                  Copy any response from ChatGPT or other AI tools, or write Markdown directly. Supports tables, code blocks, and LaTeX math.
                </p>
                <div
                  className="mt-4 flex flex-wrap items-center justify-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-3 py-1.5 text-[12px] font-medium text-white dark:text-neutral-900 shadow-xs hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    <span>Paste from Clipboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLoadSample}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-1.5 text-[12px] font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
                    <span>Try Sample</span>
                  </button>
                </div>
                <p className="mt-3 text-[11px] text-neutral-400 dark:text-neutral-500">
                  Or click anywhere here and press <kbd className="rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-1 py-0.5 font-mono text-[10px]">Ctrl+V</kbd> / <kbd className="rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-1 py-0.5 font-mono text-[10px]">⌘V</kbd>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Word & Character Count Footer */}
        <div className="flex items-center justify-between border-t border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/60 px-4 py-1.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              <strong className="font-medium text-neutral-700 dark:text-neutral-200">{stats.words.toLocaleString()}</strong> words
            </span>
            <span className="text-neutral-300 dark:text-neutral-700">•</span>
            <span>
              <strong className="font-medium text-neutral-700 dark:text-neutral-200">{stats.characters.toLocaleString()}</strong> chars
            </span>
            <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">•</span>
            <span className="hidden sm:inline">
              ~{stats.readingMinutes} min read
            </span>
          </div>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            Markdown + LaTeX
          </span>
        </div>
      </div>
    );
  }
);
