import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { normalizeChatGptMathDelimiters } from "./clean-notes";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export interface CompiledMarkdown {
  html: string;
  headings: TocHeading[];
}

const sanitizeSchema: typeof defaultSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "mark",
    "kbd",
    "sub",
    "sup",
    "details",
    "summary",
    "figure",
    "figcaption",
  ],
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-/, "math-inline", "math-display"],
    ],
    span: [
      ...(defaultSchema.attributes?.span ?? []),
      ["className", /^math-/],
    ],
    div: [
      ...(defaultSchema.attributes?.div ?? []),
      ["className", /^math-/],
    ],
    img: ["src", "alt", "title", "width", "height"],
    input: ["type", "checked", "disabled"],
  },
};

function extractTextFromHast(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as { type?: string; value?: string; children?: unknown[] };
  if (n.type === "text" && typeof n.value === "string") {
    return n.value;
  }
  if (Array.isArray(n.children)) {
    return n.children.map(extractTextFromHast).join("");
  }
  return "";
}

function rehypeCollectHeadings(headings: TocHeading[]) {
  return () => (tree: unknown) => {
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object") return;
      const n = node as {
        type?: string;
        tagName?: string;
        properties?: { id?: string };
        children?: unknown[];
      };
      if (n.type === "element" && n.tagName && /^h[1-3]$/.test(n.tagName)) {
        const level = Number(n.tagName.slice(1));
        const id = typeof n.properties?.id === "string" ? n.properties.id : "";
        const text = extractTextFromHast(n).trim();
        if (text) {
          headings.push({ id, text, level });
        }
      }
      if (Array.isArray(n.children)) {
        for (const child of n.children) walk(child);
      }
    };
    walk(tree);
  };
}

function rehypeSectionPageBreaks(enabled: boolean) {
  return () => (tree: unknown) => {
    if (!enabled || !tree || typeof tree !== "object") return;
    const root = tree as { children?: unknown[] };
    if (!Array.isArray(root.children)) return;

    let hasSeenContentOrHeading = false;
    let justSawHeading = false;

    for (const child of root.children) {
      if (!child || typeof child !== "object") continue;
      const node = child as {
        type?: string;
        tagName?: string;
        value?: string;
        properties?: Record<string, unknown>;
      };

      if (node.type === "text" && (!node.value || !node.value.trim())) {
        continue;
      }

      if (node.type === "element" && (node.tagName === "h1" || node.tagName === "h2")) {
        if (hasSeenContentOrHeading && !justSawHeading) {
          node.properties = node.properties ?? {};
          const existing = Array.isArray(node.properties.className)
            ? node.properties.className
            : typeof node.properties.className === "string"
              ? [node.properties.className]
              : [];
          node.properties.className = [...existing, "nc-section-break"];
          node.properties["data-section-break"] = "true";
        }
        hasSeenContentOrHeading = true;
        justSawHeading = true;
      } else if (node.type === "element") {
        hasSeenContentOrHeading = true;
        justSawHeading = false;
      }
    }
  };
}

export function compileMarkdown(
  rawMarkdown: string,
  options?: { sectionPageBreak?: boolean }
): CompiledMarkdown {
  const headings: TocHeading[] = [];
  const { text: normalizedMd } = normalizeChatGptMathDelimiters(rawMarkdown);

  const file = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeSlug)
    .use(rehypeCollectHeadings(headings))
    .use(rehypeSectionPageBreaks(Boolean(options?.sectionPageBreak)))
    .use(rehypeKatex, { strict: false, throwOnError: false })
    .use(rehypeHighlight, { detect: false, ignoreMissing: true })
    .use(rehypeStringify)
    .processSync(normalizedMd);

  return {
    html: String(file),
    headings,
  };
}

export function getWordAndCharCount(text: string): {
  words: number;
  characters: number;
  readingMinutes: number;
} {
  const characters = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const readingMinutes = Math.max(1, Math.ceil(words / 220));
  return { words, characters, readingMinutes };
}
