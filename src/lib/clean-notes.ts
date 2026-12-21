export interface CleanChange {
  id: string;
  label: string;
  detail: string;
}

export interface CleanResult {
  original: string;
  cleaned: string;
  changed: boolean;
  changes: CleanChange[];
  removedLines: number;
}

/**
 * Unwraps an outer Markdown fence (```markdown ... ```) only if the entire
 * document is enclosed within that single top-level fence pair.
 */
function unwrapOuterMarkdownFence(text: string): {
  text: string;
  unwrapped: boolean;
} {
  const lines = text.split("\n");
  // Trim leading/trailing empty lines for detection
  let start = 0;
  while (start < lines.length && lines[start].trim() === "") start++;
  let end = lines.length - 1;
  while (end >= start && lines[end].trim() === "") end--;

  if (end - start < 2) return { text, unwrapped: false };

  const firstLine = lines[start].trim();
  const lastLine = lines[end].trim();

  const openMatch = firstLine.match(/^(`{3,4}|~{3,4})(markdown|md|text)?\s*$/i);
  if (!openMatch) return { text, unwrapped: false };

  const fenceChar = openMatch[1][0];
  const fenceLen = openMatch[1].length;
  const hasExplicitMdTag = Boolean(openMatch[2]);
  const closeRegex = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
  if (!closeRegex.test(lastLine)) return { text, unwrapped: false };

  // Track inner fenced code blocks (e.g. ```python ... ``` inside ```markdown ... ```)
  let inInnerBlock = false;
  const innerOpenRegex = new RegExp(`^${fenceChar}{3,}[a-zA-Z0-9_+-]+`);

  for (let i = start + 1; i < end; i++) {
    const trimmed = lines[i].trim();
    if (!inInnerBlock && hasExplicitMdTag && innerOpenRegex.test(trimmed)) {
      inInnerBlock = true;
      continue;
    }
    if (closeRegex.test(trimmed)) {
      if (inInnerBlock) {
        inInnerBlock = false;
        continue;
      }
      return { text, unwrapped: false };
    }
  }

  if (inInnerBlock) return { text, unwrapped: false };

  const inner = lines.slice(start + 1, end).join("\n");
  return { text: inner, unwrapped: true };
}

function isProtectedMarkdownBlock(paragraph: string): boolean {
  const trimmed = paragraph.trim();
  if (!trimmed) return false;
  if (/^#{1,6}\s/.test(trimmed)) return true;
  if (/^>\s?/.test(trimmed)) return true;
  if (/^(`{3,}|~{3,})/.test(trimmed)) return true;
  if (/^(\$\$|\\\[)/.test(trimmed)) return true;
  if (/^\|.+\|/.test(trimmed)) return true;
  if (/^([-*+]|\d+\.)\s/.test(trimmed)) return true;
  // Don't remove paragraphs containing inline math or substantial technical definitions
  if (/\$[^$\n]+\$/.test(trimmed)) return true;
  return false;
}

const OPENING_PATTERNS: RegExp[] = [
  /^(sure|certainly|of course|absolutely|definitely|gladly|happy to help|no problem)[!.,:\s]/i,
  /^(great|good|excellent|interesting|awesome)\s+question[!.,:\s]/i,
  /^(here('s| is| are)|below (is|are))\s+(a|an|the|your|some)?\s*(comprehensive|detailed|clear|concise|structured|quick|complete|updated|clean)?\s*(explanation|overview|summary|breakdown|guide|study\s*notes?|notes?|answer|response|walkthrough)/i,
  /^(yes|yep|yeah)[,!.\s]+(here('s| is)|i can|let's)/i,
  /^i('d| would) be happy to (help|explain|break|summarize|provide)/i,
  /^let's (break down|explore|dive into|go through|take a look at)/i,
];

const CLOSING_PATTERNS: RegExp[] = [
  /^(i\s+)?hope\s+(this|that)\s+(helps|is helpful|gives you|clarifies)/i,
  /^(please\s+)?let me know\s+(if|whether)\s+you/i,
  /^feel free to\s+(ask|reach out|let me know)/i,
  /^if you('d| would)\s+like[,\s]/i,
  /^(would|do) you (like|want) me to/i,
  /^want me to\s+/i,
  /^if you need\s+(any|more|further|additional)/i,
  /^(good|best of)\s+luck(\s+with|\s+on|!|$)/i,
  /^happy\s+studying[!.\s]*$/i,
  /^(don't|do not)\s+hesitate\s+to\s+ask/i,
  /^is there anything else\s+(you('d| would)|i can)/i,
];

function isConversationalOpening(paragraph: string): boolean {
  if (isProtectedMarkdownBlock(paragraph)) return false;
  const normalized = paragraph.trim().replace(/\s+/g, " ");
  if (normalized.length > 360) return false;
  return OPENING_PATTERNS.some((re) => re.test(normalized));
}

function isConversationalClosing(paragraph: string): boolean {
  if (isProtectedMarkdownBlock(paragraph)) return false;
  const normalized = paragraph.trim().replace(/\s+/g, " ");
  if (normalized.length > 360) return false;
  return CLOSING_PATTERNS.some((re) => re.test(normalized));
}

function isHorizontalRule(paragraph: string): boolean {
  return /^(\*{3,}|-{3,}|_{3,})$/.test(paragraph.trim());
}

/**
 * Converts ChatGPT's \[...\] and \(...\) LaTeX delimiters to $$...$$ and $...$
 * outside of fenced code blocks and inline code spans, unindents 4-space indented
 * display math lines, and promotes standalone single-line $$...$$ to display blocks.
 */
export function normalizeChatGptMathDelimiters(markdown: string): {
  text: string;
  convertedCount: number;
} {
  let convertedCount = 0;
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  let fenceMarker = "";

  const processedLines = lines.map((rawLine) => {
    let line = rawLine;
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fenceMatch[1][0];
      } else if (trimmed.startsWith(fenceMarker.repeat(3))) {
        inFence = false;
        fenceMarker = "";
      }
      return line;
    }
    if (inFence) return line;

    // Prevent Markdown from treating 4-space indented math lines as code blocks
    if (/^\s{4,}(\$\$|\\\[|\\\$\\\$)/.test(line)) {
      line = line.replace(/^\s+/, "");
    }

    // Unescape \$\$ ... \$\$ if it wraps a LaTeX expression
    if (/\\\$\\\$[\s\S]*\\\$\\\$/.test(line) && /\\[a-zA-Z]+/.test(line)) {
      line = line.replace(/\\\$\\\$/g, () => {
        convertedCount++;
        return "$$";
      });
    }

    // Split by inline code spans so we don't touch `\[...\]` inside code
    const parts = line.split(/(`+[^`]*`+)/g);
    const updatedParts = parts.map((part, idx) => {
      if (idx % 2 === 1) return part; // inline code
      let out = part;
      // Display math \[ ... \] on single line
      out = out.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => {
        convertedCount++;
        return `$$${inner}$$`;
      });
      // Inline math \( ... \)
      out = out.replace(/\\\((.+?)\\\)/g, (_, inner) => {
        convertedCount++;
        return `$${inner.trim()}$`;
      });
      return out;
    });
    return updatedParts.join("");
  });

  // Handle multi-line \[ ... \] and promote standalone single-line $$ ... $$ to block display math
  const splitAgain = processedLines.join("\n").split("\n");
  const finalLines: string[] = [];
  inFence = false;
  fenceMarker = "";

  for (let i = 0; i < splitAgain.length; i++) {
    const line = splitAgain[i];
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fenceMatch[1][0];
      } else if (trimmed.startsWith(fenceMarker.repeat(3))) {
        inFence = false;
        fenceMarker = "";
      }
      finalLines.push(line);
      continue;
    }

    if (!inFence && trimmed === "\\[") {
      convertedCount++;
      finalLines.push(line.replace("\\[", () => "$$"));
      continue;
    }
    if (!inFence && trimmed === "\\]") {
      finalLines.push(line.replace("\\]", () => "$$"));
      continue;
    }

    // Standalone single-line $$ ... $$ (or "$$ ... $$") -> multiline display math block
    const singleLineDisplayMatch = trimmed.match(/^["“]?(\$\$\s*([\s\S]+?)\s*\$\$)["”]?$/);
    if (!inFence && singleLineDisplayMatch && !trimmed.slice(2, -2).includes("$$")) {
      const inner = singleLineDisplayMatch[2].trim();
      if (finalLines.length > 0 && finalLines[finalLines.length - 1].trim() !== "") {
        finalLines.push("");
      }
      finalLines.push("$$");
      finalLines.push(inner);
      finalLines.push("$$");
      if (i + 1 < splitAgain.length && splitAgain[i + 1].trim() !== "") {
        finalLines.push("");
      }
      continue;
    }

    finalLines.push(line);
  }

  return { text: finalLines.join("\n"), convertedCount };
}

export function cleanChatGptNotes(raw: string): CleanResult {
  const original = raw;
  const changes: CleanChange[] = [];

  let working = raw.replace(/\r\n/g, "\n");

  // 1. Unwrap outer markdown fence
  const fenceRes = unwrapOuterMarkdownFence(working);
  if (fenceRes.unwrapped) {
    working = fenceRes.text;
    changes.push({
      id: "outer-fence",
      label: "Unwrapped outer Markdown fence",
      detail: "Removed the wrapping ```markdown code block around the response.",
    });
  }

  // 2. Remove ChatGPT internal citation tokens like 【...†...】 or cite...
  const beforeCitations = working;
  working = working
    .replace(/\uE200cite[\s\S]*?\uE201/g, "")
    .replace(/【\d+(?::\d+)?†[^】]*】/g, "");
  if (working !== beforeCitations) {
    changes.push({
      id: "citations",
      label: "Removed AI citation markers",
      detail: "Stripped internal ChatGPT source reference tokens.",
    });
  }

  // 3. Split into paragraphs while respecting fenced code blocks
  const blocks: string[] = [];
  const lines = working.split("\n");
  let current: string[] = [];
  let inFence = false;
  let fenceChar = "";

  for (const line of lines) {
    const trimmed = line.trim();
    const fm = trimmed.match(/^(`{3,}|~{3,})/);
    if (fm) {
      if (!inFence) {
        inFence = true;
        fenceChar = fm[1][0];
      } else if (trimmed.startsWith(fenceChar.repeat(3))) {
        inFence = false;
        fenceChar = "";
      }
      current.push(line);
      continue;
    }
    if (!inFence && trimmed === "") {
      if (current.length > 0) {
        blocks.push(current.join("\n"));
        current = [];
      }
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) {
    blocks.push(current.join("\n"));
  }

  // 4. Strip conversational openings (up to 2 leading blocks)
  let removedOpenings = 0;
  while (blocks.length > 1 && removedOpenings < 2) {
    if (isConversationalOpening(blocks[0])) {
      blocks.shift();
      removedOpenings++;
      if (blocks.length > 1 && isHorizontalRule(blocks[0])) {
        blocks.shift();
      }
    } else {
      break;
    }
  }
  if (removedOpenings > 0) {
    changes.push({
      id: "opening",
      label: "Removed conversational opening",
      detail: "Trimmed introductory chat filler before your study notes.",
    });
  }

  // 5. Strip conversational closings (up to 2 trailing blocks)
  let removedClosings = 0;
  while (blocks.length > 1 && removedClosings < 2) {
    const lastIdx = blocks.length - 1;
    if (isConversationalClosing(blocks[lastIdx])) {
      blocks.pop();
      removedClosings++;
      if (blocks.length > 1 && isHorizontalRule(blocks[blocks.length - 1])) {
        blocks.pop();
      }
    } else {
      break;
    }
  }
  if (removedClosings > 0) {
    changes.push({
      id: "closing",
      label: "Removed conversational closing",
      detail: "Trimmed sign-off prompts and follow-up offers at the end.",
    });
  }

  working = blocks.join("\n\n").trim();

  // 6. Normalize LaTeX \[...\] and \(...\) delimiters
  const mathRes = normalizeChatGptMathDelimiters(working);
  if (mathRes.convertedCount > 0) {
    working = mathRes.text;
    changes.push({
      id: "math-delimiters",
      label: "Normalized LaTeX delimiters",
      detail: `Converted ${mathRes.convertedCount} \\(...\\) / \\[...\\] math expression${mathRes.convertedCount === 1 ? "" : "s"} to standard $ / $$.`,
    });
  }

  // 7. Collapse excessive blank lines
  const beforeWhitespace = working;
  working = working.replace(/\n{3,}/g, "\n\n").trim();
  if (working !== beforeWhitespace && changes.length === 0) {
    changes.push({
      id: "spacing",
      label: "Normalized blank spacing",
      detail: "Collapsed excessive empty lines.",
    });
  }

  const origLines = original.split("\n").length;
  const cleanLines = working ? working.split("\n").length : 0;

  return {
    original,
    cleaned: working,
    changed: working !== original.trim() && working !== original,
    changes,
    removedLines: Math.max(0, origLines - cleanLines),
  };
}
