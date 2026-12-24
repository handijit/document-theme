import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { describe, expect, test } from "vitest";

import { DOC_CLASSES } from "../lib/constants/doc-classes";
import { KEY_TAG_CUT, PAPERS } from "../lib/constants/papers";

// The stylesheet is the package's other half: these tests hold it to the class contract and to
// ui's tokens, the single source of every colour, face and spacing.
const CSS = readFileSync(
  new URL("../lib/styles.css", import.meta.url),
  "utf8"
).replace(/\/\*[\s\S]*?\*\//g, "");

const TOKENS = readFileSync(
  createRequire(import.meta.url).resolve("@handijitcom/ui/tokens.css"),
  "utf8"
);
// The first :root block holds the scales, faces, weights, spacing and radii: values no theme,
// surface or print rule redefines. Semantic colours (which flip in dark mode) live elsewhere.
const INVARIANT_TOKENS = new Set(
  [
    ...(/:root\s*\{([^}]*)\}/.exec(TOKENS)?.[1] ?? "").matchAll(
      /(--hd-[\w-]+)\s*:/g
    ),
  ].map((match) => match[1])
);

const OWN_PROPERTIES = new Set(
  [...CSS.matchAll(/(--hd-(?:doc|label)-[\w-]+)\s*:/g)].map((match) => match[1])
);

const PAPER_CLASSES = new Set(
  Object.values(PAPERS).flatMap(({ className }) => className.split(" "))
);
const CONTRACT = new Set<string>([
  ...Object.values(DOC_CLASSES),
  ...PAPER_CLASSES,
]);

