"use client";

import type { BookletSettings, FontTheme, PageSize } from "@/lib/types";

interface SettingsPanelProps {
  settings: BookletSettings;
  onChange: (patch: Partial<BookletSettings>) => void;
}

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Title">
        <input
          type="text"
          value={settings.title}
          placeholder="Derived from first chapter"
          onChange={(e) => onChange({ title: e.target.value })}
          className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none"
        />
      </Field>

      <Field label="Author">
        <input
          type="text"
          value={settings.author}
          placeholder="Optional"
          onChange={(e) => onChange({ author: e.target.value })}
          className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none"
        />
      </Field>

      <Field label="Page size">
        <Segmented<PageSize>
          value={settings.pageSize}
          options={[
            { value: "A5", label: "A5" },
            { value: "A4", label: "A4" },
            { value: "LETTER", label: "Letter" },
          ]}
          onChange={(pageSize) => onChange({ pageSize })}
        />
      </Field>

      <Field label="Typeface">
        <Segmented<FontTheme>
          value={settings.fontTheme}
          options={[
            { value: "serif", label: "Serif" },
            { value: "sans", label: "Sans" },
          ]}
          onChange={(fontTheme) => onChange({ fontTheme })}
        />
      </Field>

      <div className="flex flex-col gap-2.5 pt-1">
        <Toggle
          label="Cover page"
          checked={settings.includeCover}
          onChange={(includeCover) => onChange({ includeCover })}
        />
        <Toggle
          label="Table of contents"
          checked={settings.includeToc}
          onChange={(includeToc) => onChange({ includeToc })}
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" className="flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-[5px] px-2 py-1 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-neutral-900 ${
            value === option.value
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-800"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 rounded-sm"
    >
      <span className="text-[13px] text-neutral-700">{label}</span>
      <span
        aria-hidden
        className={`relative h-[18px] w-8 rounded-full transition-colors ${checked ? "bg-neutral-900" : "bg-neutral-300"}`}
      >
        <span
          className={`absolute top-[2px] size-[14px] rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[16px]" : "translate-x-[2px]"
          }`}
        />
      </span>
    </button>
  );
}
