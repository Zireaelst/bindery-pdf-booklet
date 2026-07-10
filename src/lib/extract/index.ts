import type { Block, SourceDocument, SourceKind } from "@/lib/types";
import { extractDocx } from "./docx";
import { extractImage } from "./image";
import { extractMarkdown } from "./markdown";
import { extractPdf } from "./pdf";
import { extractText } from "./text";

const KIND_BY_EXTENSION: Record<string, SourceKind> = {
  md: "markdown",
  markdown: "markdown",
  txt: "text",
  docx: "docx",
  pdf: "pdf",
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
};

export const ACCEPTED_EXTENSIONS = Object.keys(KIND_BY_EXTENSION).map((ext) => `.${ext}`);

export function kindForFile(file: File): SourceKind | undefined {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return KIND_BY_EXTENSION[ext];
}

/** "annual-report_v2.md" → "Annual report v2" */
function titleFromFileName(fileName: string): string {
  const stem = fileName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return stem ? stem.charAt(0).toUpperCase() + stem.slice(1) : fileName;
}

/** Chapter title: first level-1 heading wins; the heading is then removed to avoid duplication. */
function deriveTitle(blocks: Block[], fileName: string): { title: string; blocks: Block[] } {
  const first = blocks[0];
  if (first?.type === "heading" && first.level === 1) {
    return { title: first.text, blocks: blocks.slice(1) };
  }
  return { title: titleFromFileName(fileName), blocks };
}

/** Parse one uploaded file into a chapter. Throws on unsupported or unreadable files. */
export async function extractFile(file: File): Promise<SourceDocument> {
  const kind = kindForFile(file);
  if (!kind) throw new Error(`Unsupported file type: ${file.name}`);

  let blocks: Block[];
  switch (kind) {
    case "markdown":
      blocks = await extractMarkdown(await file.text());
      break;
    case "text":
      blocks = extractText(await file.text());
      break;
    case "docx":
      blocks = await extractDocx(file);
      break;
    case "pdf":
      blocks = await extractPdf(file);
      break;
    case "image":
      blocks = await extractImage(file);
      break;
  }

  if (blocks.length === 0) throw new Error(`No content found in ${file.name}`);

  const { title, blocks: body } = deriveTitle(blocks, file.name);
  return { id: crypto.randomUUID(), fileName: file.name, kind, title, blocks: body };
}
