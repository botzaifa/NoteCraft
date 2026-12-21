import fs from "node:fs";
import path from "node:path";

let cachedAssetCss: string | null = null;

function inlineFontUrls(cssContent: string, baseDir: string): string {
  // Replace url(./files/...) or url(fonts/...) with base64 data URIs for .woff2 files
  return cssContent.replace(
    /url\((['"]?)([^)'"]+\.woff2)\1\)\s*format\((['"]?)woff2\3\)(?:,\s*url\([^)]+\)\s*format\([^)]+\))*/g,
    (fullMatch, _q1, relPath) => {
      const resolved = path.resolve(baseDir, relPath);
      if (!fs.existsSync(resolved)) {
        return fullMatch;
      }
      const b64 = fs.readFileSync(resolved).toString("base64");
      return `url("data:font/woff2;base64,${b64}") format("woff2")`;
    }
  );
}

function loadFontsourceLatinCss(pkgName: string, files: string[]): string {
  const pkgDir = path.resolve(process.cwd(), "node_modules", "@fontsource", pkgName);
  const chunks: string[] = [];

  for (const file of files) {
    const cssPath = path.join(pkgDir, file);
    if (!fs.existsSync(cssPath)) continue;
    const raw = fs.readFileSync(cssPath, "utf8");
    // Extract only the latin @font-face block to keep PDF HTML lightweight
    const blocks = raw.split(/(?=\/\*\s*[^*]+\s*\*\/)/g);
    for (const block of blocks) {
      if (/\/\*\s*latin\s*\*\//.test(block) || !/\/\*/.test(block)) {
        chunks.push(inlineFontUrls(block, pkgDir));
      }
    }
  }

  return chunks.join("\n");
}

function loadKatexCss(): string {
  const katexDistDir = path.resolve(process.cwd(), "node_modules", "katex", "dist");
  const cssPath = path.join(katexDistDir, "katex.min.css");
  if (!fs.existsSync(cssPath)) return "";

  const raw = fs.readFileSync(cssPath, "utf8");
  // katex.min.css lists woff2, woff, ttf inside each src: ...; keep only woff2 data URI
  return raw.replace(
    /src:\s*url\((fonts\/[^)]+\.woff2)\)\s*format\(["']woff2["']\)[^;]*;/g,
    (match, relPath) => {
      const resolved = path.resolve(katexDistDir, relPath);
      if (!fs.existsSync(resolved)) return match;
      const b64 = fs.readFileSync(resolved).toString("base64");
      return `src:url("data:font/woff2;base64,${b64}") format("woff2");`;
    }
  );
}

export function getInlinedPdfAssetCss(): string {
  if (cachedAssetCss !== null) return cachedAssetCss;

  const weightFiles = [
    "400.css",
    "400-italic.css",
    "500.css",
    "600.css",
    "700.css",
    "700-italic.css",
  ];

  const parts = [
    loadKatexCss(),
    loadFontsourceLatinCss("inter", weightFiles),
    loadFontsourceLatinCss("plus-jakarta-sans", weightFiles),
    loadFontsourceLatinCss("lora", weightFiles),
    loadFontsourceLatinCss("source-serif-4", weightFiles),
    loadFontsourceLatinCss("jetbrains-mono", ["400.css", "400-italic.css", "600.css", "700.css"]),
  ];

  cachedAssetCss = parts.join("\n");
  return cachedAssetCss;
}
