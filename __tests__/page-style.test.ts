import { describe, expect, test } from "vitest";

import pageStyle from "../lib/modules/page-style";
import type { PaperName } from "../lib/constants/papers";
import type { PageSizeMm } from "../lib/types";

/** What the document gives back of the page's own width (1.8). */
const ROOM = "@media print{.hd-doc{margin-right:0.3mm}}";

/** The printed part of a page's rules: everything before the screen's sheet (1.5). */
const print = (...args: Parameters<typeof pageStyle>): string =>
  (pageStyle(...args).split("@media screen")[0] as string).replace(ROOM, "");

describe("pageStyle", () => {
  test("should write a sheet's size and margins", () => {
    expect(print("A4")).toBe(
      "@page{size:210mm 297mm;margin:12mm 11.7mm 10mm 12mm;}"
    );
    expect(print("A4-landscape")).toBe(
      "@page{size:297mm 210mm;margin:12mm 11.7mm 10mm 12mm;}"
    );
  });

  test("should keep room at the right for the last line, and the text's width", () => {
    // Every paper with a margin: the page 0.3 mm wider, the document 0.3 mm narrower.
    expect(pageStyle("A4")).toContain(
      `margin:12mm 11.7mm 10mm 12mm;}${ROOM}@media screen`
    );
    expect(pageStyle("A4", { margins: { right: 0.3 } })).toContain(
      `margin:12mm 0mm 10mm 12mm;}${ROOM}`
    );
    // No margin to take it from: the page ends at the paper's edge.
    for (const style of [
      pageStyle("A4", { margins: { right: 0 } }),
      pageStyle("A4", { edgeToEdge: true }),
      pageStyle({ widthMm: 100, heightMm: 50 }),
    ])
      expect(style).not.toContain("@media print");
  });

  test("should write decimals without trailing zeros", () => {
    expect(print("card-cr80")).toBe(
      "@page{size:85.6mm 53.98mm;margin:3mm 2.7mm 3mm 3mm;}"
    );
  });

  test("should write a label as its own page", () => {
    expect(print("label-50x30")).toBe(
      "@page{size:50mm 30mm;margin:2mm 1.7mm 2mm 2mm;}"
    );
  });

  test("should take a roll's length, rounded to hundredths", () => {
    expect(print("receipt-80")).toBe(
      "@page{size:80mm 297mm;margin:3mm 3.7mm 3mm 4mm;}"
    );
    expect(print("receipt-80", { lengthMm: 143.456 })).toBe(
      "@page{size:80mm 143.46mm;margin:3mm 3.7mm 3mm 4mm;}"
    );
    expect(print("receipt-58", { lengthMm: 5000 })).toContain(
      "size:58mm 5000mm"
    );
  });

  test("should number the pages of a sheet in the bottom margin", () => {
    const style = print("A4", { pageNumbers: true });
    expect(style).toContain(
      '@bottom-right{content:"Sayfa " counter(page) " / " counter(pages);'
    );
    // Without the semicolon the margin declaration swallows the box and no number prints.
    expect(style).toContain("margin:12mm 11.7mm 10mm 12mm;@bottom-right{");
    expect(style.endsWith("}}")).toBe(true);
    expect(print("A5", { pageNumbers: false })).not.toContain("@bottom");
  });

  test("should read pageNumbers strictly", () => {
    expect(
      print("A4", { pageNumbers: "yes" as unknown as boolean })
    ).not.toContain("@bottom");
  });

  test("should head the continuation pages only", () => {
    const style = print("A4", {
      runningHead: 'Örnek "Oto" \\ Servis\n0216',
    });
    expect(style).toBe(
      "@page{size:210mm 297mm;margin:12mm 11.7mm 10mm 12mm;}" +
        '@page{@top-right{content:"Örnek \\"Oto\\" \\\\ Servis 0216";font-family:var(--hd-font-mono);font-size:5.6pt;font-weight:500;letter-spacing:.1em;color:black;vertical-align:bottom;padding-bottom:3mm}}' +
        "@page:first{@top-right{content:none}}"
    );
  });

  test("should take a running head on a sheet, as text", () => {
    expect(() => pageStyle("receipt-80", { runningHead: "A" })).toThrow(
      "only a sheet has continuation pages; receipt-80 is a roll"
    );
    expect(() =>
      pageStyle("A4", { runningHead: 1 as unknown as string })
    ).toThrow("pageStyle: runningHead must be a string, received number");
  });

  test("should reject an unknown paper", () => {
    expect(() => pageStyle("Letter" as PaperName)).toThrow(RangeError);
    expect(() => pageStyle("toString" as PaperName)).toThrow(
      'unknown paper "toString"'
    );
    expect(() => pageStyle(42 as unknown as PaperName)).toThrow(RangeError);
  });

  test("should take a length for a roll only", () => {
    expect(() => pageStyle("A4", { lengthMm: 100 })).toThrow(
      "lengthMm is the length of a receipt roll; A4 has its own"
    );
  });

  test.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 5000.01, "100"])(
    "should reject the roll length %s",
    (lengthMm) => {
      expect(() =>
        pageStyle("receipt-80", { lengthMm: lengthMm as number })
      ).toThrow(RangeError);
    }
  );

  test("should number the pages of a sheet only", () => {
    expect(() => pageStyle("receipt-80", { pageNumbers: true })).toThrow(
      "only a sheet has numbered pages; receipt-80 is a roll"
    );
    expect(() => pageStyle("label-40x30", { pageNumbers: true })).toThrow(
      RangeError
    );
  });

  test("should lay a named paper out edge to edge", () => {
    expect(print("label-50x30", { edgeToEdge: true })).toBe(
      "@page{size:50mm 30mm;margin:0;}"
    );
    expect(print("A4", { edgeToEdge: true })).toBe(
      "@page{size:210mm 297mm;margin:0;}"
    );
    expect(print("receipt-80", { edgeToEdge: true, lengthMm: 120 })).toBe(
      "@page{size:80mm 120mm;margin:0;}"
    );
    expect(
      print("label-50x30", { edgeToEdge: "yes" as unknown as boolean })
    ).toBe("@page{size:50mm 30mm;margin:2mm 1.7mm 2mm 2mm;}");
  });

  test("should set the margins of a named paper, all at once or side by side", () => {
    expect(print("A4", { margins: 20 })).toBe(
      "@page{size:210mm 297mm;margin:20mm 19.7mm 20mm 20mm;}"
    );
    expect(print("A5", { margins: { top: 45, left: 0, right: 12.35 } })).toBe(
      "@page{size:148mm 210mm;margin:45mm 12.05mm 8mm 0mm;}"
    );
    expect(
      print("receipt-80", { lengthMm: 100, margins: { bottom: 10 } })
    ).toBe("@page{size:80mm 100mm;margin:3mm 3.7mm 10mm 4mm;}");
    expect(pageStyle("A4", { margins: {}, pageNumbers: true })).toBe(
      pageStyle("A4", { pageNumbers: true })
    );
  });

  test("should refuse margins that are no lengths, leave no room, or meet an edge-to-edge page", () => {
    for (const margins of ["10", null])
      expect(() =>
        pageStyle("A4", { margins: margins as unknown as number })
      ).toThrow(
        new TypeError(
          "pageStyle: margins must be a number or { top, right, bottom, left }"
        )
      );
    expect(() => pageStyle("A4", { margins: -1 })).toThrow(
      "pageStyle: the top margin must be a length in millimetres, received -1"
    );
    expect(() =>
      pageStyle("A4", { margins: { left: Number.POSITIVE_INFINITY } })
    ).toThrow("the left margin must be a length");
    expect(() =>
      pageStyle("A4", { margins: { left: 105, right: 105 } })
    ).toThrow("pageStyle: the margins leave no room on A4");
    expect(() =>
      pageStyle("receipt-58", { lengthMm: 6, margins: { top: 3 } })
    ).toThrow(RangeError);
    expect(() => pageStyle("A4", { edgeToEdge: true, margins: 5 })).toThrow(
      "pageStyle: an edge-to-edge page has no margins to set"
    );
    expect(() =>
      pageStyle({ widthMm: 100, heightMm: 50 }, { margins: 5 })
    ).toThrow(RangeError);
  });

  test("should take any size, edge to edge", () => {
    expect(print({ widthMm: 175.5, heightMm: 80 })).toBe(
      "@page{size:175.5mm 80mm;margin:0;}"
    );
    expect(print({ widthMm: 5000, heightMm: 0.1 })).toBe(
      "@page{size:5000mm 0.1mm;margin:0;}"
    );
  });

  test.each([
    { widthMm: 0, heightMm: 30 },
    { widthMm: 50, heightMm: -1 },
    { widthMm: Number.NaN, heightMm: 30 },
    { widthMm: 50, heightMm: 5000.01 },
    { widthMm: "50", heightMm: 30 },
    { widthMm: 50 },
    [],
  ])("should reject the custom size %j", (size) => {
    expect(() => pageStyle(size as unknown as PageSizeMm)).toThrow(
      /^pageStyle: a custom size needs widthMm and heightMm/
    );
  });

  test("should refuse roll and sheet options on a custom size", () => {
    const size = { widthMm: 62, heightMm: 29 };
    expect(() => pageStyle(size, { lengthMm: 100 })).toThrow(
      "lengthMm is the length of a receipt roll; 62mm × 29mm has its own"
    );
    expect(() => pageStyle(size, { pageNumbers: true })).toThrow(
      "only a sheet has numbered pages; 62mm × 29mm is a custom size"
    );
    expect(() => pageStyle(size, { runningHead: "A" })).toThrow(
      "only a sheet has continuation pages; 62mm × 29mm is a custom size"
    );
    expect(() => pageStyle(null as unknown as PageSizeMm)).toThrow(
      'unknown paper "null"'
    );
  });

  test("should leave no margin box on an edge-to-edge sheet", () => {
    expect(() =>
      pageStyle("A4", { edgeToEdge: true, pageNumbers: true })
    ).toThrow(
      "pageStyle: an edge-to-edge page has no margin for page numbers or a running head"
    );
    expect(() =>
      pageStyle("A4", { edgeToEdge: true, runningHead: "A" })
    ).toThrow(RangeError);
  });

  test("should draw the paper as a sheet on a screen, and leave print untouched (1.5)", () => {
    const rules = pageStyle("A5");
    const [printed, screen] = rules.split("@media screen");
    expect(printed).toBe(
      `@page{size:148mm 210mm;margin:10mm 9.7mm 8mm 10mm;}${ROOM}`
    );
    expect(printed).not.toMatch(/box-shadow|background|width:/u);
    expect(`@media screen${String(screen)}`).toBe(
      "@media screen{html{background:var(--hd-ink-200);padding:6mm 0}.hd-doc{width:148mm;min-height:210mm;padding:10mm 10mm 8mm 10mm;margin:0 auto;box-shadow:0 0.5mm 3mm color-mix(in srgb,var(--hd-ink-900) 22%,transparent)}.hd-sheet:has(+ .hd-sheet){min-height:calc(210mm - 10mm - 8mm)}.hd-sheet + .hd-sheet{margin:8mm -10mm 0 -10mm;padding:10mm 10mm 0 10mm;border-top:6mm solid var(--hd-ink-200)}}"
    );
    expect(rules.split("@media print")).toHaveLength(2);
    // The sheet follows the page: its own margins, a roll's length, an edge-to-edge page.
    expect(pageStyle("A4", { margins: 20 })).toContain(
      "padding:20mm 20mm 20mm 20mm"
    );
    expect(pageStyle("receipt-80", { lengthMm: 120 })).toContain(
      "width:80mm;min-height:120mm"
    );
    expect(pageStyle("A4", { edgeToEdge: true })).toContain(
      "padding:0mm 0mm 0mm 0mm;"
    );
  });
});
