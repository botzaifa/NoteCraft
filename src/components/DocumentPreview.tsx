"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FileText, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import {
  DocumentSettings,
  getMarginMm,
  getPaperDimensions,
} from "@/types/document";
import { compileMarkdown } from "@/lib/markdown";
import {
  buildDocumentCss,
  buildDocumentHeaderHtml,
  getPdfPageBackground,
  resolveFontFamilies,
} from "@/lib/document-styles";

interface DocumentPreviewProps {
  title: string;
  markdown: string;
  settings: DocumentSettings;
}

interface PaginatedPage {
  html: string;
  usedHeight: number;
  isContinuation: boolean;
}

const MM_TO_PX = 96 / 25.4;

function getOuterMetrics(el: HTMLElement): {
  height: number;
  marginTop: number;
  marginBottom: number;
} {
  const style = window.getComputedStyle(el);
  const marginTop = parseFloat(style.marginTop) || 0;
  const marginBottom = parseFloat(style.marginBottom) || 0;
  const rect = el.getBoundingClientRect();
  return {
    height: rect.height,
    marginTop,
    marginBottom,
  };
}

function isHeadingElement(el: HTMLElement): boolean {
  return /^H[1-4]$/.test(el.tagName);
}

/**
 * Paginates an offscreen rendered .nc-doc element into pages with exact usedHeight,
 * splitting long TOCs, lists, and tables cleanly across pages and honoring section breaks.
 */
