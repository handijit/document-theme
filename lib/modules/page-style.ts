import { PAPERS } from "../constants/papers";
import type { PaperName, PaperSpec } from "../constants/papers";
import type { MarginsMm, PageSizeMm } from "../types";

/** Options of `pageStyle`. */
type PageStyleOptions = {
  /** A receipt roll's length in millimetres (the content's height); rolls only. Default 297. */
  lengthMm?: number;
  /** Print "Sayfa n / m" at the bottom right of every page; sheets only. Default false. */
  pageNumbers?: boolean;
  /**
   * The continuation pages' head: a mono line at the top right of every page after the first
   * (the first carries the letterhead), e.g. the company's name and phone; sheets only.
   */
  runningHead?: string;
  /**
   * The page is the paper itself, with no margin: for a layout placed in millimetres from the
   * paper's edge (a label template, a cheque or bond form). A custom size always is. Default
   * false.
   */
  edgeToEdge?: boolean;
  /**
   * The margins in millimetres instead of the paper's: one number for all four sides, or some
   * sides (the rest stay the paper's). For paper that comes printed, such as a letterhead's
   * header. Named papers only, not edge to edge.
   */
  margins?: number | Partial<MarginsMm>;
};

// Longer than any roll a program prints: a bigger number is a unit mistake.
const MAX_ROLL_MM = 5000;

const isLength = (value: unknown): value is number =>
  typeof value === "number" && value > 0 && value <= MAX_ROLL_MM;

// Millimetres as CSS wants them: at most two decimals, no trailing zeros.
const mm = (value: number): string => `${Number(value.toFixed(2))}mm`;

// The page number sits in the bottom margin, in the document's mono face. Margin boxes do not
// inherit from the document, so the face and size are set here.
const MARGIN_BOX_FONT =
  "font-family:var(--hd-font-mono);font-size:5.6pt;font-weight:500;letter-spacing:.1em;color:black";
const PAGE_NUMBER_RULE = `@bottom-right{content:"Sayfa " counter(page) " / " counter(pages);${MARGIN_BOX_FONT};vertical-align:middle}`;

// Text as a CSS string: quotes and backslashes escaped, line breaks as spaces.
const cssString = (text: string): string =>
  `"${text.replace(/[\\"]/g, "\\$&").replace(/[\r\n]+/g, " ")}"`;

const runningHeadRules = (text: string): string =>
  `@page{@top-right{content:${cssString(text)};${MARGIN_BOX_FONT};vertical-align:bottom;padding-bottom:3mm}}@page:first{@top-right{content:none}}`;

/**
 * 1.8: the engine cuts a printed page at its content's width to the fraction, and draws a line on
 * whole pixels: the right line of a table or a box as wide as the page fell outside, all of it or a
 * part. The page is this much wider at the right and the document gives it back, so the text keeps
 * its width and its breaks. `@handijitcom/print` reads the rule when it sets a roll's page itself.
 */
const LINE_ROOM_MM = 0.3;
const LINE_ROOM_RULE = `@media print{.hd-doc{margin-right:${LINE_ROOM_MM}mm}}`;

const SIDES = ["top", "right", "bottom", "left"] as const;

/**
 * The document on a screen (a program's preview, 1.5): the paper at its width with its margins,
 * centred on a neutral backdrop with a light shadow, so it reads as paper in a light and a dark
 * program. Only `@media screen`: print does not see it. A batch's records
 * (`hd-sheet`) are drawn as the pages they print on: each at the page's height, the backdrop
 * between them.
 */
const screenRules = (
  width: string,
  height: string,
  sides: readonly string[]
): string => {
  const [top, right, bottom, left] = sides as [string, string, string, string];
  const padding = `${top} ${right} ${bottom} ${left}`;
  const sheets = `.hd-sheet:has(+ .hd-sheet){min-height:calc(${height} - ${top} - ${bottom})}.hd-sheet + .hd-sheet{margin:${bottom} -${right} 0 -${left};padding:${top} ${right} 0 ${left};border-top:6mm solid var(--hd-ink-200)}`;
  return `@media screen{html{background:var(--hd-ink-200);padding:6mm 0}.hd-doc{width:${width};min-height:${height};padding:${padding};margin:0 auto;box-shadow:0 0.5mm 3mm color-mix(in srgb,var(--hd-ink-900) 22%,transparent)}${sheets}}`;
};

const isMargin = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= MAX_ROLL_MM;

/** The paper's margins with the given ones over them, checked. */
const marginsOf = (
  given: number | Partial<MarginsMm>,
  paper: MarginsMm
): MarginsMm => {
  const sides: Partial<MarginsMm> =
    typeof given === "number"
      ? { top: given, right: given, bottom: given, left: given }
      : given;
  if (typeof sides !== "object" || sides === null) {
    throw new TypeError(
      "pageStyle: margins must be a number or { top, right, bottom, left }"
    );
  }
  const margins = { ...paper };
  for (const side of SIDES) {
    const value = sides[side];
    if (value === undefined) continue;
    if (!isMargin(value)) {
      throw new RangeError(
        `pageStyle: the ${side} margin must be a length in millimetres, received ${String(value)}`
      );
    }
    margins[side] = value;
  }
  return margins;
};

