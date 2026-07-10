import { createElement, type ReactElement } from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";
import type { BookletSettings, SourceDocument } from "@/lib/types";
import { registerFonts } from "./fonts";
import { BookletDocument, effectiveTitle } from "./template";

/**
 * Render the booklet to a Blob, entirely in the browser.
 * This module is heavy (react-pdf) — always load it via dynamic import.
 */
export async function generateBooklet(
  documents: SourceDocument[],
  settings: BookletSettings,
): Promise<{ blob: Blob; fileName: string }> {
  registerFonts();
  // Cast: BookletDocument renders a <Document>, but its own props aren't DocumentProps.
  const element = createElement(BookletDocument, { documents, settings }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(element).toBlob();
  const slug =
    effectiveTitle(documents, settings)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "booklet";
  return { blob, fileName: `${slug}.pdf` };
}