const selectorClasses = new Set(
  [...CSS.matchAll(/\.([a-z][\w-]*)(?=[^{}]*\{)/g)].map((match) => match[1])
);

describe("styles.css", () => {
  test("should print every heading in capitals, whatever the template writes", () => {
    for (const heading of [
      DOC_CLASSES.letterheadTitle,
      DOC_CLASSES.letterheadSubtitle,
      DOC_CLASSES.section,
    ])
      expect(
        new RegExp(`\\.${heading} \\{[^}]*text-transform: uppercase;`).test(CSS)
      ).toBe(true);
  });

  test("should read ui's tokens", () => {
    expect(INVARIANT_TOKENS.has("--hd-cobalt-600")).toBe(true);
    expect(INVARIANT_TOKENS.has("--hd-font-body")).toBe(true);
    expect(INVARIANT_TOKENS.has("--hd-text")).toBe(false);
  });

  test("should style every class of DOC_CLASSES", () => {
    for (const name of Object.values(DOC_CLASSES)) {
      expect(selectorClasses).toContain(name);
    }
  });

  test("should style no class outside the contract", () => {
    for (const name of selectorClasses) expect(CONTRACT).toContain(name);
  });

  test("should take every value from ui's theme-independent tokens", () => {
    const used = [...CSS.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
    expect(used.length).toBeGreaterThan(50);
    for (const name of used) {
      expect(
        OWN_PROPERTIES.has(name) || INVARIANT_TOKENS.has(name),
        `${name} is neither the sheet's own nor a theme-independent ui token`
      ).toBe(true);
    }
  });

  test("should write no colour of its own", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(CSS).not.toMatch(/\b(?:rgb|rgba|hsl|hsla|oklch|color-mix)\(/i);
  });

  test("should paint only the paper, the dark bars, the accent head row and the guides", () => {
    const backgrounds = [
      ...CSS.matchAll(/background(?:-color|-image)?:\s*([^;]+);/g),
    ].map((match) => (match[1] ?? "").split("(")[0]?.trim());
    expect([...new Set(backgrounds)].sort()).toEqual(
      ["none", "repeating-linear-gradient", "url", "var"].sort()
    );
    const variables = new Set(
      [...CSS.matchAll(/background(?:-color)?:\s*var\((--[\w-]+)\)/g)].map(
        (match) => match[1]
      )
    );
    expect([...variables].sort()).toEqual(
      ["--hd-doc-accent", "--hd-doc-ink", "--hd-doc-paper"].sort()
    );
  });

  test("should size each label to its paper's printable area", () => {
    for (const spec of Object.values(PAPERS)) {
      if (spec.kind !== "label") continue;
      const { top, right, bottom, left } = spec.marginsMm;
      const modifier = spec.className.split(" ").at(-1);
      const block = new RegExp(`\\.${modifier}\\s*\\{([^}]*)\\}`).exec(
        CSS
      )?.[1];
      expect(block).toContain(
        `--hd-label-width: ${spec.widthMm - left - right}mm;`
      );
      expect(block).toContain(
        `--hd-label-height: ${spec.heightMm - top - bottom}mm;`
      );
    }
  });

  test("should keep a section's heading whole, and with what follows it", () => {
    const rule = /\.hd-section\s*\{([^}]*)\}/.exec(CSS)?.[1];
    expect(rule).toContain("break-inside: avoid;");
    expect(rule).toContain("break-after: avoid;");
  });

  test("should stand field boxes two to a row on a roll", () => {
    expect(CSS).toMatch(
      /\.hd-doc--receipt \.hd-boxes\s*\{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/
    );
    expect(CSS).toMatch(
      /\.hd-doc--receipt :is\(\.hd-field--3, \.hd-field--4\)\s*\{\s*grid-column: span 2;/
    );
  });

  test("should keep receipts and labels black only", () => {
    const mono =
      /\.hd-doc--mono,\s*\.hd-doc--receipt,\s*\.hd-doc--label\s*\{([^}]*)\}/.exec(
        CSS
      )?.[1];
    for (const role of ["accent", "muted"]) {
      expect(mono).toContain(`--hd-doc-${role}: black;`);
    }
    expect(CSS).toMatch(/--hd-doc-ink: black;/);
  });

  test("should draw the key tag's die line from KEY_TAG_CUT", () => {
    const { widthMm, heightMm, chamferMm: c, hole } = KEY_TAG_CUT;
    const guide = /\.hd-keytag--guide::after\s*\{([^}]*)\}/.exec(CSS)?.[1];
    expect(guide).toContain(`viewBox='0 0 ${widthMm} ${heightMm}'`);
    expect(guide).toContain(
      `d='M${c} 0H${widthMm - c}L${widthMm} ${c}V${heightMm - c}L${widthMm - c} ${heightMm}H${c}L0 ${heightMm - c}V${c}Z'`
    );
    expect(guide).toContain(
      `cx='${hole.centerXMm}' cy='${hole.centerYMm}' r='${hole.radiusMm}'`
    );
    expect(guide).toContain("inset: -2mm;");
  });
});

// 1.6 (the owner, 16 Dec 2026): a logo of any shape fits a fixed box on every paper.
describe("the letterhead's logo box", () => {
  const rulesOf = (selector: string): string =>
    [...CSS.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(([, head = ""]) =>
        head
          .split(",")
          .map((part) => part.trim())
          .includes(selector)
      )
      .map(([, , body = ""]) => body)
      .join(";");

  test("keeps the ratio, never crops, never upscales, keeps transparency", () => {
    const base = rulesOf(".hd-doc .hd-letterhead__logo");
    expect(base).toMatch(/object-fit:\s*contain/);
    expect(base).toMatch(/width:\s*auto/);
    expect(base).toMatch(/height:\s*auto/);
    expect(base).not.toMatch(/(?:^|;)\s*(?:min-width|min-height|background)/);
    expect(base).not.toMatch(/object-fit:\s*(?:cover|fill)/);
  });

  test.each([
    [".hd-doc .hd-letterhead__logo", "45mm", "12mm"],
    [".hd-doc--a5 .hd-letterhead__logo", "30mm", "10mm"],
    [".hd-doc--receipt .hd-letterhead__logo", "40mm", "14mm"],
    [".hd-doc--card .hd-letterhead__logo", "30mm", "9mm"],
    [".hd-doc--label .hd-letterhead__logo", "22mm", "7mm"],
  ])("%s is at most %s × %s", (selector, width, height) => {
    const rules = rulesOf(selector);
    expect(rules).toMatch(new RegExp(`max-width:\\s*${width}`));
    expect(rules).toMatch(new RegExp(`max-height:\\s*${height}`));
  });

  // 1.6.1, from oto-servis: `.hd-doc img { max-width: 100% }` beat the logo's 45 mm on A4.
  test("the logo's box is at least as specific as the sheet's image rule, and comes after it", () => {
    const at = (selector: string): number =>
      [...CSS.matchAll(/([^{}]+)\{/g)].findIndex(([, head = ""]) =>
        head
          .split(",")
          .map((part) => part.trim())
          .includes(selector)
      );
    expect(at(".hd-doc img")).toBeGreaterThanOrEqual(0);
    expect(at(".hd-doc .hd-letterhead__logo")).toBeGreaterThan(
      at(".hd-doc img")
    );
    expect(rulesOf(".hd-letterhead__logo")).toBe("");
  });

  test("on a label the logo stands above the name, the title under them", () => {
    expect(rulesOf(".hd-doc--label .hd-letterhead")).toMatch(
      /flex-direction:\s*column/
    );
    expect(rulesOf(".hd-doc--label .hd-letterhead__document")).toMatch(
      /text-align:\s*left/
    );
  });
});
