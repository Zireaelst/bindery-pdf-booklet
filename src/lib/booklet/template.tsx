import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Block, BookletSettings, PageSize, SourceDocument } from "@/lib/types";
import { FONT_FAMILY, MONO_FAMILY } from "./fonts";

// Page metrics in PDF points, per supported size.
const PAGE: Record<PageSize, { width: number; height: number; marginX: number; marginTop: number; marginBottom: number }> = {
  A4: { width: 595.28, height: 841.89, marginX: 72, marginTop: 64, marginBottom: 72 },
  A5: { width: 419.53, height: 595.28, marginX: 50, marginTop: 52, marginBottom: 60 },
  LETTER: { width: 612, height: 792, marginX: 72, marginTop: 64, marginBottom: 72 },
};

// Vertical offset (in points, from the page top) of the fixed page-number footer.
const PAGE_NUMBER_OFFSET = 26 + 13; // footer margin + approx. line height at 8.5pt

const INK = "#1a1a1a";
const MUTED = "#8a8a8a";
const RULE = "#d9d9d9";

interface BookletProps {
  documents: SourceDocument[];
  settings: BookletSettings;
}

export function effectiveTitle(documents: SourceDocument[], settings: BookletSettings): string {
  return settings.title.trim() || documents[0]?.title || "Untitled Booklet";
}

function makeStyles(settings: BookletSettings) {
  const family = FONT_FAMILY[settings.fontTheme];
  const serif = settings.fontTheme === "serif";
  const body = serif ? 10.5 : 9.5;

  return StyleSheet.create({
    page: {
      fontFamily: family,
      fontSize: body,
      color: INK,
      paddingHorizontal: PAGE[settings.pageSize].marginX,
      paddingTop: PAGE[settings.pageSize].marginTop,
      paddingBottom: PAGE[settings.pageSize].marginBottom,
      lineHeight: 1.55,
    },
    // `top` (not `bottom`) is deliberate: an absolutely-positioned `fixed` Text
    // anchored with `bottom` on a page whose content overflows to multiple pages
    // hits a layout-engine bug in @react-pdf/renderer 4.5.1 that emits a garbage
    // float for the node's position, which pdfkit then rejects with
    // "unsupported number: <huge float>". Anchoring from the top avoids that
    // codepath and renders at the same visual position.
    pageNumber: {
      position: "absolute",
      top: PAGE[settings.pageSize].height - PAGE_NUMBER_OFFSET,
      left: 0,
      right: 0,
      textAlign: "center",
      fontSize: 8.5,
      color: MUTED,
    },
    // Cover
    coverPage: { justifyContent: "center", alignItems: "center" },
    coverKicker: { fontSize: 9, letterSpacing: 3, color: MUTED, textTransform: "uppercase", marginBottom: 28 },
    coverTitle: { fontSize: serif ? 30 : 27, fontWeight: 600, textAlign: "center", lineHeight: 1.25 },
    coverRule: { width: 32, height: 1, backgroundColor: INK, marginVertical: 26 },
    coverAuthor: { fontSize: 11, color: INK },
    coverDate: { position: "absolute", bottom: 48, fontSize: 8.5, color: MUTED, letterSpacing: 1 },
    // Contents
    tocTitle: { fontSize: 18, fontWeight: 600, marginBottom: 24 },
    tocRow: { flexDirection: "row", marginBottom: 10, alignItems: "baseline" },
    tocNumber: { width: 28, fontSize: 9, color: MUTED },
    tocEntry: { fontSize: 11, flex: 1 },
    // Chapter
    chapterNumber: { fontSize: 9, letterSpacing: 3, color: MUTED, marginBottom: 10 },
    chapterTitle: { fontSize: serif ? 21 : 19, fontWeight: 600, lineHeight: 1.3, marginBottom: 6 },
    chapterRule: { height: 1, backgroundColor: RULE, marginTop: 12, marginBottom: 22 },
    // Blocks
    h2: { fontSize: body + 3.5, fontWeight: 600, marginTop: 14, marginBottom: 6 },
    h3: { fontSize: body + 1, fontWeight: 600, marginTop: 10, marginBottom: 4 },
    paragraph: { marginBottom: 8, textAlign: serif ? "justify" : "left" },
    listRow: { flexDirection: "row", marginBottom: 3, paddingLeft: 4 },
    listMarker: { width: 16, color: MUTED },
    listText: { flex: 1 },
    listWrap: { marginBottom: 8, marginTop: 2 },
    quote: {
      borderLeftWidth: 2,
      borderLeftColor: RULE,
      paddingLeft: 12,
      marginVertical: 8,
      fontStyle: "italic",
      color: "#444444",
    },
    code: {
      fontFamily: MONO_FAMILY,
      fontSize: body - 1.5,
      backgroundColor: "#f4f4f4",
      padding: 10,
      borderRadius: 3,
      marginVertical: 8,
      lineHeight: 1.4,
    },
    divider: { alignSelf: "center", width: 48, height: 1, backgroundColor: RULE, marginVertical: 16 },
    figure: { marginVertical: 12, alignItems: "center" },
    caption: { fontSize: 8.5, color: MUTED, marginTop: 6, textAlign: "center" },
  });
}

