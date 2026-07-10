# Bindery

Turn documents, notes, and images into a clean, printable PDF booklet — entirely in your browser.

Drop in PDF, DOCX, Markdown, plain-text, or image files; each becomes a chapter. Bindery extracts
the content, typesets it into a booklet (cover, table of contents, chapters, page numbers, PDF
outline bookmarks), shows a live preview of the real PDF, and lets you download it.

## Why this architecture

- **100% client-side.** Parsing (`pdfjs-dist`, `mammoth`, `marked`) and PDF generation
  (`@react-pdf/renderer`) all run in the browser. Files never leave your machine — genuinely
  local-first — and the app deploys to Vercel as a static Next.js site with zero configuration.
- **One block model.** Every input format is normalized to the same set of content blocks
  (`heading | paragraph | list | quote | code | image | divider`), so the booklet template only
  knows about blocks, never about file formats. Adding a format = adding one extractor.
- **Preview is the artifact.** The preview iframe shows the exact Blob you download — no
  approximation layer to drift out of sync.
- **Bundled fonts.** Spectral (serif) and Fira Sans (sans) TTFs are served from `/public/fonts`,
  so generation works offline.

## Structure

```
src/
├── app/                  # Next.js shell (static, single route)
├── components/           # UI: studio layout, dropzone, source list, settings, preview
└── lib/
    ├── types.ts          # Block model, SourceDocument, BookletSettings
    ├── use-booklet.ts    # State + debounced preview regeneration
    ├── extract/          # One extractor per format + dispatcher (index.ts)
    └── booklet/          # Fonts, react-pdf template, blob generation
```

## Development

```sh
pnpm install   # postinstall copies the pdf.js worker into public/
pnpm dev       # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm build
```

## Deploy

Push to a git repo and import into Vercel — no environment variables, no server functions.
The `postinstall` script handles the pdf.js worker on Vercel's build too.

## Known limitations (v1)

- **PDF extraction is text-only, best-effort.** Multi-column layouts and tables come out as plain
  prose; embedded images are not extracted.
- **Inline formatting is flattened.** Bold/italic/links inside paragraphs become plain text; the
  template controls all typography. (Markdown tables are flattened to text rows.)
- **TOC has no page numbers** (react-pdf renders in one pass); the generated PDF's outline
  bookmarks provide per-chapter navigation instead.

## Extension points

- New input format → add `src/lib/extract/<format>.ts` returning `Block[]`, register its
  extension in `src/lib/extract/index.ts`.
- New theme/page size → extend `FontTheme` / `PageSize` in `types.ts` and the maps in
  `booklet/fonts.ts` / `booklet/template.tsx`.
- Server-side parsing for huge files → move an extractor behind a Next.js route handler; the
  block model stays the same.
