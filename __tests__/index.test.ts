import { describe, expect, test } from "vitest";

import * as api from "../lib/index";

const EXPECTED_EXPORTS = [
  "DOC_CLASSES",
  "KEY_TAG_CUT",
  "LABEL_GAP_MM",
  "PAPERS",
  "pageStyle",
  "renderFooter",
  "renderLetterhead",
] as const;

describe("public entry point", () => {
  test("should expose exactly the documented surface", () => {
    expect(Object.keys(api).sort()).toEqual([...EXPECTED_EXPORTS].sort());
  });

  test("should work through the barrel", () => {
    expect(api.pageStyle("A5").split("@media screen")[0]).toBe(
      "@page{size:148mm 210mm;margin:10mm 9.7mm 8mm 10mm;}@media print{.hd-doc{margin-right:0.3mm}}"
    );
    expect(api.renderLetterhead({ name: "Örnek" })).toContain(
      `class="${api.DOC_CLASSES.letterheadName}">Örnek<`
    );
  });
});
