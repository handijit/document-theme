import type { MarginsMm, PageSizeMm } from "../types";

/** What a paper is: a sheet with pages, a receipt roll, an ID card, or one label of a roll. */
type PaperKind = "sheet" | "roll" | "card" | "label";

/** The sheets, rolls, cards and labels a document is laid out for. */
type PaperName =
  | "A4"
  | "A4-landscape"
  | "A5"
  | "A5-landscape"
  | "receipt-80"
  | "receipt-58"
  | "card-cr80"
  | "card-cr80-portrait"
  | "label-35x70"
  | "label-40x30"
  | "label-50x30"
  | "label-60x40"
  | "label-100x50";

/** A paper's size, margins, kind and the classes the document's root element carries. */
type PaperSpec = Readonly<
  PageSizeMm & {
    /** The page margins; the printable area is the page less these. */
    marginsMm: Readonly<MarginsMm>;
    /** Sheet, roll, card or label. */
    kind: PaperKind;
    /** The classes of the document's root element, `hd-doc` included. */
    className: string;
  }
>;

const margins = (
  top: number,
  right: number,
  bottom: number,
  left: number
): Readonly<MarginsMm> => Object.freeze({ top, right, bottom, left });

// The A4 margins are the service work order's: 12 mm at the top and sides, 10 mm at the foot
// (the page number sits in it). A5 keeps the proportion on the smaller sheet.
const A4_MARGINS = margins(12, 12, 10, 12);
const A5_MARGINS = margins(10, 10, 8, 10);
// An 80 mm roll prints 72 mm and a 58 mm roll 48 mm; the side margins keep the text inside. A
// roll has no length of its own: 297 mm is what roll printer drivers offer by default, and
// `pageStyle`'s `lengthMm` sets another.
const RECEIPT_80_MARGINS = margins(3, 4, 3, 4);
const RECEIPT_58_MARGINS = margins(3, 5, 3, 5);
// A card printer prints to the edge; 3 mm keeps the text clear of a cutter's tolerance.
const CARD_MARGINS = margins(3, 3, 3, 3);
// A thermal label printer drifts up to a millimetre; 2 mm keeps text and bars on the label.
const LABEL_MARGINS = margins(2, 2, 2, 2);

// ISO/IEC 7810 ID-1 (CR80): the size of a bank card and of the PVC cards a card printer takes.
const CR80_LONG = 85.6;
const CR80_SHORT = 53.98;

const spec = (
  widthMm: number,
  heightMm: number,
  marginsMm: Readonly<MarginsMm>,
  kind: PaperKind,
  look: string
): PaperSpec =>
  Object.freeze({
    widthMm,
    heightMm,
    marginsMm,
    kind,
    className: `hd-doc hd-doc--${look}`,
  });

const label = (widthMm: number, heightMm: number): PaperSpec =>
  spec(
    widthMm,
    heightMm,
    LABEL_MARGINS,
    "label",
    `label hd-doc--label-${widthMm}x${heightMm}`
  );

/**
 * Every paper a document is printed on: A4 and A5 sheets (upright and landscape), 80 mm and
 * 58 mm receipt rolls, CR80 cards, and the label sizes: the 35 × 70 mm key tag, 40 × 30, 50 × 30,
 * the 60 × 40 mm maintenance sticker and 100 × 50 mm.
 */
const PAPERS: Readonly<Record<PaperName, PaperSpec>> = Object.freeze({
  A4: spec(210, 297, A4_MARGINS, "sheet", "a4"),
  "A4-landscape": spec(297, 210, A4_MARGINS, "sheet", "a4"),
  A5: spec(148, 210, A5_MARGINS, "sheet", "a5"),
  "A5-landscape": spec(210, 148, A5_MARGINS, "sheet", "a5"),
  "receipt-80": spec(80, 297, RECEIPT_80_MARGINS, "roll", "receipt"),
  "receipt-58": spec(58, 297, RECEIPT_58_MARGINS, "roll", "receipt"),
  "card-cr80": spec(CR80_LONG, CR80_SHORT, CARD_MARGINS, "card", "card"),
  "card-cr80-portrait": spec(
    CR80_SHORT,
    CR80_LONG,
    CARD_MARGINS,
    "card",
    "card"
  ),
  "label-35x70": label(35, 70),
  "label-40x30": label(40, 30),
  "label-50x30": label(50, 30),
  "label-60x40": label(60, 40),
  "label-100x50": label(100, 50),
});

/** The gap between two labels on a roll, in millimetres: what a label printer is set to. */
const LABEL_GAP_MM = 2;

/**
 * The key tag's die line in millimetres from its top left corner: a 35 × 70 mm outline with 3 mm
 * chamfers at the corners and a 5 mm hole centred 5 mm from the top. `hd-keytag--guide` draws it
 * as a print guide; a cutter or a pre-cut stock uses the same numbers.
 */
const KEY_TAG_CUT = Object.freeze({
  widthMm: 35,
  heightMm: 70,
  chamferMm: 3,
  hole: Object.freeze({ centerXMm: 17.5, centerYMm: 5, radiusMm: 2.5 }),
});

export type { PaperKind, PaperName, PaperSpec };
export { KEY_TAG_CUT, LABEL_GAP_MM, PAPERS };
