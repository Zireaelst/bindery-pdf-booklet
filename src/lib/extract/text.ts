import type { Block } from "@/lib/types";

/** Plain text: blank lines separate paragraphs; single newlines are soft wraps. */
export function extractText(source: string): Block[] {
  return source
    .split(/\r?\n\s*\r?\n/)
    .map((chunk) => chunk.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean)
    .map((text) => ({ type: "paragraph", text }));
}
