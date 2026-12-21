import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { compileMarkdown } from "@/lib/markdown";
import { buildDocumentCss, buildDocumentHeaderHtml, getPdfPageBackground } from "@/lib/document-styles";
import { getInlinedPdfAssetCss } from "@/lib/pdf-assets";
import { DEFAULT_SETTINGS, DocumentSettings, getMarginMm, getPaperDimensions } from "@/types/document";

export const runtime = "nodejs";
export const maxDuration = 60;

interface LaunchConfig {
  executablePath: string;
  args: string[];
  headless: true | "shell";
}

async function resolveBrowserLaunchConfig(): Promise<LaunchConfig> {
  const localCandidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "/snap/bin/chromium",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ].filter((p): p is string => Boolean(p));

  const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

  if (!isVercel) {
    for (const candidate of localCandidates) {
      if (fs.existsSync(candidate)) {
        return {
          executablePath: candidate,
          headless: true,
          args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
          ],
        };
      }
    }
  } else if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return {
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    };
  }

  // Serverless fallback (Vercel / AWS Lambda) via @sparticuz/chromium
  chromium.setGraphicsMode = false;
  const executablePath = await chromium.executablePath();
  return {
    executablePath,
    args: chromium.args.filter((arg) => !arg.startsWith("--headless")),
    headless: "shell",
  };
}

function sanitizeFilename(title: string): string {
  const cleaned = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (cleaned || "notecraft-notes") + ".pdf";
}