const NO_MARGINS = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

// A size the theme does not name (a cheque, a bond form, a printer's own label) as a spec with
// no margins and a kind of its own, so the sheet and roll options refuse it by name.
const customSpec = (
  paper: object
): Omit<PaperSpec, "kind" | "className"> & { kind: "custom size" } => {
  const { widthMm, heightMm } = paper as Partial<PageSizeMm>;
  if (!isLength(widthMm) || !isLength(heightMm)) {
    throw new RangeError(
      `pageStyle: a custom size needs widthMm and heightMm in millimetres up to ${MAX_ROLL_MM}, received ${String(widthMm)} × ${String(heightMm)}`
    );
  }
  return { widthMm, heightMm, marginsMm: NO_MARGINS, kind: "custom size" };
};

/**
 * The `@page` rule of a paper: its size and margins, and on a sheet the page number and the
 * continuation pages' head when asked. `paper` is a paper the theme names or, for a layout
 * placed in millimetres, any size (`{ widthMm, heightMm }`), which prints edge to edge.
 * A document puts it in its own `<style>`: the stylesheet cannot, since one page size holds per
 * document. On a screen (a preview) the same paper is drawn as a sheet: its width, its margins,
 * centred with a shadow (`@media screen`, 1.5); print is the `@page` rule and its room for the last line (1.8).
 */
const pageStyle = (
  paper: PaperName | PageSizeMm,
  {
    lengthMm,
    pageNumbers = false,
    runningHead,
    edgeToEdge = false,
    margins,
  }: PageStyleOptions = {}
): string => {
  const named = typeof paper === "string" && Object.hasOwn(PAPERS, paper);
  if (!named && (typeof paper !== "object" || paper === null)) {
    throw new RangeError(
      `pageStyle: unknown paper "${String(paper)}"; use one of ${Object.keys(PAPERS).join(", ")}`
    );
  }
  const spec = named ? PAPERS[paper as PaperName] : customSpec(paper as object);
  const name = named
    ? String(paper)
    : `${mm(spec.widthMm)} × ${mm(spec.heightMm)}`;
  if (lengthMm !== undefined) {
    if (spec.kind !== "roll") {
      throw new RangeError(
        `pageStyle: lengthMm is the length of a receipt roll; ${name} has its own`
      );
    }
    if (!isLength(lengthMm)) {
      throw new RangeError(
        `pageStyle: lengthMm must be a length in millimetres up to ${MAX_ROLL_MM}, received ${String(lengthMm)}`
      );
    }
  }
  const hasPageNumbers = pageNumbers === true;
  if (hasPageNumbers && spec.kind !== "sheet") {
    throw new RangeError(
      `pageStyle: only a sheet has numbered pages; ${name} is a ${spec.kind}`
    );
  }
  if (runningHead !== undefined) {
    if (typeof runningHead !== "string") {
      throw new TypeError(
        `pageStyle: runningHead must be a string, received ${typeof runningHead}`
      );
    }
    if (spec.kind !== "sheet") {
      throw new RangeError(
        `pageStyle: only a sheet has continuation pages; ${name} is a ${spec.kind}`
      );
    }
  }
  const bare = edgeToEdge === true || !named;
  // The page number and the running head print in the margin an edge-to-edge page does not have.
  if (bare && (hasPageNumbers || runningHead !== undefined)) {
    throw new RangeError(
      "pageStyle: an edge-to-edge page has no margin for page numbers or a running head"
    );
  }
  const height = lengthMm ?? spec.heightMm;
  if (margins !== undefined && bare) {
    throw new RangeError(
      "pageStyle: an edge-to-edge page has no margins to set"
    );
  }
  const { top, right, bottom, left } =
    margins === undefined ? spec.marginsMm : marginsOf(margins, spec.marginsMm);
  if (left + right >= spec.widthMm || top + bottom >= height) {
    throw new RangeError(`pageStyle: the margins leave no room on ${name}`);
  }
  const size = `${mm(spec.widthMm)} ${mm(height)}`;
  const sides = [top, right, bottom, left].map((side) => mm(bare ? 0 : side));
  // A page with no margin at the right ends at the paper's own edge: there is no room to give.
  const hasRoom = !bare && right >= LINE_ROOM_MM;
  const margin = bare
    ? "0"
    : [top, hasRoom ? right - LINE_ROOM_MM : right, bottom, left]
        .map(mm)
        .join(" ");
  const head = runningHead === undefined ? "" : runningHeadRules(runningHead);
  const room = hasRoom ? LINE_ROOM_RULE : "";
  return `@page{size:${size};margin:${margin};${hasPageNumbers ? PAGE_NUMBER_RULE : ""}}${head}${room}${screenRules(mm(spec.widthMm), mm(height), sides)}`;
};

export type { PageStyleOptions };
export default pageStyle;
