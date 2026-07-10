/**
 * Regression check for the "unsupported number: -3.87e+22" pdfkit crash.
 * Renders a booklet whose content overflows across many pages so the
 * `fixed` page-number footer is re-measured on every page break — this is
 * what previously triggered the @react-pdf/renderer layout bug fixed in
 * src/lib/booklet/template.tsx (bottom-anchored -> top-anchored footer).
 *
 * Run with: npx tsx test-pdf.ts
 */
import path from "node:path";
import { pdf, Font } from "@react-pdf/renderer";
import { BookletDocument } from "./src/lib/booklet/template";

Font.registerHyphenationCallback((word) => [word]);
Font.register({
  family: "Spectral",
  fonts: [
    { src: path.join(__dirname, "public/fonts/Spectral-Regular.ttf") },
    { src: path.join(__dirname, "public/fonts/Spectral-Italic.ttf"), fontStyle: "italic" },
    { src: path.join(__dirname, "public/fonts/Spectral-SemiBold.ttf"), fontWeight: 600 },
  ],
});
Font.register({
  family: "Fira Sans",
  fonts: [
    { src: path.join(__dirname, "public/fonts/FiraSans-Regular.ttf") },
    { src: path.join(__dirname, "public/fonts/FiraSans-Italic.ttf"), fontStyle: "italic" },
    { src: path.join(__dirname, "public/fonts/FiraSans-SemiBold.ttf"), fontWeight: 600 },
  ],
});

const documents = [
  {
    id: "1",
    title: "Test Doc",
    blocks: Array(150).fill({
      type: "paragraph",
      text: "This is a very long paragraph that will wrap. ".repeat(20),
    }),
  },
];

const settings = {
  title: "Test",
  author: "Me",
  pageSize: "A4",
  fontTheme: "sans",
  includeCover: true,
  includeToc: true,
};

async function run() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- test settings are a partial stand-in for BookletSettings
    const doc = BookletDocument({ documents, settings } as any);
    const stream = await pdf(doc).toBuffer();
    console.log("Success:", stream.constructor.name);
  } catch (err) {
    console.error("Error output:", err instanceof Error ? err.stack : err);
    process.exitCode = 1;
  }
}

run();