function paginateMeasuredContainer(
  container: HTMLElement,
  maxContentHeight: number,
  sectionPageBreak: boolean
): PaginatedPage[] {
  const rawNodes = Array.from(container.children) as HTMLElement[];
  if (rawNodes.length === 0) {
    return [{ html: "", usedHeight: 0, isContinuation: false }];
  }

  type PageChunk = {
    html: string;
    height: number;
    marginTop: number;
    marginBottom: number;
    isHeading: boolean;
    sectionBreakBefore: boolean;
    isContinuation: boolean;
    tocItems?: { html: string; height: number }[];
    tocTitleHtml?: string;
    tocTitleHeight?: number;
    tocPaddingV?: number;
  };

  const chunks: PageChunk[] = [];

  for (const el of rawNodes) {
    const metrics = getOuterMetrics(el);

    // Allow TOC (<nav class="nc-toc">) to split gracefully across pages if tall
    if (el.tagName === "NAV" && el.classList.contains("nc-toc")) {
      const tocTitleEl = el.querySelector(".nc-toc-title") as HTMLElement | null;
      const tocListEl = el.querySelector(".nc-toc-list") as HTMLElement | null;
      const tocItemsEls = tocListEl
        ? (Array.from(tocListEl.children) as HTMLElement[])
        : [];
      const style = window.getComputedStyle(el);
      const padV =
        (parseFloat(style.paddingTop) || 0) +
        (parseFloat(style.paddingBottom) || 0) +
        (parseFloat(style.borderTopWidth) || 0) +
        (parseFloat(style.borderBottomWidth) || 0);

      if (tocItemsEls.length > 0) {
        chunks.push({
          html: el.outerHTML,
          height: metrics.height,
          marginTop: metrics.marginTop,
          marginBottom: metrics.marginBottom,
          isHeading: false,
          sectionBreakBefore: false,
          isContinuation: false,
          tocTitleHtml: tocTitleEl?.outerHTML ?? "",
          tocTitleHeight: tocTitleEl
            ? tocTitleEl.getBoundingClientRect().height + 8
            : 24,
          tocPaddingV: padV,
          tocItems: tocItemsEls.map((li) => {
            const m = getOuterMetrics(li);
            return {
              html: li.outerHTML,
              height: m.height + Math.max(m.marginTop, m.marginBottom, 3),
            };
          }),
        });
        continue;
      }
    }

    // Split large tables at row boundaries with cloned thead
    if (el.tagName === "TABLE" && metrics.height > maxContentHeight * 0.72) {
      const thead = el.querySelector("thead");
      const tbody = el.querySelector("tbody");
      const rows = tbody
        ? (Array.from(tbody.children) as HTMLElement[])
        : (Array.from(el.querySelectorAll("tr")) as HTMLElement[]);

      if (rows.length > 1) {
        const theadHeight = thead ? thead.getBoundingClientRect().height : 0;
        let currentRows: HTMLElement[] = [];
        let accHeight = theadHeight + 12;
        let chunkIdx = 0;

        for (const row of rows) {
          const rHeight = row.getBoundingClientRect().height || 24;
          if (currentRows.length > 0 && accHeight + rHeight > maxContentHeight - 8) {
            const tableClone = document.createElement("table");
            if (thead) tableClone.appendChild(thead.cloneNode(true));
            const newTbody = document.createElement("tbody");
            currentRows.forEach((r) => newTbody.appendChild(r.cloneNode(true)));
            tableClone.appendChild(newTbody);
            chunks.push({
              html: tableClone.outerHTML,
              height: accHeight,
              marginTop: metrics.marginTop,
              marginBottom: metrics.marginBottom,
              isHeading: false,
              sectionBreakBefore: false,
              isContinuation: chunkIdx > 0,
            });
            chunkIdx++;
            currentRows = [row];
            accHeight = theadHeight + rHeight + 12;
          } else {
            currentRows.push(row);
            accHeight += rHeight;
          }
        }
        if (currentRows.length > 0) {
          const tableClone = document.createElement("table");
          if (thead) tableClone.appendChild(thead.cloneNode(true));
          const newTbody = document.createElement("tbody");
          currentRows.forEach((r) => newTbody.appendChild(r.cloneNode(true)));
          tableClone.appendChild(newTbody);
          chunks.push({
            html: tableClone.outerHTML,
            height: accHeight,
            marginTop: metrics.marginTop,
            marginBottom: metrics.marginBottom,
            isHeading: false,
            sectionBreakBefore: false,
            isContinuation: chunkIdx > 0,
          });
        }
        continue;
      }
    }

    // Split large lists at LI boundaries
    if ((el.tagName === "UL" || el.tagName === "OL") && metrics.height > maxContentHeight * 0.6) {
      const items = Array.from(el.children) as HTMLElement[];
      if (items.length > 1) {
        const isOrdered = el.tagName === "OL";
        let startIndex = isOrdered ? Number(el.getAttribute("start") || 1) : 1;
        let currentItems: HTMLElement[] = [];
        let accHeight = 8;
        let chunkIdx = 0;

        for (let idx = 0; idx < items.length; idx++) {
          const li = items[idx];
          const liMetrics = getOuterMetrics(li);
          const liTotal = liMetrics.height + 6;
          if (currentItems.length > 0 && accHeight + liTotal > maxContentHeight - 8) {
            const listClone = document.createElement(el.tagName.toLowerCase());
            if (isOrdered) listClone.setAttribute("start", String(startIndex));
            currentItems.forEach((item) => listClone.appendChild(item.cloneNode(true)));
            chunks.push({
              html: listClone.outerHTML,
              height: accHeight,
              marginTop: metrics.marginTop,
              marginBottom: metrics.marginBottom,
              isHeading: false,
              sectionBreakBefore: false,
              isContinuation: chunkIdx > 0,
            });
            chunkIdx++;
            startIndex += currentItems.length;
            currentItems = [li];
            accHeight = liTotal + 8;
          } else {
            currentItems.push(li);
            accHeight += liTotal;
          }
        }
        if (currentItems.length > 0) {
          const listClone = document.createElement(el.tagName.toLowerCase());
          if (isOrdered) listClone.setAttribute("start", String(startIndex));
          currentItems.forEach((item) => listClone.appendChild(item.cloneNode(true)));
          chunks.push({
            html: listClone.outerHTML,
            height: accHeight,
            marginTop: metrics.marginTop,
            marginBottom: metrics.marginBottom,
            isHeading: false,
            sectionBreakBefore: false,
            isContinuation: chunkIdx > 0,
          });
        }
        continue;
      }
    }

    chunks.push({
      html: el.outerHTML,
      height: metrics.height,
      marginTop: metrics.marginTop,
      marginBottom: metrics.marginBottom,
      isHeading: isHeadingElement(el),
      sectionBreakBefore:
        el.classList.contains("nc-section-break") ||
        el.getAttribute("data-section-break") === "true",
      isContinuation: false,
    });
  }

  const pages: PaginatedPage[] = [];
  let currentPageHtml: string[] = [];
  let usedHeight = 0;
  let prevMarginBottom = 0;
  let pageIsContinuation = false;

  const flushPage = () => {
    if (currentPageHtml.length > 0) {
      pages.push({
        html: currentPageHtml.join("\n"),
        usedHeight,
        isContinuation: pageIsContinuation,
      });
      currentPageHtml = [];
      usedHeight = 0;
      prevMarginBottom = 0;
      pageIsContinuation = false;
    }
  };

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    // Special handling for splittable Table of Contents
    if (chunk.tocItems && chunk.tocItems.length > 0) {
      const topGap = currentPageHtml.length === 0 ? 0 : Math.max(prevMarginBottom, chunk.marginTop);
      const remainingOnCurrent = maxContentHeight - (usedHeight + topGap);

      if (chunk.height <= remainingOnCurrent) {
        currentPageHtml.push(chunk.html);
        usedHeight += topGap + chunk.height;
        prevMarginBottom = chunk.marginBottom;
        continue;
      }

      // Split TOC items cleanly across pages
      const padV = chunk.tocPaddingV ?? 24;
      const titleH = chunk.tocTitleHeight ?? 24;
      let tocSpilled = false;
      let itemIdx = 0;
      let isFirstTocPart = true;

      while (itemIdx < chunk.tocItems.length) {
        const gap = currentPageHtml.length === 0 ? 0 : Math.max(prevMarginBottom, chunk.marginTop);
        const avail = maxContentHeight - (usedHeight + gap);
        const headerCost = padV + titleH;

        if (currentPageHtml.length > 0 && avail < headerCost + chunk.tocItems[itemIdx].height + 8) {
          flushPage();
          tocSpilled = true;
          continue;
        }

        let accH = headerCost;
        const partItems: string[] = [];
        while (itemIdx < chunk.tocItems.length) {
          const item = chunk.tocItems[itemIdx];
          if (partItems.length > 0 && accH + item.height > avail) {
            break;
          }
          partItems.push(item.html);
          accH += item.height;
          itemIdx++;
        }

        const headingHtml = isFirstTocPart
          ? (chunk.tocTitleHtml ?? `<div class="nc-toc-title">Contents</div>`)
          : `<div class="nc-toc-title">Contents (Continued)</div>`;

        const navHtml = `<nav class="nc-toc${isFirstTocPart ? "" : " nc-toc-continued"}" aria-label="Table of Contents">${headingHtml}<ul class="nc-toc-list">${partItems.join("")}</ul></nav>`;

        currentPageHtml.push(navHtml);
        usedHeight += gap + accH;
        prevMarginBottom = chunk.marginBottom;
        if (!isFirstTocPart) pageIsContinuation = true;

        if (itemIdx < chunk.tocItems.length) {
          flushPage();
          tocSpilled = true;
        }
        isFirstTocPart = false;
      }

      // If TOC spilled onto page 2 and "New section in new page" is enabled,
      // start the first actual section cleanly on page 3!
      if (tocSpilled && sectionPageBreak && i + 1 < chunks.length) {
        flushPage();
      }
      continue;
    }

    if (chunk.sectionBreakBefore && currentPageHtml.length > 0) {
      flushPage();
    }

    const effectiveTopMargin =
      currentPageHtml.length === 0 ? 0 : Math.max(prevMarginBottom, chunk.marginTop);
    const needed = effectiveTopMargin + chunk.height;

    let headingLookahead = 0;
    if (chunk.isHeading && i + 1 < chunks.length) {
      const next = chunks[i + 1];
      const gapToNext = Math.max(chunk.marginBottom, next.marginTop);
      headingLookahead = gapToNext + Math.min(next.height, 72);
    }

    if (currentPageHtml.length > 0 && usedHeight + needed + headingLookahead > maxContentHeight) {
      flushPage();
    }

    const topGap = currentPageHtml.length === 0 ? 0 : Math.max(prevMarginBottom, chunk.marginTop);
    currentPageHtml.push(chunk.html);
    usedHeight += topGap + chunk.height;
    prevMarginBottom = chunk.marginBottom;
    if (chunk.isContinuation) {
      pageIsContinuation = true;
    }
  }

  flushPage();

  if (pages.length === 0) {
    return [{ html: "", usedHeight: 0, isContinuation: false }];
  }

  // Map every heading id to its exact 1-based page number
  const headingPageMap: Record<string, number> = {};
  const temp = document.createElement("div");

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    temp.innerHTML = pages[pIdx].html;
    const headings = temp.querySelectorAll("h1[id], h2[id], h3[id]");
    headings.forEach((h) => {
      const id = h.getAttribute("id");
      if (id && headingPageMap[id] === undefined) {
        headingPageMap[id] = pIdx + 1;
      }
    });
  }

  // Inject page numbers into every TOC entry (including continued TOC pages)
  return pages.map((page) => {
    if (!page.html.includes("nc-toc-page")) return page;
    temp.innerHTML = page.html;
    temp.querySelectorAll(".nc-toc-page[data-toc-target]").forEach((span) => {
      const targetId = span.getAttribute("data-toc-target");
      if (targetId && headingPageMap[targetId] !== undefined) {
        span.textContent = String(headingPageMap[targetId]);
      }
    });
    return {
      ...page,
      html: temp.innerHTML,
    };
  });
}

