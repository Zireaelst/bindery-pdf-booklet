import { marked, type Token, type Tokens } from "marked";
import type { Block } from "@/lib/types";
import { measureImageBlocks } from "./image";

/** Flatten inline tokens to plain text (formatting is applied by the PDF template, not inline). */
function inlineText(tokens: Token[] | undefined, fallback = ""): string {
  if (!tokens) return fallback;
  return tokens
    .map((t) => {
      switch (t.type) {
        case "text":
        case "codespan":
          return t.text;
        case "strong":
        case "em":
        case "del":
        case "link":
          return inlineText((t as Tokens.Link).tokens, t.raw);
        case "image":
          return "";
        case "br":
          return "\n";
        default:
          return "raw" in t ? t.raw : "";
      }
    })
    .join("")
    .trim();
}

/** Pull image tokens out of a paragraph so they become standalone image blocks. */
function imagesIn(tokens: Token[] | undefined): Tokens.Image[] {
  return (tokens ?? []).filter((t): t is Tokens.Image => t.type === "image");
}

function clampLevel(depth: number): 1 | 2 | 3 {
  return Math.min(Math.max(depth, 1), 3) as 1 | 2 | 3;
}

function tokensToBlocks(tokens: Token[]): Block[] {
  const blocks: Block[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case "heading":
        blocks.push({ type: "heading", level: clampLevel(token.depth), text: inlineText(token.tokens, token.text) });
        break;
      case "paragraph": {
        for (const img of imagesIn(token.tokens)) {
          blocks.push({ type: "image", src: img.href, alt: img.text || undefined });
        }
        const text = inlineText(token.tokens, token.text);
        if (text) blocks.push({ type: "paragraph", text });
        break;
      }
      case "list": {
        const items = (token as Tokens.List).items.map((item) => inlineText(item.tokens, item.text));
        blocks.push({ type: "list", ordered: Boolean(token.ordered), items });
        break;
      }
      case "blockquote": {
        const text = inlineText(token.tokens, token.text);
        if (text) blocks.push({ type: "quote", text });
        break;
      }
      case "code":
        blocks.push({ type: "code", text: token.text });
        break;
      case "hr":
        blocks.push({ type: "divider" });
        break;
      case "table": {
        // Tables are flattened to text rows — good enough for prose booklets.
        const table = token as Tokens.Table;
        const rows = [table.header, ...table.rows].map((cells) =>
          cells.map((c) => inlineText(c.tokens, c.text)).join("  ·  "),
        );
        blocks.push({ type: "paragraph", text: rows.join("\n") });
        break;
      }
      default:
        break;
    }
  }

  return blocks;
}

export async function extractMarkdown(source: string): Promise<Block[]> {
  const blocks = tokensToBlocks(marked.lexer(source));
  return measureImageBlocks(blocks);
}
