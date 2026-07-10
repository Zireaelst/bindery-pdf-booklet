"use client";

import { useRef, useState } from "react";
import { Plus, Upload } from "lucide-react";
import { ACCEPTED_EXTENSIONS } from "@/lib/extract";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  compact?: boolean;
}

export function Dropzone({ onFiles, compact = false }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (list: FileList | null) => {
    if (list && list.length > 0) onFiles(Array.from(list));
    if (inputRef.current) inputRef.current.value = "";
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      multiple
      accept={ACCEPTED_EXTENSIONS.join(",")}
      className="sr-only"
      onChange={(e) => handleFiles(e.target.files)}
    />
  );

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <Plus className="size-3.5" aria-hidden />
          Add files
        </button>
        {input}
      </>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload files"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
        isDragging
          ? "border-neutral-900 bg-neutral-50"
          : "border-neutral-300 bg-white hover:border-neutral-400"
      }`}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-neutral-100">
        <Upload className="size-4 text-neutral-500" aria-hidden />
      </div>
      <div>
        <p className="text-sm font-medium text-neutral-900">Drop files here</p>
        <p className="mt-1 text-[13px] text-neutral-500">
          or <span className="underline underline-offset-2">browse</span> — PDF, DOCX, Markdown, text, images
        </p>
      </div>
      {input}
    </div>
  );
}
