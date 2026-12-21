"use client";

import React from "react";
import { RotateCcw, X } from "lucide-react";
import {
  DEFAULT_SETTINGS,
  DocumentSettings,
  FontFamilyOption,
  FontSizeOption,
  LineSpacingOption,
  MarginOption,
  Orientation,
  PaperSize,
} from "@/types/document";

interface SettingsDrawerProps {
  isOpen: boolean;
  settings: DocumentSettings;
  onUpdate: (patch: Partial<DocumentSettings>) => void;
  onReset: () => void;
  onClose: () => void;
}

function SegmentedGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; sub?: string }[];
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
        {label}
      </label>
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-neutral-100/90 dark:bg-neutral-800/80 p-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-lg px-2 py-1.5 text-center transition-all cursor-pointer ${
                active
                  ? "bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 font-medium"
              }`}
            >
              <div className="text-[12px]">{opt.label}</div>
              {opt.sub && (
                <div className="text-[10px] text-neutral-400 dark:text-neutral-500 font-normal">
                  {opt.sub}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
      <div>
        <div className="text-[13px] font-medium text-neutral-800 dark:text-neutral-200">
          {label}
        </div>
        <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400">
          {description}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
          checked ? "bg-neutral-900 dark:bg-neutral-100" : "bg-neutral-300 dark:bg-neutral-700"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-neutral-900 shadow-xs transition-transform ${
            checked ? "translate-x-4.5" : "translate-x-1"
          }`}
        />
      </button>
    </label>
  );
}

export function SettingsDrawer({
  isOpen,
  settings,
  onUpdate,
  onReset,
  onClose,
}: SettingsDrawerProps) {
  if (!isOpen) return null;

  const isDefault =
    JSON.stringify(settings) === JSON.stringify(DEFAULT_SETTINGS);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-neutral-950/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-sm flex-col border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-5 py-4">
          <div>
            <h2
              id="settings-drawer-title"
              className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Document Settings
            </h2>
            <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
              Changes apply live to preview and PDF export.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Paper & Layout */}
          <div className="space-y-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Page &amp; Layout
            </div>

            <SegmentedGroup<PaperSize>
              label="Paper Size"
              value={settings.paperSize}
              options={[
                { value: "a4", label: "A4", sub: "210×297mm" },
                { value: "a5", label: "A5", sub: "148×210mm" },
                { value: "letter", label: "Letter", sub: "8.5×11in" },
              ]}
              onChange={(paperSize) => onUpdate({ paperSize })}
            />

            <div>
              <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Orientation
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-100/90 dark:bg-neutral-800/80 p-1">
                {(["portrait", "landscape"] as Orientation[]).map((ori) => {
                  const active = settings.orientation === ori;
                  return (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => onUpdate({ orientation: ori })}
                      className={`rounded-lg px-3 py-1.5 text-[12px] capitalize transition-all cursor-pointer ${
                        active
                          ? "bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs font-semibold"
                          : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 font-medium"
                      }`}
                    >
                      {ori}
                    </button>
                  );
                })}
              </div>
            </div>

            <SegmentedGroup<MarginOption>
              label="Page Margins"
              value={settings.margins}
              options={[
                { value: "narrow", label: "Narrow" },
                { value: "normal", label: "Normal" },
                { value: "wide", label: "Wide" },
              ]}
              onChange={(margins) => onUpdate({ margins })}
            />
          </div>

          <div className="h-px bg-neutral-200/80 dark:bg-neutral-800" />

          {/* Typography */}
          <div className="space-y-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              Typography
            </div>

            <div>
              <label
                htmlFor="font-family-select"
                className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Font Family
              </label>
              <select
                id="font-family-select"
                value={settings.fontFamily}
                onChange={(e) =>
                  onUpdate({ fontFamily: e.target.value as FontFamilyOption })
                }
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2 text-[13px] font-medium text-neutral-800 dark:text-neutral-200 focus:border-neutral-400 focus:outline-none cursor-pointer"
              >
                <option value="style-default">
                  Style Default (Recommended)
                </option>
                <option value="inter">Inter (Clean Sans)</option>
                <option value="lora">Lora (Editorial Serif)</option>
                <option value="source-serif">
                  Source Serif 4 (Academic Serif)
                </option>
              </select>
            </div>

            <SegmentedGroup<FontSizeOption>
              label="Font Size"
              value={settings.fontSize}
              options={[
                { value: "small", label: "Small", sub: "9.5pt" },
                { value: "medium", label: "Medium", sub: "10.5pt" },
                { value: "large", label: "Large", sub: "11.75pt" },
              ]}
              onChange={(fontSize) => onUpdate({ fontSize })}
            />

            <SegmentedGroup<LineSpacingOption>
              label="Line Spacing"
              value={settings.lineSpacing}
              options={[
                { value: "tight", label: "Tight", sub: "1.45" },
                { value: "balanced", label: "Balanced", sub: "1.65" },
                { value: "relaxed", label: "Relaxed", sub: "1.85" },
              ]}
              onChange={(lineSpacing) => onUpdate({ lineSpacing })}
            />
          </div>

          <div className="h-px bg-neutral-200/80 dark:bg-neutral-800" />

          {/* Elements & Chrome */}
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500 mb-1">
              Document Elements
            </div>
            <ToggleRow
              label="Dark PDF Mode"
              description="Black background with light text (white by default)"
              checked={settings.darkPdf}
              onChange={(darkPdf) => onUpdate({ darkPdf })}
            />
            <ToggleRow
              label="Document Title"
              description="Show title block at top of page 1"
              checked={settings.showTitle}
              onChange={(showTitle) => onUpdate({ showTitle })}
            />
            <ToggleRow
              label="Table of Contents"
              description="Auto-generate contents from headings"
              checked={settings.showTableOfContents}
              onChange={(showTableOfContents) =>
                onUpdate({ showTableOfContents })
              }
            />
            <ToggleRow
              label="Header & Footer"
              description="Show running title bar across pages"
              checked={settings.showHeaderFooter}
              onChange={(showHeaderFooter) => onUpdate({ showHeaderFooter })}
            />
            <ToggleRow
              label="Page Numbers"
              description="Display page numbers on each sheet"
              checked={settings.showPageNumbers}
              onChange={(showPageNumbers) => onUpdate({ showPageNumbers })}
            />
            <ToggleRow
              label="New Section on New Page"
              description="Start each major section on a fresh page"
              checked={settings.sectionPageBreak}
              onChange={(sectionPageBreak) => onUpdate({ sectionPageBreak })}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/70 px-5 py-3.5">
          <button
            type="button"
            onClick={onReset}
            disabled={isDefault}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-neutral-900 dark:bg-neutral-100 px-4 py-1.5 text-[12.5px] font-medium text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
