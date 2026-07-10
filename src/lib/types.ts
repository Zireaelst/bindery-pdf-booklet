/** A normalized content block. Every input format is reduced to this model. */
export type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; text: string }
  | { type: "image"; src: string; alt?: string; width?: number; height?: number }
  | { type: "divider" };

export type SourceKind = "markdown" | "text" | "docx" | "pdf" | "image";

/** A parsed input file — becomes one chapter of the booklet. */
export interface SourceDocument {
  id: string;
  fileName: string;
  kind: SourceKind;
  /** Chapter title: first level-1 heading if present, else a prettified file name. */
  title: string;
  blocks: Block[];
}

export type PageSize = "A4" | "A5" | "LETTER";
export type FontTheme = "serif" | "sans";

export interface BookletSettings {
  title: string;
  author: string;
  pageSize: PageSize;
  fontTheme: FontTheme;
  includeCover: boolean;
  includeToc: boolean;
}

export const DEFAULT_SETTINGS: BookletSettings = {
  title: "",
  author: "",
  pageSize: "A5",
  fontTheme: "serif",
  includeCover: true,
  includeToc: true,
};
