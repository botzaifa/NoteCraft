import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["puppeteer-core", "@sparticuz/chromium"],
  outputFileTracingIncludes: {
    "/api/export-pdf": [
      "./node_modules/@sparticuz/chromium/bin/**/*",
      "./node_modules/katex/dist/katex.min.css",
      "./node_modules/katex/dist/fonts/*.woff2",
      "./node_modules/@fontsource/inter/files/*-latin-*-*.woff2",
      "./node_modules/@fontsource/plus-jakarta-sans/files/*-latin-*-*.woff2",
      "./node_modules/@fontsource/lora/files/*-latin-*-*.woff2",
      "./node_modules/@fontsource/source-serif-4/files/*-latin-*-*.woff2",
      "./node_modules/@fontsource/jetbrains-mono/files/*-latin-*-*.woff2",
      "./node_modules/@fontsource/inter/*.css",
      "./node_modules/@fontsource/plus-jakarta-sans/*.css",
      "./node_modules/@fontsource/lora/*.css",
      "./node_modules/@fontsource/source-serif-4/*.css",
      "./node_modules/@fontsource/jetbrains-mono/*.css",
    ],
  },
};

export default nextConfig;
