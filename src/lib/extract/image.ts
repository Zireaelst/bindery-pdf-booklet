import type { Block } from "@/lib/types";

/** Formats @react-pdf/renderer can embed directly. Everything else is transcoded to PNG. */
const PDF_SAFE_TYPES = new Set(["image/png", "image/jpeg"]);

export interface ImageInfo {
  src: string;
  width: number;
  height: number;
}

/** Load a data/object URL and return its natural dimensions (undefined on failure). */
export function measureImage(src: string): Promise<{ width: number; height: number } | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

/** Re-encode an image as a PNG data URL via canvas (for WebP/GIF/etc.). */
async function transcodeToPng(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas.toDataURL("image/png");
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

/** Turn an image file into a PDF-embeddable data URL. */
export async function imageFileToDataUrl(file: File): Promise<string> {
  return PDF_SAFE_TYPES.has(file.type) ? readAsDataUrl(file) : transcodeToPng(file);
}

/** Extract a standalone image file into a single image block. */
export async function extractImage(file: File): Promise<Block[]> {
  const src = await imageFileToDataUrl(file);
  const dims = await measureImage(src);
  return [{ type: "image", src, ...dims }];
}

/** Fill in missing width/height on image blocks (mutates copies, returns new array). */
export async function measureImageBlocks(blocks: Block[]): Promise<Block[]> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.type !== "image" || block.width !== undefined) return block;
      const dims = await measureImage(block.src);
      return dims ? { ...block, ...dims } : block;
    }),
  );
}
