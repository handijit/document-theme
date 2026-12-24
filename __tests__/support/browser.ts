/// <reference lib="dom" />
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import type { Browser, BrowserType } from "@playwright/test";

/** What a printed document is drawn with, without the font files. */
const THEME_CSS = [
  createRequire(import.meta.url).resolve("@handijitcom/ui/tokens.css"),
  new URL("../../lib/styles.css", import.meta.url),
]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

/** Playwright's own browser, or the machine's Chrome (GitHub's runner has it). */
const launch = (chromium: BrowserType): Promise<Browser> =>
  chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

export { launch, THEME_CSS };
