import type { Block } from "@/lib/types";

/** Minimal shape of a pdf.js text item — narrowed at runtime instead of importing fragile type paths. */
interface PdfTextItem {
  str: string;
  hasEOL: boolean;
  transform: number[];
  height: number;
}

function isTextItem(item: unknown): item is PdfTextItem {
  return typeof item === "object" && item !== null && "str" in item && "transform" in item;
}

interface Line {
  text: string;
  y: number;
  height: number;
}

/** Merge visual lines into paragraphs using vertical-gap and blank-line heuristics. */
function linesToParagraphs(lines: Line[]): string[] {
  const paragraphs: string[] = [];
  let current: string[] = [];
  let prev: Line | undefined;

  const flush = () => {
    const text = current.join(" ").replace(/\s+/g, " ").trim();
    if (text) paragraphs.push(text);
    current = [];
  };

  for (const line of lines) {
    if (!line.text.trim()) {
      flush();
      prev = undefined;
      continue;
    }
    const gap = prev ? prev.y - line.y : 0;
    const threshold = Math.max(prev?.height ?? 0, line.height, 8) * 1.7;
    if (prev && gap > threshold) flush();
    current.push(line.text);
    prev = line;
  }
  flush();
  return paragraphs;
}

/**
 * Best-effort text extraction: single-column reading order per page.
 * Layout, tables, and multi-column PDFs will come out as plain prose.
 */
export async function extractPdf(file: File): Promise<Block[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const data = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data });
  const doc = await loadingTask.promise;
  const blocks: Block[] = [];

  try {
    for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
      const page = await doc.getPage(pageNo);
      const content = await page.getTextContent();

      const lines: Line[] = [];
      let buffer: string[] = [];
      let lineStart: PdfTextItem | undefined;

      for (const item of content.items) {
        if (!isTextItem(item)) continue;
        lineStart ??= item;
        buffer.push(item.str);
        if (item.hasEOL) {
          lines.push({
            text: buffer.join(""),
            y: lineStart.transform[5] ?? 0,
            height: lineStart.height || 10,
          });
          buffer = [];
          lineStart = undefined;
        }
      }
      if (buffer.length && lineStart) {
        lines.push({ text: buffer.join(""), y: lineStart.transform[5] ?? 0, height: lineStart.height || 10 });
      }

      for (const text of linesToParagraphs(lines)) {
        blocks.push({ type: "paragraph", text });
      }
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return blocks;
}
