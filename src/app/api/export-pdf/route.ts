import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import { compileMarkdown } from "@/lib/markdown";
import { buildDocumentCss, buildDocumentHeaderHtml } from "@/lib/document-styles";
import { getInlinedPdfAssetCss } from "@/lib/pdf-assets";
import { DEFAULT_SETTINGS, DocumentSettings, getMarginMm, getPaperDimensions } from "@/types/document";

export const runtime = "nodejs";
export const maxDuration = 60;

function findChromiumExecutable(): string | null {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "/snap/bin/chromium",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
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

    const executablePath = findChromiumExecutable();
    if (!executablePath) {
      return NextResponse.json(
        { error: "Chromium executable not found on server." },
        { status: 500 }
      );
    }

    const compiled = compileMarkdown(markdown, {
      sectionPageBreak: settings.sectionPageBreak,
    });
    const headerHtml = buildDocumentHeaderHtml(title, settings, compiled.headings);
    const docCss = buildDocumentCss(settings, { mode: "pdf", title });
    const assetCss = getInlinedPdfAssetCss();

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
      background: #ffffff;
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
      executablePath,
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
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

        if (!sectionPageBreak) return;

        const doc = document.querySelector(".nc-doc");
        if (!doc) return;

        // If TOC is tall enough to spill onto page 2, force the first section heading onto page 3
        const titleEl = doc.querySelector(".nc-doc-title-block") as HTMLElement | null;
        const tocEl = doc.querySelector(".nc-toc") as HTMLElement | null;
        if (tocEl) {
          const titleH = titleEl ? titleEl.getBoundingClientRect().height + 20 : 0;
          const tocH = tocEl.getBoundingClientRect().height;
          if (titleH + tocH > printableH * 0.92) {
            let sibling = tocEl.nextElementSibling;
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
