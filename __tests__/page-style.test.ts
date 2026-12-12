import { describe, expect, test } from "vitest";

import pageStyle from "../lib/modules/page-style";
import type { PaperName } from "../lib/constants/papers";
import type { PageSizeMm } from "../lib/types";

describe("pageStyle", () => {
  test("should write a sheet's size and margins", () => {
    expect(pageStyle("A4")).toBe(
      "@page{size:210mm 297mm;margin:12mm 12mm 10mm 12mm;}"
    );
    expect(pageStyle("A4-landscape")).toBe(
      "@page{size:297mm 210mm;margin:12mm 12mm 10mm 12mm;}"
    );
  });

  test("should write decimals without trailing zeros", () => {
    expect(pageStyle("card-cr80")).toBe(
      "@page{size:85.6mm 53.98mm;margin:3mm 3mm 3mm 3mm;}"
    );
  });

  test("should write a label as its own page", () => {
    expect(pageStyle("label-50x30")).toBe(
      "@page{size:50mm 30mm;margin:2mm 2mm 2mm 2mm;}"
    );
  });

  test("should take a roll's length, rounded to hundredths", () => {
    expect(pageStyle("receipt-80")).toBe(
      "@page{size:80mm 297mm;margin:3mm 4mm 3mm 4mm;}"
    );
    expect(pageStyle("receipt-80", { lengthMm: 143.456 })).toBe(
      "@page{size:80mm 143.46mm;margin:3mm 4mm 3mm 4mm;}"
    );
    expect(pageStyle("receipt-58", { lengthMm: 5000 })).toContain(
      "size:58mm 5000mm"
    );
  });

  test("should number the pages of a sheet in the bottom margin", () => {
    const style = pageStyle("A4", { pageNumbers: true });
    expect(style).toContain(
      '@bottom-right{content:"Sayfa " counter(page) " / " counter(pages);'
    );
    // Without the semicolon the margin declaration swallows the box and no number prints.
    expect(style).toContain("margin:12mm 12mm 10mm 12mm;@bottom-right{");
    expect(style.endsWith("}}")).toBe(true);
    expect(pageStyle("A5", { pageNumbers: false })).not.toContain("@bottom");
  });

  test("should read pageNumbers strictly", () => {
    expect(
      pageStyle("A4", { pageNumbers: "yes" as unknown as boolean })
    ).not.toContain("@bottom");
  });

  test("should head the continuation pages only", () => {
    const style = pageStyle("A4", {
      runningHead: 'Örnek "Oto" \\ Servis\n0216',
    });
    expect(style).toBe(
      "@page{size:210mm 297mm;margin:12mm 12mm 10mm 12mm;}" +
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
    expect(pageStyle("label-50x30", { edgeToEdge: true })).toBe(
      "@page{size:50mm 30mm;margin:0;}"
    );
    expect(pageStyle("A4", { edgeToEdge: true })).toBe(
      "@page{size:210mm 297mm;margin:0;}"
    );
    expect(pageStyle("receipt-80", { edgeToEdge: true, lengthMm: 120 })).toBe(
      "@page{size:80mm 120mm;margin:0;}"
    );
    expect(
      pageStyle("label-50x30", { edgeToEdge: "yes" as unknown as boolean })
    ).toBe("@page{size:50mm 30mm;margin:2mm 2mm 2mm 2mm;}");
  });

  test("should set the margins of a named paper, all at once or side by side", () => {
    expect(pageStyle("A4", { margins: 20 })).toBe(
      "@page{size:210mm 297mm;margin:20mm 20mm 20mm 20mm;}"
    );
    expect(
      pageStyle("A5", { margins: { top: 45, left: 0, right: 12.345 } })
    ).toBe("@page{size:148mm 210mm;margin:45mm 12.35mm 8mm 0mm;}");
    expect(
      pageStyle("receipt-80", { lengthMm: 100, margins: { bottom: 10 } })
    ).toBe("@page{size:80mm 100mm;margin:3mm 4mm 10mm 4mm;}");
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
    expect(pageStyle({ widthMm: 175.5, heightMm: 80 })).toBe(
      "@page{size:175.5mm 80mm;margin:0;}"
    );
    expect(pageStyle({ widthMm: 5000, heightMm: 0.1 })).toBe(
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
});
