"use client";

import { useEffect, useRef, useState } from "react";

const MIN_PAGE_WIDTH = 240;
const MAX_PAGE_WIDTH = 560;
const GUTTER = 64;

/**
 * Renders every page of a PDF blob URL to crisp canvases via pdf.js —
 * consistent across browsers and visually calmer than the native plugin viewer.
 */
export function PdfPages({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);

  // Track available width so pages re-render to fit on window/panel resize.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setContainerWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || containerWidth === null) return;

    let cancelled = false;
    let cleanup: (() => Promise<void>) | undefined;

    void (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ url });
      cleanup = () => loadingTask.destroy();
      const doc = await loadingTask.promise;
      if (cancelled) return;

      const cssWidth = Math.min(Math.max(containerWidth - GUTTER, MIN_PAGE_WIDTH), MAX_PAGE_WIDTH);
      const dpr = window.devicePixelRatio || 1;
      const fragment = document.createDocumentFragment();

      for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
        const page = await doc.getPage(pageNo);
        if (cancelled) return;

        const base = page.getViewport({ scale: 1 });
        const scale = cssWidth / base.width;
        const viewport = page.getViewport({ scale: scale * dpr });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${(viewport.height / viewport.width) * cssWidth}px`;
        canvas.className = "rounded-sm bg-white shadow-md";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `Booklet page ${pageNo}`);

        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        if (cancelled) return;
        fragment.appendChild(canvas);
        page.cleanup();
      }

      // Swap all pages at once to avoid flicker between renders.
      container.replaceChildren(fragment);
    })();

    return () => {
      cancelled = true;
      void cleanup?.();
    };
  }, [url, containerWidth]);

  return (
    <div className="h-full overflow-y-auto">
      <div ref={containerRef} className="mx-auto flex flex-col items-center gap-6 px-8 py-10" />
    </div>
  );
}
