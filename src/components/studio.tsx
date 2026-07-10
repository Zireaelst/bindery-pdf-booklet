"use client";

import { BookMarked, Download } from "lucide-react";
import { useBooklet } from "@/lib/use-booklet";
import { Dropzone } from "./dropzone";
import { PreviewPane } from "./preview-pane";
import { SettingsPanel } from "./settings-panel";
import { SourceList } from "./source-list";

export function Studio() {
  const booklet = useBooklet();
  const hasSources = booklet.items.length > 0;

  return (
    <div className="flex h-dvh flex-col bg-neutral-50">
      <header className="flex h-13 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4">
        <div className="flex items-center gap-2">
          <BookMarked className="size-4 text-neutral-900" aria-hidden />
          <h1 className="text-sm font-semibold tracking-tight text-neutral-900">Bindery</h1>
          <span className="mt-px text-[13px] text-neutral-400">— PDF booklet studio</span>
        </div>
        <button
          type="button"
          onClick={booklet.download}
          disabled={!booklet.previewUrl || booklet.isRendering}
          className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-700 disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <Download className="size-3.5" aria-hidden />
          Download PDF
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-90 shrink-0 flex-col gap-6 overflow-y-auto border-r border-neutral-200 bg-neutral-50 p-4">
          <section aria-label="Source files">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Chapters</h2>
              {hasSources && <Dropzone compact onFiles={booklet.addFiles} />}
            </div>
            {hasSources ? (
              <SourceList items={booklet.items} onRemove={booklet.removeItem} onMove={booklet.moveItem} />
            ) : (
              <Dropzone onFiles={booklet.addFiles} />
            )}
          </section>

          <section aria-label="Booklet settings">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">Booklet</h2>
            <SettingsPanel settings={booklet.settings} onChange={booklet.updateSettings} />
          </section>
        </aside>

        <main className="min-w-0 flex-1">
          <PreviewPane
            previewUrl={booklet.previewUrl}
            isRendering={booklet.isRendering}
            error={booklet.renderError}
            hasSources={hasSources}
          />
        </main>
      </div>
    </div>
  );
}
