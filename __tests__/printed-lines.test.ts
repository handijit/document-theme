// The four sides of a table or a box print alike: read from the PDF the print engine makes.
import { chromium } from "@playwright/test";
import type { Browser, Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { PAPERS } from "../lib/constants/papers";
import type { PaperName } from "../lib/constants/papers";
import pageStyle from "../lib/modules/page-style";
import { launch, THEME_CSS } from "./support/browser";
import { printedLines } from "./support/printed-lines";

const rows = (count: number): string =>
  '<tr><td>Ürün</td><td class="num">1,00</td></tr>'.repeat(count);
const framed = (content: string): string =>
  `<table class="hd-page"><tbody><tr><td class="hd-page__body">${content}</td></tr></tbody></table>`;
const totals = `<table class="hd-totals" style="width:100%"><tbody>${rows(2)}</tbody></table>`;
const BLOCKS: Readonly<Record<string, string>> = {
  "a table": `<table class="hd-table" style="border:var(--hd-doc-line) solid">${rows(2)}</table>`,
  totals,
  "a framed table": framed(totals),
  boxes:
    '<div class="hd-boxes hd-boxes--3"><div class="hd-field hd-field--3">A</div><div class="hd-field">B</div><div class="hd-field">C</div><div class="hd-field">D</div></div>',
  "a row of one box": `<div class="hd-boxes"><div class="hd-field hd-field--4">A</div></div>`,
  "a box alone": '<div class="hd-field hd-field--key">Masa 4</div>',
  "a box alone under boxes":
    '<div class="hd-boxes"><div class="hd-field hd-field--4">A</div></div><div class="hd-field">B</div>',
  "a box alone in a frame": framed('<div class="hd-field">A</div>'),
  "a dashed box":
    '<div style="height:8mm;border:var(--hd-doc-line) dashed"></div>',
};
const NAMES = Object.keys(PAPERS) as PaperName[];

let browser: Browser;
let page: Page;
beforeAll(async () => {
  browser = await launch(chromium);
  page = await browser.newPage();
}, 60_000);
afterAll(() => browser.close());

const print = async (
  paper: PaperName,
  body: string,
  style = pageStyle(paper)
): Promise<Buffer> => {
  await page.setContent(
    `<!doctype html><style>${THEME_CSS}${style}</style><body class="hd-doc ${PAPERS[paper].className}">${body}</body>`
  );
  return page.pdf({ preferCSSPageSize: true, printBackground: true });
};

describe("the outer lines on paper", () => {
  test.each(NAMES)(
    "%s: the right line is as thick as the left",
    async (paper) => {
      for (const [name, block] of Object.entries(BLOCKS)) {
        const lines = printedLines(await print(paper, block));
        expect(lines.length, name).toBeGreaterThan(0);
        for (const { left, right } of lines) {
          expect(left, `${name}, left`).toBeCloseTo(0.265, 1);
          expect(right, `${name}, right`).toBeCloseTo(left, 2);
        }
      }
    },
    60_000
  );

  test.each(["A4", "A4-landscape", "A5", "A5-landscape"] as const)(
    "%s: on every page of a long table, the last one too",
    async (paper) => {
      const long = `<table class="hd-table">${rows(150)}</table>`;
      for (const block of [long, framed(long)]) {
        const lines = printedLines(await print(paper, block));
        expect(lines.length).toBeGreaterThan(2);
        for (const { left, right } of lines) {
          expect(left).toBeCloseTo(0.265, 1);
          expect(right).toBeCloseTo(left, 2);
        }
      }
    },
    60_000
  );

  test("should see a cut line: the page rule before 1.8", async () => {
    const [lines] = printedLines(
      await print(
        "A4",
        BLOCKS["a table"] as string,
        "@page{size:210mm 297mm;margin:12mm 12mm 10mm 12mm}"
      )
    );
    expect(lines?.left).toBeCloseTo(0.265, 1);
    expect(lines?.right).toBeLessThan(0.05);
  });

  test("should keep the text's width: no line breaks anew", async () => {
    const width = async (style: string): Promise<number> => {
      await print("receipt-80", "<p id=w>Metin</p>", style);
      await page.emulateMedia({ media: "print" });
      // The page's width as print lays it out: the paper less the rule's own margins.
      const right = Number(/margin:3mm ([\d.]+)mm/.exec(style)?.[1]);
      await page.setViewportSize({ width: 800, height: 600 });
      await page.addStyleTag({
        content: `html{width:${80 - 4 - right}mm}`,
      });
      return page.evaluate(
        () => document.querySelector("#w")?.getBoundingClientRect().width ?? 0
      );
    };
    expect(await width(pageStyle("receipt-80"))).toBeCloseTo(
      await width("@page{size:80mm 297mm;margin:3mm 4mm 3mm 4mm}"),
      1
    );
  });
});
