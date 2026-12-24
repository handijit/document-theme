// The room over a note and under the boxes, as the browser lays them out.
import { chromium } from "@playwright/test";
import type { Browser, Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { launch, THEME_CSS } from "./support/browser";

let browser: Browser;
let page: Page;
beforeAll(async () => {
  browser = await launch(chromium);
  page = await browser.newPage();
}, 60_000);
afterAll(() => browser.close());

const BOX = '<div class="hd-field">A</div>';
const BOXES = `<div class="hd-boxes">${BOX}${BOX}</div>`;
const TABLE = '<table class="hd-table"><tr><td>1</td></tr></table>';
const TOTALS = '<table class="hd-totals"><tr><td>1</td></tr></table>';

/** The room between the first block and the marked one, in millimetres. */
const roomOver = async (paper: string, html: string): Promise<number> => {
  await page.setContent(
    `<!doctype html><style>${THEME_CSS}</style><body class="hd-doc hd-doc--${paper}">${html}</body>`
  );
  const gap = await page.evaluate(() => {
    const [first, second] = [...document.body.children] as [Element, Element];
    return (
      second.getBoundingClientRect().top - first.getBoundingClientRect().bottom
    );
  });
  return (gap * 25.4) / 96;
};

describe("the room between blocks", () => {
  test.each([
    ["a table", TABLE],
    ["the totals", TOTALS],
    ["a paragraph", "<p>Metin</p>"],
  ])("should stand a note off %s", async (_, before) => {
    for (const paper of ["a4", "receipt"])
      for (const note of [
        '<p class="hd-note">Not</p>',
        '<div class="hd-note">Not</div>',
      ])
        expect(await roomOver(paper, before + note)).toBeCloseTo(2, 0);
  });

  test("should keep a note level with the totals beside it", async () => {
    await roomOver(
      "a4",
      `<div class="hd-summary"><p class="hd-note">Not</p>${TOTALS}</div><p></p>`
    );
    const [note, totals] = await page.evaluate(() =>
      [".hd-note", ".hd-totals"].map(
        (name) => document.querySelector(name)?.getBoundingClientRect().top
      )
    );
    expect(note).toBeCloseTo(totals ?? 0, 0);
  });

  test.each([
    ["a line", '<p class="hd-muted">24.12.2026</p>'],
    ["a note", '<p class="hd-note">Not</p>'],
    ["a table", TABLE],
    ["the totals", TOTALS],
  ])("should stand %s off the boxes on a roll", async (_, after) => {
    for (const before of [BOX, BOXES]) {
      const room = await roomOver("receipt", before + after);
      expect(room).toBeGreaterThan(1.5);
      expect(room).toBeLessThan(2.1);
    }
  });

  test("should keep the line boxes share", async () => {
    // One line's thickness over the box before: they are drawn over each other.
    for (const paper of ["a4", "receipt"])
      for (const html of [BOX + BOX, BOXES + BOXES, BOX + BOXES])
        expect(await roomOver(paper, html)).toBeLessThan(0.05);
  });
});
