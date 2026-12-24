import { DOC_CLASSES } from "../constants/doc-classes";
import { checkCompany, companyText } from "../helpers/company.helper";
import { escapeHtml } from "../helpers/escape-html.helper";
import type { DocumentCompany } from "../types";

/** Options of `renderLetterhead`: the document block on the right. */
type LetterheadOptions = {
  /** The document's title ("Servis iş emri"); the stylesheet prints it in capitals. */
  title?: string;
  /** A small mono line under the title ("Araç kabul · iş emri"), in capitals too. */
  subtitle?: string;
};

const CALLER = "renderLetterhead";

// The image types an <img> shows without running anything (an SVG in an <img> runs no script),
// inlined: a printed document fetches nothing.
const LOGO_PATTERN =
  /^data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

const div = (className: string, text: string): string =>
  `<div class="${className}">${escapeHtml(text)}</div>`;

const logoHtml = (company: DocumentCompany): string => {
  const logo = companyText(company, "logo", CALLER);
  if (logo === undefined) return "";
  if (!LOGO_PATTERN.test(logo)) {
    throw new TypeError(
      `${CALLER}: company.logo must be a base64 data:image URL (png, jpeg, gif, webp or svg+xml)`
    );
  }
  return `<img class="${DOC_CLASSES.letterheadLogo}" src="${logo}" alt="">`;
};

// The identity lines under the name, each left out when the company lacks it.
const infoLines = (company: DocumentCompany): string[] => {
  const text = (field: keyof DocumentCompany): string | undefined =>
    companyText(company, field, CALLER);
  const taxOffice = text("taxOffice");
  const taxNumber = text("taxNumber");
  const mersisNumber = text("mersisNumber");
  const tax = [
    taxOffice === undefined ? undefined : `Vergi dairesi: ${taxOffice}`,
    taxNumber === undefined ? undefined : `Vergi no: ${taxNumber}`,
  ].filter((part) => part !== undefined);
  return [
    text("legalName"),
    text("address"),
    tax.length === 0 ? undefined : tax.join(" · "),
    mersisNumber === undefined ? undefined : `MERSİS no: ${mersisNumber}`,
  ].filter((line) => line !== undefined);
};

const optionalText = (value: unknown, name: string): string | undefined => {
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(
      `${CALLER}: ${name} must be a string, received ${typeof value}`
    );
  }
  return value;
};

const documentHtml = ({ title, subtitle }: LetterheadOptions): string => {
  const titleText = optionalText(title, "title");
  const subtitleText = optionalText(subtitle, "subtitle");
  if (titleText === undefined && subtitleText === undefined) return "";
  return [
    `<div class="${DOC_CLASSES.letterheadDocument}">`,
    titleText === undefined ? "" : div(DOC_CLASSES.letterheadTitle, titleText),
    subtitleText === undefined
      ? ""
      : div(DOC_CLASSES.letterheadSubtitle, subtitleText),
    "</div>",
  ].join("");
};

/**
 * The first page's letterhead as HTML, after the service work order: the company's logo, name
 * and identity lines (legal name, address, tax office and number, MERSİS) on the left, the
 * document's title and mono subtitle on the right. Only the user's company is shown, never
 * Han Dijit or the program. Every value is escaped; absent fields leave no trace.
 */
const renderLetterhead = (
  company: DocumentCompany,
  options: LetterheadOptions = {}
): string => {
  checkCompany(company, CALLER);
  return [
    `<header class="${DOC_CLASSES.letterhead}">`,
    logoHtml(company),
    `<div class="${DOC_CLASSES.letterheadCompany}">`,
    div(DOC_CLASSES.letterheadName, company.name.trim()),
    ...infoLines(company).map((line) => div(DOC_CLASSES.letterheadInfo, line)),
    "</div>",
    documentHtml(options),
    "</header>",
  ].join("");
};

export type { LetterheadOptions };
export default renderLetterhead;
