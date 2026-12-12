import { describe, expect, expectTypeOf, test } from "vitest";

import {
  DOC_CLASSES,
  PAPERS,
  pageStyle,
  renderFooter,
  renderLetterhead,
} from "../lib/index";
import type { DocumentCompany, PaperName, PaperSpec } from "../lib/index";

describe("type surface", () => {
  test("should return strings", () => {
    expectTypeOf(pageStyle("A4")).toEqualTypeOf<string>();
    expectTypeOf(renderLetterhead({ name: "A" })).toEqualTypeOf<string>();
    expectTypeOf(renderFooter({ name: "A" })).toEqualTypeOf<string>();
  });

  test("should key the papers by name and keep the class names literal", () => {
    expectTypeOf(PAPERS).toEqualTypeOf<
      Readonly<Record<PaperName, PaperSpec>>
    >();
    expectTypeOf(DOC_CLASSES.table).toEqualTypeOf<"hd-table">();
  });

  test("should require a company name and a known paper", () => {
    // @ts-expect-error the name is required
    const nameless: DocumentCompany = { legalName: "A" };
    expect(() => renderLetterhead(nameless)).toThrow(TypeError);
    // @ts-expect-error not a paper of the theme
    expect(() => pageStyle("Letter")).toThrow(RangeError);
  });
});
