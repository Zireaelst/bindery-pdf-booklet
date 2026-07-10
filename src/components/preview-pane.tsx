"use client";

import { BookOpen, Loader2 } from "lucide-react";
import { PdfPages } from "./pdf-pages";

interface PreviewPaneProps {
  previewUrl: string | null;
  isRendering: boolean;
  error: string | null;
  hasSources: boolean;
}

export function PreviewPane({ previewUrl, isRendering, error, hasSources }: PreviewPaneProps) {
  return (
    <div className="relative flex h-full flex-col bg-neutral-100">
      {previewUrl ? (
        <PdfPages url={previewUrl} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-white shadow-sm">
            {isRendering ? (
              <Loader2 className="size-5 animate-spin text-neutral-400" aria-hidden />
            ) : (
              <BookOpen className="size-5 text-neutral-400" aria-hidden />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-700">
              {error ? "Something went wrong" : isRendering ? "Composing your booklet…" : "No booklet yet"}
            </p>
            <p className="mx-auto mt-1 max-w-64 text-[13px] text-neutral-500">
              {error ?? (hasSources ? "The preview will appear here." : "Add files on the left to see a live preview.")}
            </p>
          </div>
        </div>
      )}

      {previewUrl && isRendering && (
        <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-neutral-600 shadow-sm">
          <Loader2 className="size-3 animate-spin" aria-hidden />
          Updating
        </div>
      )}
      {previewUrl && error && (
        <div className="absolute right-4 top-4 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 shadow-sm">
          {error}
        </div>
      )}
    </div>
  );
}
