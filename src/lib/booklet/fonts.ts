import { Font } from "@react-pdf/renderer";
import type { FontTheme } from "@/lib/types";

export const FONT_FAMILY: Record<FontTheme, string> = {
  serif: "Spectral",
  sans: "Fira Sans",
};

export const MONO_FAMILY = "Courier"; // built-in PDF standard font

let registered = false;

/** Register bundled fonts once. Fonts are served from /public so the app works fully offline. */
export function registerFonts(): void {
  if (registered) return;
  registered = true;

  // No mid-word breaks: hyphenated titles look broken, and the booklet measure
  // is wide enough that justified body text reads fine without hyphenation.
  Font.registerHyphenationCallback((word) => [word]);

  Font.register({
    family: "Spectral",
    fonts: [
      { src: "/fonts/Spectral-Regular.ttf" },
      { src: "/fonts/Spectral-Italic.ttf", fontStyle: "italic" },
      { src: "/fonts/Spectral-SemiBold.ttf", fontWeight: 600 },
    ],
  });

  Font.register({
    family: "Fira Sans",
    fonts: [
      { src: "/fonts/FiraSans-Regular.ttf" },
      { src: "/fonts/FiraSans-Italic.ttf", fontStyle: "italic" },
      { src: "/fonts/FiraSans-SemiBold.ttf", fontWeight: 600 },
    ],
  });
}