export async function POST(req: NextRequest) {
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;

  try {
    const body = (await req.json()) as {
      title?: string;
      markdown?: string;
      settings?: Partial<DocumentSettings>;
    };

    const title = typeof body.title === "string" ? body.title : "Untitled Notes";
    const markdown = typeof body.markdown === "string" ? body.markdown : "";
    const settings: DocumentSettings = {
      ...DEFAULT_SETTINGS,
      ...(body.settings ?? {}),
    };

    const launchConfig = await resolveBrowserLaunchConfig();

    const compiled = compileMarkdown(markdown, {
      sectionPageBreak: settings.sectionPageBreak,
    });
    const headerHtml = buildDocumentHeaderHtml(title, settings, compiled.headings);
    const docCss = buildDocumentCss(settings, { mode: "pdf", title });
    const assetCss = getInlinedPdfAssetCss();
    const pageBg = getPdfPageBackground(settings);

    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title.replace(/[<>&"]/g, "")}</title>
  <style>
    ${assetCss}
    ${docCss}
    html, body {
      margin: 0;
      padding: 0;
      background: ${pageBg};
    }
  </style>
</head>
<body>
  <article class="nc-doc">
    ${headerHtml}
    ${compiled.html}
  </article>
</body>
</html>`;

    browser = await puppeteer.launch({
      executablePath: launchConfig.executablePath,
      headless: launchConfig.headless,
      args: launchConfig.args,
    });

    const page = await browser.newPage();
    await page.setContent(fullHtml, { waitUntil: "load", timeout: 15000 });

    const paper = getPaperDimensions(settings.paperSize, settings.orientation);
    const sideMarginMm = getMarginMm(settings.margins, settings.paperSize);
    const topBottomMm =
      settings.showHeaderFooter || settings.showPageNumbers
        ? Math.max(sideMarginMm, 18)
        : sideMarginMm;
    const printableHeightPx = Math.round(
      (paper.heightMm - topBottomMm * 2) * (96 / 25.4)
    );

    // Ensure all fonts and any external images finish settling, then apply
    // TOC spill break + vertical centering for sparse section pages
    await page.evaluate(
      async ({ sectionPageBreak, printableH }) => {
        await document.fonts.ready;
        const imgs = Array.from(document.images);
        if (imgs.length > 0) {
          await Promise.race([
            Promise.all(
              imgs.map((img) =>
                img.complete
                  ? Promise.resolve()
                  : new Promise<void>((resolve) => {
                      img.addEventListener("load", () => resolve(), { once: true });
                      img.addEventListener("error", () => resolve(), { once: true });
                    })
              )
            ),
            new Promise<void>((resolve) => setTimeout(resolve, 3500)),
          ]);
        }

        const doc = document.querySelector(".nc-doc");
        if (!doc) return;

        // Explicitly split a tall TOC across pages so every continued page has
        // crisp top padding and a "Contents (Continued)" header instead of pressing
        // directly against the running header rule.
        const titleEl = doc.querySelector(".nc-doc-title-block") as HTMLElement | null;
        const tocEl = doc.querySelector(".nc-toc") as HTMLElement | null;
        let tocSpilled = false;

        if (tocEl) {
          const titleStyle = titleEl ? window.getComputedStyle(titleEl) : null;
          const titleH = titleEl
            ? titleEl.getBoundingClientRect().height +
              (parseFloat(titleStyle?.marginBottom || "0") || 0)
            : 0;
          const tocStyle = window.getComputedStyle(tocEl);
          const tocMarginB = parseFloat(tocStyle.marginBottom || "0") || 0;
          const tocPadV =
            (parseFloat(tocStyle.paddingTop || "0") || 0) +
            (parseFloat(tocStyle.paddingBottom || "0") || 0) +
            (parseFloat(tocStyle.borderTopWidth || "0") || 0) +
            (parseFloat(tocStyle.borderBottomWidth || "0") || 0);
          const tocTitleEl = tocEl.querySelector(".nc-toc-title") as HTMLElement | null;
          const tocTitleH = tocTitleEl
            ? tocTitleEl.getBoundingClientRect().height +
              (parseFloat(window.getComputedStyle(tocTitleEl).marginBottom || "0") || 0)
            : 24;
          const tocListEl = tocEl.querySelector(".nc-toc-list") as HTMLElement | null;
          const itemEls = tocListEl
            ? (Array.from(tocListEl.children) as HTMLElement[])
            : [];

          if (itemEls.length > 0 && titleH + tocEl.getBoundingClientRect().height + tocMarginB > printableH - 12) {
            const itemHeights = itemEls.map((li) => {
              const s = window.getComputedStyle(li);
              return (
                li.getBoundingClientRect().height +
                Math.max(parseFloat(s.marginTop || "0") || 0, parseFloat(s.marginBottom || "0") || 0, 2.5)
              );
            });

            const partNodes: HTMLElement[] = [];
            let idx = 0;
            let partIndex = 0;

            while (idx < itemEls.length) {
              const avail = partIndex === 0 ? printableH - titleH - 24 : printableH - 36;
              const headerCost = tocPadV + tocTitleH + (partIndex > 0 ? 18 : 0);
              let acc = headerCost;
              const nav = document.createElement("nav");
              nav.className =
                partIndex === 0 ? "nc-toc" : "nc-toc nc-toc-continued";
              nav.setAttribute("aria-label", "Table of Contents");
              if (partIndex > 0) {
                nav.style.breakBefore = "page";
                nav.style.pageBreakBefore = "always";
                nav.style.marginTop = "0";
                nav.style.paddingTop = "14pt";
              }

              const tDiv = document.createElement("div");
              tDiv.className = "nc-toc-title";
              tDiv.textContent =
                partIndex === 0 ? "Contents" : "Contents (Continued)";
              nav.appendChild(tDiv);

              const ul = document.createElement("ul");
              ul.className = "nc-toc-list";

              let added = 0;
              while (idx < itemEls.length) {
                const h = itemHeights[idx];
                if (added > 0 && acc + h > avail) break;
                ul.appendChild(itemEls[idx].cloneNode(true));
                acc += h;
                idx++;
                added++;
              }

              nav.appendChild(ul);
              partNodes.push(nav);
              partIndex++;
            }

            if (partNodes.length > 1) {
              tocSpilled = true;
              const insertAnchor = tocEl.nextSibling;
              const parent = tocEl.parentNode;
              if (parent) {
                parent.removeChild(tocEl);
                for (const pNode of partNodes) {
                  parent.insertBefore(pNode, insertAnchor);
                }
              }
            }
          }
        }

        if (sectionPageBreak) {
          // If TOC spilled onto page 2+, force the first section heading onto page 3+
          if (tocSpilled) {
            const allTocs = doc.querySelectorAll(".nc-toc");
            const lastToc = allTocs[allTocs.length - 1];
            if (lastToc) {
              let sibling = lastToc.nextElementSibling;
              while (sibling) {
                if (/^H[12]$/.test(sibling.tagName)) {
                  sibling.classList.add("nc-section-break");
                  break;
                }
                sibling = sibling.nextElementSibling;
              }
            }
          }

          // Group children by .nc-section-break and vertically center sparse pages
          const children = Array.from(doc.children) as HTMLElement[];
          const groups: HTMLElement[][] = [];
          let currentGroup: HTMLElement[] = [];

          for (const child of children) {
            if (child.classList.contains("nc-section-break") && currentGroup.length > 0) {
              groups.push(currentGroup);
              currentGroup = [child];
            } else {
              currentGroup.push(child);
            }
          }
          if (currentGroup.length > 0) groups.push(currentGroup);

          for (let gIdx = 0; gIdx < groups.length; gIdx++) {
            const grp = groups[gIdx];
            const firstRect = grp[0].getBoundingClientRect();
            const lastRect = grp[grp.length - 1].getBoundingClientRect();
            const groupHeight = lastRect.bottom - firstRect.top;

            if (groupHeight > 0 && groupHeight < printableH * 0.6) {
              const wrapper = document.createElement("div");
              wrapper.className =
                gIdx > 0
                  ? "nc-centered-page nc-centered-page-break"
                  : "nc-centered-page";
              wrapper.style.minHeight = `${Math.max(120, printableH - 6)}px`;

              grp[0].classList.remove("nc-section-break");
              doc.insertBefore(wrapper, grp[0]);
              for (const node of grp) {
                wrapper.appendChild(node);
              }
            }
          }
        }

        // Compute exact 1-based page number for every heading id and fill TOC entries
        const headingPages: Record<string, number> = {};
        let currentPage = 1;
        let cursorY = 0;
        let prevMarginBottom = 0;

        const isAtomicBlock = (el: HTMLElement): boolean => {
          return (
            el.classList.contains("nc-centered-page") ||
            el.classList.contains("katex-display") ||
            el.tagName === "PRE" ||
            el.tagName === "BLOCKQUOTE" ||
            el.tagName === "IMG"
          );
        };

        const hasPageBreakBefore = (el: HTMLElement): boolean => {
          return (
            el.classList.contains("nc-section-break") ||
            el.classList.contains("nc-centered-page-break") ||
            el.classList.contains("nc-toc-continued")
          );
        };

        const advanceForElement = (el: HTMLElement, nextEl: HTMLElement | null) => {
          const cs = window.getComputedStyle(el);
          const mt = parseFloat(cs.marginTop || "0") || 0;
          const mb = parseFloat(cs.marginBottom || "0") || 0;
          const h = el.getBoundingClientRect().height;

          if (cursorY > 0 && hasPageBreakBefore(el)) {
            currentPage++;
            cursorY = 0;
            prevMarginBottom = 0;
          }

          // Centered single-page wrapper owns its full page
          if (el.classList.contains("nc-centered-page")) {
            el.querySelectorAll("h1[id], h2[id], h3[id]").forEach((hEl) => {
              const id = hEl.getAttribute("id");
              if (id && headingPages[id] === undefined) {
                headingPages[id] = currentPage;
              }
            });
            cursorY = printableH;
            prevMarginBottom = 0;
            return;
          }

          const effectiveMt = cursorY === 0 ? 0 : Math.max(prevMarginBottom, mt);

          // Split large tables row-by-row for accurate tracking across multi-page tables
          if (el.tagName === "TABLE" && cursorY + effectiveMt + h > printableH) {
            const thead = el.querySelector("thead") as HTMLElement | null;
            const theadH = thead ? thead.getBoundingClientRect().height : 0;
            const rows = Array.from(el.querySelectorAll("tbody tr")) as HTMLElement[];
            if (rows.length > 0) {
              if (cursorY > 0 && cursorY + effectiveMt + theadH + rows[0].getBoundingClientRect().height > printableH) {
                currentPage++;
                cursorY = 0;
                prevMarginBottom = 0;
              }
              cursorY += (cursorY === 0 ? 0 : effectiveMt) + theadH;
              for (const row of rows) {
                const rh = row.getBoundingClientRect().height || 24;
                if (cursorY > 0 && cursorY + rh > printableH) {
                  currentPage++;
                  cursorY = theadH;
                }
                cursorY += rh;
              }
              prevMarginBottom = mb;
              return;
            }
          }

          // Split large lists item-by-item for accurate tracking
          if ((el.tagName === "UL" || el.tagName === "OL") && cursorY + effectiveMt + h > printableH) {
            const items = Array.from(el.children) as HTMLElement[];
            if (items.length > 0) {
              let started = false;
              for (const li of items) {
                const lcs = window.getComputedStyle(li);
                const lm = Math.max(
                  parseFloat(lcs.marginTop || "0") || 0,
                  parseFloat(lcs.marginBottom || "0") || 0
                );
                const lh = li.getBoundingClientRect().height + lm;
                const gap = !started && cursorY > 0 ? effectiveMt : 0;
                if (cursorY > 0 && cursorY + gap + lh > printableH) {
                  currentPage++;
                  cursorY = 0;
                  prevMarginBottom = 0;
                }
                cursorY += (cursorY === 0 ? 0 : gap) + lh;
                started = true;
              }
              prevMarginBottom = mb;
              return;
            }
          }

          // Keep headings attached to following content
          let lookahead = 0;
          if (/^H[1-4]$/.test(el.tagName) && nextEl) {
            const ncs = window.getComputedStyle(nextEl);
            const nmt = parseFloat(ncs.marginTop || "0") || 0;
            lookahead = Math.max(mb, nmt) + Math.min(nextEl.getBoundingClientRect().height, 72);
          }

          if (
            cursorY > 0 &&
            (isAtomicBlock(el) || /^H[1-4]$/.test(el.tagName) || el.classList.contains("nc-toc")) &&
            cursorY + effectiveMt + h + lookahead > printableH
          ) {
            currentPage++;
            cursorY = 0;
            prevMarginBottom = 0;
          } else if (cursorY > 0 && cursorY + effectiveMt + h > printableH) {
            const total = cursorY + effectiveMt + h;
            const extraPages = Math.floor(total / printableH);
            currentPage += extraPages;
            cursorY = total % printableH;
            prevMarginBottom = mb;
            return;
          }

          const finalMt = cursorY === 0 ? 0 : Math.max(prevMarginBottom, mt);
          if (/^H[1-3]$/.test(el.tagName) && el.id && headingPages[el.id] === undefined) {
            headingPages[el.id] = currentPage;
          }
          cursorY += finalMt + h;
          prevMarginBottom = mb;
        };

        const flowChildren = Array.from(doc.children) as HTMLElement[];
        for (let i = 0; i < flowChildren.length; i++) {
          advanceForElement(flowChildren[i], flowChildren[i + 1] ?? null);
        }

        // Fill every TOC entry page number across initial & continued TOCs
        doc.querySelectorAll(".nc-toc-page[data-toc-target]").forEach((span) => {
          const targetId = span.getAttribute("data-toc-target");
          if (targetId && headingPages[targetId] !== undefined) {
            span.textContent = String(headingPages[targetId]);
          }
        });
      },
      {
        sectionPageBreak: settings.sectionPageBreak,
        printableH: printableHeightPx,
      }
    );

    const pdfUint8 = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
    });

    const filename = sanitizeFilename(title);
    const pdfBuffer = Buffer.from(pdfUint8);

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to generate PDF: ${err.message}`
            : "Failed to generate PDF.",
      },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
