"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { extractFile } from "@/lib/extract";
import { DEFAULT_SETTINGS, type BookletSettings, type SourceDocument } from "@/lib/types";

export type SourceStatus = "processing" | "ready" | "error";

export interface SourceItem {
  id: string;
  fileName: string;
  status: SourceStatus;
  doc?: SourceDocument;
  error?: string;
}

const PREVIEW_DEBOUNCE_MS = 400;

export function useBooklet() {
  const [items, setItems] = useState<SourceItem[]>([]);
  const [settings, setSettings] = useState<BookletSettings>(DEFAULT_SETTINGS);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState("booklet.pdf");
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const renderGeneration = useRef(0);

  const documents = useMemo(
    () => items.flatMap((item) => (item.status === "ready" && item.doc ? [item.doc] : [])),
    [items],
  );

  const addFiles = useCallback((files: File[]) => {
    for (const file of files) {
      const id = crypto.randomUUID();
      setItems((prev) => [...prev, { id, fileName: file.name, status: "processing" }]);
      void extractFile(file)
        .then((doc) => {
          setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status: "ready", doc: { ...doc, id } } : item)),
          );
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : "Could not read this file";
          setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status: "error", error: message } : item)));
        });
    }
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const moveItem = useCallback((id: string, direction: -1 | 1) => {
    setItems((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const moved = next.splice(index, 1)[0];
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<BookletSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Regenerate the preview (debounced) whenever content or settings change.
  useEffect(() => {
    const generation = ++renderGeneration.current;

    const timer = setTimeout(
      () => {
        if (documents.length === 0) {
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return null;
          });
          setIsRendering(false);
          setRenderError(null);
          return;
        }
        setIsRendering(true);
        void (async () => {
          try {
            const { generateBooklet } = await import("@/lib/booklet/generate");
            const { blob, fileName } = await generateBooklet(documents, settings);
            if (renderGeneration.current !== generation) return;
            const url = URL.createObjectURL(blob);
            setPreviewUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
            setDownloadName(fileName);
            setRenderError(null);
          } catch (err: unknown) {
            if (renderGeneration.current !== generation) return;
            setRenderError(err instanceof Error ? err.message : "Failed to generate the booklet");
          } finally {
            if (renderGeneration.current === generation) setIsRendering(false);
          }
        })();
      },
      documents.length === 0 ? 0 : PREVIEW_DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [documents, settings]);

  const download = useCallback(() => {
    if (!previewUrl) return;
    const anchor = document.createElement("a");
    anchor.href = previewUrl;
    anchor.download = downloadName;
    anchor.click();
  }, [previewUrl, downloadName]);

  return {
    items,
    documents,
    settings,
    previewUrl,
    isRendering,
    renderError,
    addFiles,
    removeItem,
    moveItem,
    updateSettings,
    download,
  };
}
