import { describe, expect, test } from "vitest";

import { KEY_TAG_CUT, LABEL_GAP_MM, PAPERS } from "../lib/constants/papers";

describe("PAPERS", () => {
  test("should size the sheets as ISO A4 and A5, upright and landscape", () => {
    expect([PAPERS.A4.widthMm, PAPERS.A4.heightMm]).toEqual([210, 297]);
    expect([
      PAPERS["A4-landscape"].widthMm,
      PAPERS["A4-landscape"].heightMm,
    ]).toEqual([297, 210]);
    expect([PAPERS.A5.widthMm, PAPERS.A5.heightMm]).toEqual([148, 210]);
    expect([
      PAPERS["A5-landscape"].widthMm,
      PAPERS["A5-landscape"].heightMm,
    ]).toEqual([210, 148]);
    expect(PAPERS.A4.marginsMm).toEqual({
      top: 12,
      right: 12,
      bottom: 10,
      left: 12,
    });
  });

  test("should keep 72 mm printable on an 80 mm roll and 48 mm on a 58 mm roll", () => {
    const printable = (name: "receipt-80" | "receipt-58"): number =>
      PAPERS[name].widthMm -
      PAPERS[name].marginsMm.left -
      PAPERS[name].marginsMm.right;
    expect(printable("receipt-80")).toBe(72);
    expect(printable("receipt-58")).toBe(48);
    expect(PAPERS["receipt-80"].kind).toBe("roll");
  });

  test("should size the CR80 card by ISO/IEC 7810 ID-1", () => {
    expect([PAPERS["card-cr80"].widthMm, PAPERS["card-cr80"].heightMm]).toEqual(
      [85.6, 53.98]
    );
    expect([
      PAPERS["card-cr80-portrait"].widthMm,
      PAPERS["card-cr80-portrait"].heightMm,
    ]).toEqual([53.98, 85.6]);
  });

  test("should name each label by its size and give it the label classes", () => {
    for (const [name, spec] of Object.entries(PAPERS)) {
      if (spec.kind !== "label") continue;
      expect(name).toBe(`label-${spec.widthMm}x${spec.heightMm}`);
      expect(spec.className).toBe(
        `hd-doc hd-doc--label hd-doc--label-${spec.widthMm}x${spec.heightMm}`
      );
    }
    expect(LABEL_GAP_MM).toBe(2);
    expect([
      PAPERS["label-35x70"].widthMm,
      PAPERS["label-35x70"].heightMm,
    ]).toEqual([35, 70]);
  });

  test("should give the key tag's die line on its own size", () => {
    expect(KEY_TAG_CUT).toEqual({
      widthMm: 35,
      heightMm: 70,
      chamferMm: 3,
      hole: { centerXMm: 17.5, centerYMm: 5, radiusMm: 2.5 },
    });
    expect(Object.isFrozen(KEY_TAG_CUT.hole)).toBe(true);
    expect(KEY_TAG_CUT.widthMm).toBe(PAPERS["label-35x70"].widthMm);
  });

  test("should give each paper the root class and its look", () => {
    expect(PAPERS.A4.className).toBe("hd-doc hd-doc--a4");
    expect(PAPERS["A5-landscape"].className).toBe("hd-doc hd-doc--a5");
    expect(PAPERS["receipt-58"].className).toBe("hd-doc hd-doc--receipt");
    expect(PAPERS["card-cr80"].className).toBe("hd-doc hd-doc--card");
  });

  test("should be frozen all the way down", () => {
    expect(Object.isFrozen(PAPERS)).toBe(true);
    for (const spec of Object.values(PAPERS)) {
      expect(Object.isFrozen(spec)).toBe(true);
      expect(Object.isFrozen(spec.marginsMm)).toBe(true);
    }
  });
});