type Styles = ReturnType<typeof makeStyles>;

function BlockView({ block, styles, contentWidth }: { block: Block; styles: Styles; contentWidth: number }) {
  switch (block.type) {
    case "heading":
      return <Text style={block.level <= 2 ? styles.h2 : styles.h3}>{block.text}</Text>;
    case "paragraph":
      return <Text style={styles.paragraph}>{block.text}</Text>;
    case "list":
      return (
        <View style={styles.listWrap}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listRow}>
              <Text style={styles.listMarker}>{block.ordered ? `${i + 1}.` : "–"}</Text>
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>
      );
    case "quote":
      return <Text style={styles.quote}>{block.text}</Text>;
    case "code":
      return <Text style={styles.code}>{block.text}</Text>;
    case "divider":
      return <View style={styles.divider} />;
    case "image": {
      const ratio = block.width && block.height ? block.height / block.width : 0.66;
      const width = Math.min(block.width ?? contentWidth, contentWidth);
      return (
        <View style={styles.figure} wrap={false}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image, not a DOM <img>; has no alt prop */}
          <Image src={block.src} style={{ width, height: width * ratio }} />
          {block.alt ? <Text style={styles.caption}>{block.alt}</Text> : null}
        </View>
      );
    }
  }
}

export function BookletDocument({ documents, settings }: BookletProps) {
  const styles = makeStyles(settings);
  const metrics = PAGE[settings.pageSize];
  const contentWidth = metrics.width - metrics.marginX * 2;
  const title = effectiveTitle(documents, settings);
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const pageNumber = (
    <Text fixed style={styles.pageNumber} render={({ pageNumber: n }) => String(n)} />
  );

  return (
    <Document title={title} author={settings.author || undefined} creator="Bindery">
      {settings.includeCover && (
        <Page size={settings.pageSize} style={[styles.page, styles.coverPage]}>
          <Text style={styles.coverKicker}>Booklet</Text>
          <Text style={styles.coverTitle}>{title}</Text>
          <View style={styles.coverRule} />
          {settings.author.trim() ? <Text style={styles.coverAuthor}>{settings.author}</Text> : null}
          <Text style={styles.coverDate}>{date}</Text>
        </Page>
      )}

      {settings.includeToc && documents.length > 1 && (
        <Page size={settings.pageSize} style={styles.page}>
          <Text style={styles.tocTitle}>Contents</Text>
          {documents.map((doc, i) => (
            <View key={doc.id} style={styles.tocRow}>
              <Text style={styles.tocNumber}>{String(i + 1).padStart(2, "0")}</Text>
              <Text style={styles.tocEntry}>{doc.title}</Text>
            </View>
          ))}
          {pageNumber}
        </Page>
      )}

      {documents.map((doc, i) => (
        <Page key={doc.id} size={settings.pageSize} style={styles.page} bookmark={doc.title}>
          <Text style={styles.chapterNumber}>{String(i + 1).padStart(2, "0")}</Text>
          <Text style={styles.chapterTitle}>{doc.title}</Text>
          <View style={styles.chapterRule} />
          {doc.blocks.map((block, j) => (
            <BlockView key={j} block={block} styles={styles} contentWidth={contentWidth} />
          ))}
          {pageNumber}
        </Page>
      ))}
    </Document>
  );
}
