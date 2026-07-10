"use client";

import { ChevronDown, ChevronUp, FileText, FileType, Image as ImageIcon, Loader2, TriangleAlert, X } from "lucide-react";
import type { SourceKind } from "@/lib/types";
import type { SourceItem } from "@/lib/use-booklet";

const KIND_ICON: Record<SourceKind, typeof FileText> = {
  markdown: FileText,
  text: FileText,
  docx: FileType,
  pdf: FileType,
  image: ImageIcon,
};

const KIND_LABEL: Record<SourceKind, string> = {
  markdown: "Markdown",
  text: "Text",
  docx: "Word",
  pdf: "PDF",
  image: "Image",
};

interface SourceListProps {
  items: SourceItem[];
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}

export function SourceList({ items, onRemove, onMove }: SourceListProps) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, index) => {
        const Icon = item.doc ? KIND_ICON[item.doc.kind] : FileText;
        return (
          <li
            key={item.id}
            className="group flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2.5"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500">
              {item.status === "processing" ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : item.status === "error" ? (
                <TriangleAlert className="size-3.5 text-red-500" aria-hidden />
              ) : (
                <Icon className="size-3.5" aria-hidden />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-neutral-900">
                {item.doc?.title ?? item.fileName}
              </p>
              <p className="truncate text-xs text-neutral-500">
                {item.status === "processing"
                  ? "Reading…"
                  : item.status === "error"
                    ? item.error
                    : `${KIND_LABEL[item.doc?.kind ?? "text"]} · ${item.doc?.blocks.length ?? 0} blocks`}
              </p>
            </div>
            <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              <IconButton label="Move up" disabled={index === 0} onClick={() => onMove(item.id, -1)}>
                <ChevronUp className="size-3.5" aria-hidden />
              </IconButton>
              <IconButton label="Move down" disabled={index === items.length - 1} onClick={() => onMove(item.id, 1)}>
                <ChevronDown className="size-3.5" aria-hidden />
              </IconButton>
              <IconButton label={`Remove ${item.fileName}`} onClick={() => onRemove(item.id)}>
                <X className="size-3.5" aria-hidden />
              </IconButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-6 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900"
    >
      {children}
    </button>
  );
}