export function DocumentPreview({
  title,
  markdown,
  settings,
}: DocumentPreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const [containerWidth, setContainerWidth] = useState(640);
  const [zoomMode, setZoomMode] = useState<"fit" | number>("fit");
  const [pages, setPages] = useState<PaginatedPage[]>([]);

  const isEmpty = markdown.trim().length === 0;

  const paper = useMemo(
    () => getPaperDimensions(settings.paperSize, settings.orientation),
    [settings.paperSize, settings.orientation]
  );

  const sideMarginMm = useMemo(
    () => getMarginMm(settings.margins, settings.paperSize),
    [settings.margins, settings.paperSize]
  );

  const topBottomMm = useMemo(
    () =>
      settings.showHeaderFooter || settings.showPageNumbers
        ? Math.max(sideMarginMm, 18)
        : sideMarginMm,
    [sideMarginMm, settings.showHeaderFooter, settings.showPageNumbers]
  );

  const sideMarginPx = Math.round(sideMarginMm * MM_TO_PX);
  const topBottomPx = Math.round(topBottomMm * MM_TO_PX);
  const contentWidthPx = Math.max(200, paper.widthPx - sideMarginPx * 2);
  const contentHeightPx = Math.max(200, paper.heightPx - topBottomPx * 2 - 4);

  const compiled = useMemo(
    () =>
      compileMarkdown(markdown, {
        sectionPageBreak: settings.sectionPageBreak,
      }),
    [markdown, settings.sectionPageBreak]
  );
  const headerHtml = useMemo(
    () => buildDocumentHeaderHtml(title, settings, compiled.headings),
    [title, settings, compiled.headings]
  );
  const combinedHtml = useMemo(
    () => `${headerHtml}\n${compiled.html}`,
    [headerHtml, compiled.html]
  );

  const docCss = useMemo(
    () => buildDocumentCss(settings, { mode: "preview", title }),
    [settings, title]
  );

  const fonts = useMemo(() => resolveFontFamilies(settings), [settings]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    setContainerWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (isEmpty) {
      setPages([]);
      return;
    }
    const measureEl = measureRef.current;
    if (!measureEl) return;

    let cancelled = false;
    const runPagination = () => {
      if (cancelled || !measureRef.current) return;
      const paginated = paginateMeasuredContainer(
        measureRef.current,
        contentHeightPx,
        settings.sectionPageBreak
      );
      setPages(paginated);
    };

    runPagination();

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) runPagination();
      });
    }

    return () => {
      cancelled = true;
    };
  }, [isEmpty, combinedHtml, docCss, contentWidthPx, contentHeightPx, settings.sectionPageBreak]);

  const fitZoom = useMemo(() => {
    const available = Math.max(240, containerWidth - 48);
    return Math.min(1, Math.max(0.32, available / paper.widthPx));
  }, [containerWidth, paper.widthPx]);

  const activeZoom = zoomMode === "fit" ? fitZoom : zoomMode;
  const totalPages = Math.max(1, pages.length);
  const isAesthetic = settings.style === "aesthetic";
  const isDarkPdf = Boolean(settings.darkPdf);
  const paperBg = getPdfPageBackground(settings);
  const headerBorderColor = isDarkPdf
    ? isAesthetic
      ? "border-[#252C3F] text-[#94A0B8]"
      : "border-[#2A2A32] text-[#9CA3AF]"
    : isAesthetic
      ? "border-[#E3E8F2] text-[#6B7488]"
      : "border-[#DCDCDC] text-[#5C5C5C]";
  const footerBorderColor = isDarkPdf
    ? isAesthetic
      ? "border-t border-[#252C3F]"
      : "border-t border-[#2A2A32]"
    : isAesthetic
      ? "border-t border-[#E3E8F2]"
      : "border-t border-[#DCDCDC]";

  return (
    <div className="flex h-full flex-col bg-[#F3F4F6]/80 dark:bg-[#0B0C0F]">
      <style dangerouslySetInnerHTML={{ __html: docCss }} />

      {/* Preview Sub-toolbar */}
      <div className="flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/70 px-4 py-1.5 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-[12px] text-neutral-500 dark:text-neutral-400">
          <span className="font-medium text-neutral-700 dark:text-neutral-200">
            {paper.label} {settings.orientation === "portrait" ? "Portrait" : "Landscape"}
          </span>
          <span className="text-neutral-300 dark:text-neutral-700">•</span>
          <span>
            {isEmpty ? "Empty" : `${totalPages} ${totalPages === 1 ? "page" : "pages"}`}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setZoomMode(Math.max(0.4, Number((activeZoom - 0.1).toFixed(2))))
            }
            title="Zoom out"
            className="rounded-md p-1 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomMode("fit")}
            title="Fit to pane"
            className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
              zoomMode === "fit"
                ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900"
                : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            }`}
          >
            {zoomMode === "fit" ? `Fit (${Math.round(activeZoom * 100)}%)` : `${Math.round(activeZoom * 100)}%`}
          </button>
          <button
            type="button"
            onClick={() =>
              setZoomMode(Math.min(1.25, Number((activeZoom + 0.1).toFixed(2))))
            }
            title="Zoom in"
            className="rounded-md p-1 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          {zoomMode !== 1 && (
            <button
              type="button"
              onClick={() => setZoomMode(1)}
              title="Actual size (100%)"
              className="ml-0.5 rounded-md p-1 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Offscreen hidden measurement container at exact 1:1 print content width */}
      {!isEmpty && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
          style={{ width: `${contentWidthPx}px` }}
        >
          <div
            ref={measureRef}
            className="nc-doc"
            dangerouslySetInnerHTML={{ __html: combinedHtml }}
          />
        </div>
      )}

      {/* Scrollable Paper Sheets Canvas */}
      <div
        ref={viewportRef}
        className="flex-1 overflow-y-auto overflow-x-auto px-4 py-6 sm:px-6"
      >
        <div className="mx-auto flex flex-col items-center gap-6">
          {isEmpty ? (
            <div
              style={{
                width: `${Math.round(paper.widthPx * activeZoom)}px`,
                height: `${Math.round(paper.heightPx * activeZoom)}px`,
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  width: `${paper.widthPx}px`,
                  height: `${paper.heightPx}px`,
                  transform: `scale(${activeZoom})`,
                  transformOrigin: "top left",
                  paddingLeft: `${sideMarginPx}px`,
                  paddingRight: `${sideMarginPx}px`,
                  paddingTop: `${topBottomPx}px`,
                  paddingBottom: `${topBottomPx}px`,
                  backgroundColor: paperBg,
                }}
                className="relative flex flex-col shadow-[0_2px_12px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.08)] rounded-[2px] overflow-hidden"
              >
                {settings.showHeaderFooter && (
                  <div
                    style={{
                      height: `${Math.max(24, topBottomPx - 14)}px`,
                      left: `${sideMarginPx}px`,
                      right: `${sideMarginPx}px`,
                      fontFamily: fonts.body,
                    }}
                    className={`absolute top-3 flex items-end justify-between pb-1.5 text-[10px] border-b opacity-65 ${headerBorderColor}`}
                  >
                    <span className="truncate max-w-[70%] font-medium">
                      {title.trim() || "Untitled Document"}
                    </span>
                    <span className="text-[9.5px] tracking-wider font-semibold">
                      NoteCraft
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col items-center justify-center text-center px-10">
                  {title.trim() && settings.showTitle ? (
                    <div className="mb-8 max-w-md">
                      <div
                        style={{ fontFamily: fonts.heading }}
                        className={`text-[28px] font-bold tracking-tight ${
                          isDarkPdf ? "text-neutral-100" : "text-neutral-800"
                        }`}
                      >
                        {title.trim()}
                      </div>
                      <div
                        className={`mx-auto mt-3 h-[3px] w-12 rounded-full ${
                          isAesthetic
                            ? "bg-[#6C7AE0]/60"
                            : isDarkPdf
                              ? "bg-neutral-600"
                              : "bg-neutral-300"
                        }`}
                      />
                    </div>
                  ) : null}

                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                      isDarkPdf
                        ? "border-neutral-800 bg-neutral-900 text-neutral-500"
                        : "border-neutral-200/90 bg-neutral-50 text-neutral-400"
                    }`}
                  >
                    <FileText className="h-6 w-6" />
                  </div>
                  <h3
                    className={`mt-4 text-[17px] font-semibold ${
                      isDarkPdf ? "text-neutral-200" : "text-neutral-700"
                    }`}
                  >
                    Your formatted PDF preview will appear here
                  </h3>
                  <p
                    className={`mt-2 max-w-sm text-[13.5px] leading-relaxed ${
                      isDarkPdf ? "text-neutral-400" : "text-neutral-400"
                    }`}
                  >
                    Paste your Markdown, ChatGPT, or other AI notes on the left to see live {paper.label} pages, clean typography, tables, and equations.
                  </p>
                  <div
                    className={`mt-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11.5px] ${
                      isDarkPdf
                        ? "border-neutral-800 bg-neutral-900 text-neutral-400"
                        : "border-neutral-200/80 bg-neutral-50 text-neutral-500"
                    }`}
                  >
                    <span
                      className={`capitalize font-medium ${
                        isDarkPdf ? "text-neutral-200" : "text-neutral-700"
                      }`}
                    >
                      {settings.style}
                    </span>
                    <span className={isDarkPdf ? "text-neutral-700" : "text-neutral-300"}>•</span>
                    <span>
                      {paper.label} {settings.orientation}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            (pages.length > 0
              ? pages
              : [{ html: combinedHtml, usedHeight: contentHeightPx, isContinuation: false }]
            ).map((pageItem, index) => {
              const pageNum = index + 1;
              const scaledW = Math.round(paper.widthPx * activeZoom);
              const scaledH = Math.round(paper.heightPx * activeZoom);
              const shouldCenterVertically =
                settings.sectionPageBreak &&
                !pageItem.isContinuation &&
                pageItem.usedHeight > 0 &&
                pageItem.usedHeight < contentHeightPx * 0.6;

              return (
                <div
                  key={index}
                  style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
                  className="relative shrink-0"
                >
                  <div
                    style={{
                      width: `${paper.widthPx}px`,
                      height: `${paper.heightPx}px`,
                      transform: `scale(${activeZoom})`,
                      transformOrigin: "top left",
                      paddingLeft: `${sideMarginPx}px`,
                      paddingRight: `${sideMarginPx}px`,
                      paddingTop: `${topBottomPx}px`,
                      paddingBottom: `${topBottomPx}px`,
                      backgroundColor: paperBg,
                    }}
                    className="relative flex flex-col shadow-[0_2px_12px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.08)] rounded-[2px] overflow-hidden"
                  >
                    {/* Running Header inside Top Margin */}
                    {settings.showHeaderFooter && (
                      <div
                        style={{
                          height: `${Math.max(24, topBottomPx - 14)}px`,
                          left: `${sideMarginPx}px`,
                          right: `${sideMarginPx}px`,
                          fontFamily: fonts.body,
                        }}
                        className={`absolute top-3 flex items-end justify-between pb-1.5 text-[10px] border-b ${headerBorderColor}`}
                      >
                        <span className="truncate max-w-[70%] font-medium">
                          {title.trim() || "NoteCraft Notes"}
                        </span>
                        <span
                          className={`text-[9.5px] tracking-wider font-semibold ${
                            isAesthetic
                              ? isDarkPdf
                                ? "text-[#8B9AEF]"
                                : "text-[#6C7AE0]"
                              : isDarkPdf
                                ? "text-[#9CA3AF]"
                                : "text-[#5C5C5C]"
                          }`}
                        >
                          NoteCraft
                        </span>
                      </div>
                    )}

                    {/* Main Page Content */}
                    <div
                      className={`nc-doc flex-1 overflow-hidden flex flex-col ${
                        shouldCenterVertically ? "justify-center" : "justify-start"
                      }`}
                      dangerouslySetInnerHTML={{ __html: pageItem.html }}
                    />

                    {/* Running Footer & Page Number inside Bottom Margin */}
                    {(settings.showHeaderFooter || settings.showPageNumbers) && (
                      <div
                        style={{
                          height: `${Math.max(24, topBottomPx - 14)}px`,
                          left: `${sideMarginPx}px`,
                          right: `${sideMarginPx}px`,
                          fontFamily: fonts.body,
                        }}
                        className={`absolute bottom-3 flex items-start pt-1.5 text-[10px] ${
                          settings.showHeaderFooter ? footerBorderColor : ""
                        } ${
                          isAesthetic ? "justify-end" : "justify-center"
                        } ${
                          isDarkPdf
                            ? isAesthetic
                              ? "text-[#94A0B8]"
                              : "text-[#9CA3AF]"
                            : isAesthetic
                              ? "text-[#6B7488]"
                              : "text-[#5C5C5C]"
                        }`}
                      >
                        {settings.showPageNumbers && (
                          <span className="font-medium tabular-nums">
                            {isAesthetic
                              ? `Page ${pageNum} of ${totalPages}`
                              : `${pageNum} / ${totalPages}`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
