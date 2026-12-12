import { describe, expect, test } from "vitest";

import pageStyle from "../lib/modules/page-style";
import type { PaperName } from "../lib/constants/papers";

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
});
