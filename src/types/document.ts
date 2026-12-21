export type PdfStyleId = "aesthetic" | "minimal";

export type PaperSize = "a4" | "a5" | "letter";
export type Orientation = "portrait" | "landscape";
export type FontFamilyOption =
  | "style-default"
  | "inter"
  | "lora"
  | "source-serif";
export type FontSizeOption = "small" | "medium" | "large";
export type MarginOption = "narrow" | "normal" | "wide";
export type LineSpacingOption = "tight" | "balanced" | "relaxed";

export interface DocumentSettings {
  style: PdfStyleId;
  paperSize: PaperSize;
  orientation: Orientation;
  fontFamily: FontFamilyOption;
  fontSize: FontSizeOption;
  margins: MarginOption;
  lineSpacing: LineSpacingOption;
  showPageNumbers: boolean;
  showTableOfContents: boolean;
  showTitle: boolean;
  showHeaderFooter: boolean;
  sectionPageBreak: boolean;
  darkPdf: boolean;
}

export interface NoteDocumentState {
  title: string;
  markdown: string;
  settings: DocumentSettings;
  updatedAt: number;
}

export const DEFAULT_SETTINGS: DocumentSettings = {
  style: "minimal",
  paperSize: "a4",
  orientation: "portrait",
  fontFamily: "style-default",
  fontSize: "medium",
  margins: "normal",
  lineSpacing: "balanced",
  showPageNumbers: true,
  showTableOfContents: true,
  showTitle: true,
  showHeaderFooter: true,
  sectionPageBreak: false,
  darkPdf: false,
};

export interface PaperDimensions {
  widthMm: number;
  heightMm: number;
  widthPx: number; // at 96 DPI
  heightPx: number; // at 96 DPI
  label: string;
}

const MM_TO_PX = 96 / 25.4;

export function getPaperDimensions(
  paperSize: PaperSize,
  orientation: Orientation
): PaperDimensions {
  const base: Record<PaperSize, { w: number; h: number; label: string }> = {
    a4: { w: 210, h: 297, label: "A4" },
    a5: { w: 148, h: 210, label: "A5" },
    letter: { w: 215.9, h: 279.4, label: "Letter" },
  };
  const spec = base[paperSize];
  const widthMm = orientation === "portrait" ? spec.w : spec.h;
  const heightMm = orientation === "portrait" ? spec.h : spec.w;
  return {
    widthMm,
    heightMm,
    widthPx: Math.round(widthMm * MM_TO_PX),
    heightPx: Math.round(heightMm * MM_TO_PX),
    label: spec.label,
  };
}

export function getMarginMm(margins: MarginOption, paperSize: PaperSize): number {
  const scale = paperSize === "a5" ? 0.78 : 1;
  const map: Record<MarginOption, number> = {
    narrow: 13,
    normal: 20,
    wide: 26,
  };
  return Math.round(map[margins] * scale);
}

export function getFontSizePt(fontSize: FontSizeOption): number {
  const map: Record<FontSizeOption, number> = {
    small: 9.5,
    medium: 10.5,
    large: 11.75,
  };
  return map[fontSize];
}

export function getLineHeightValue(lineSpacing: LineSpacingOption): number {
  const map: Record<LineSpacingOption, number> = {
    tight: 1.45,
    balanced: 1.65,
    relaxed: 1.85,
  };
  return map[lineSpacing];
}
