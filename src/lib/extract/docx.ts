import type { Block } from "@/lib/types";
import { extractMarkdown } from "./markdown";

/**
 * DOCX → Markdown via mammoth, then reuse the Markdown extractor.
 * Embedded images arrive as data URLs and flow through the same image pipeline.
 */
/** `convertToMarkdown` exists at runtime (mammoth lib/index.js) but is missing from its type defs. */
interface MammothWithMarkdown {
  convertToMarkdown(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }>;
}

export async function extractDocx(file: File): Promise<Block[]> {
  const mammoth = (await import("mammoth")) as unknown as MammothWithMarkdown;
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToMarkdown({ arrayBuffer });
  return extractMarkdown(result.value);
}
