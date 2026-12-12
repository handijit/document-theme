import { PAPERS } from "../constants/papers";
import type { PaperName } from "../constants/papers";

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
};

// Longer than any roll a program prints: a bigger number is a unit mistake.
const MAX_ROLL_MM = 5000;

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
 * The `@page` rule of a paper: its size and margins, and on a sheet the page number and the
 * continuation pages' head when asked.
 * A document puts it in its own `<style>`: the stylesheet cannot, since one page size holds per
 * document.
 */
const pageStyle = (
  paper: PaperName,
  { lengthMm, pageNumbers = false, runningHead }: PageStyleOptions = {}
): string => {
  if (typeof paper !== "string" || !Object.hasOwn(PAPERS, paper)) {
    throw new RangeError(
      `pageStyle: unknown paper "${String(paper)}"; use one of ${Object.keys(PAPERS).join(", ")}`
    );
  }
  const spec = PAPERS[paper];
  if (lengthMm !== undefined) {
    if (spec.kind !== "roll") {
      throw new RangeError(
        `pageStyle: lengthMm is the length of a receipt roll; ${paper} has its own`
      );
    }
    if (
      typeof lengthMm !== "number" ||
      !(lengthMm > 0 && lengthMm <= MAX_ROLL_MM)
    ) {
      throw new RangeError(
        `pageStyle: lengthMm must be a length in millimetres up to ${MAX_ROLL_MM}, received ${String(lengthMm)}`
      );
    }
  }
  const hasPageNumbers = pageNumbers === true;
  if (hasPageNumbers && spec.kind !== "sheet") {
    throw new RangeError(
      `pageStyle: only a sheet has numbered pages; ${paper} is a ${spec.kind}`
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
        `pageStyle: only a sheet has continuation pages; ${paper} is a ${spec.kind}`
      );
    }
  }
  const { top, right, bottom, left } = spec.marginsMm;
  const size = `${mm(spec.widthMm)} ${mm(lengthMm ?? spec.heightMm)}`;
  const margin = [top, right, bottom, left].map(mm).join(" ");
  const head = runningHead === undefined ? "" : runningHeadRules(runningHead);
  return `@page{size:${size};margin:${margin};${hasPageNumbers ? PAGE_NUMBER_RULE : ""}}${head}`;
};

export type { PageStyleOptions };
export default pageStyle;
