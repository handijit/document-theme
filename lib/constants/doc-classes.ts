/**
 * The class names of the stylesheet (`@handijitcom/document-theme/styles.css`): the contract a
 * template writes against. The paper classes of the root element come from `PAPERS`.
 */
const DOC_CLASSES = Object.freeze({
  /** The document's root element (with a paper's `className`). */
  root: "hd-doc",
  /** Root modifier: black only, no accent colour (a mono laser or a fax). */
  mono: "hd-doc--mono",
  /** A table whose head and foot repeat on every printed page. */
  page: "hd-page",
  /** The body cell of `page`. */
  pageBody: "hd-page__body",
  /** One record of a batch, each on a page of its own. */
  sheet: "hd-sheet",

  /** The first page's letterhead (`renderLetterhead`). */
  letterhead: "hd-letterhead",
  letterheadLogo: "hd-letterhead__logo",
  letterheadCompany: "hd-letterhead__company",
  letterheadName: "hd-letterhead__name",
  letterheadInfo: "hd-letterhead__info",
  letterheadDocument: "hd-letterhead__document",
  letterheadTitle: "hd-letterhead__title",
  letterheadSubtitle: "hd-letterhead__subtitle",

  /** The footer: the accent rule and one mono line (`renderFooter`). */
  footer: "hd-footer",
  footerStart: "hd-footer__start",
  footerEnd: "hd-footer__end",
  /** The company's own note above the footer (`renderFooter`). */
  footnote: "hd-footnote",

  /** A numbered section bar: "01 · MÜŞTERİ" in mono capitals on a dark bar. */
  section: "hd-section",
  /** A grid of field boxes, four columns. */
  boxes: "hd-boxes",
  /** `boxes` in three columns (the next-maintenance strip). */
  boxes3: "hd-boxes--3",
  /** A field box: `fieldLabel` over `fieldValue`. */
  field: "hd-field",
  /** Field box modifiers: span two, three or four columns. */
  fieldSpan2: "hd-field--2",
  fieldSpan3: "hd-field--3",
  fieldSpan4: "hd-field--4",
  /** Field box modifier: the label in the accent colour (next maintenance). */
  fieldAccent: "hd-field--accent",
  /** Field box modifier: the document's own number, mono in the accent colour. */
  fieldKey: "hd-field--key",
  fieldLabel: "hd-field__label",
  fieldValue: "hd-field__value",
  /** A `<dl>` of label and value pairs (receipts, labels). */
  fields: "hd-fields",

  /** A `<ul>` of checkbox options, four columns (flowing inside a field box). */
  checks: "hd-checks",
  /** `checks` framed as a section's body. */
  checksBoxed: "hd-checks--boxed",
  /** One option; `checkOn` marks it chosen. */
  check: "hd-check",
  checkOn: "hd-check--on",
  /** Ruled free text (5 mm lines), framed as a section's body. */
  lines: "hd-lines",

  /** A line-item table: accent head row, hairline grid; the head repeats on every page. */
  table: "hd-table",
  /** A right-aligned figure in tabular digits. */
  number: "num",
  /** A VAT cell of a line table (its head and its rows): the company may leave the column out. */
  vat: "hd-vat",
  /** Under the table: a note on the left, `totals` on the right. */
  summary: "hd-summary",
  /** The totals block; its last row is the grand total on the dark bar. */
  totals: "hd-totals",

  /** Secondary text. */
  muted: "hd-muted",
  /** Small print: terms, amount in words. */
  note: "hd-note",
  /** Text in the mono face (codes, plates, serial numbers). */
  monoText: "hd-mono",
  /** Centred text. */
  center: "hd-center",
  /** A typed text that keeps its line breaks. */
  text: "hd-text",
  /** A dashed separator (`<hr>`), the receipt's divider. */
  rule: "hd-rule",

  /** Approval and handover boxes: each child is one box. */
  signs: "hd-signs",
  /** A child of `signs` with room for a company stamp (kaşe) as well. */
  stamp: "hd-signs__stamp",
  signTitle: "hd-sign__title",
  signCaption: "hd-sign__caption",

  /** Never split across pages. */
  keep: "hd-keep",
  /** Start a new page after this element. */
  pageBreak: "hd-page-break",

  /** An image drawn by a chart format. */
  chart: "hd-chart",
  /** An image drawn by a barcode or QR format. */
  code: "hd-code",

  /**
   * Photos of a record (a vehicle's angles, a repair's before and after): two a row, each whole
   * in its own ratio (never cropped), with its caption under it.
   */
  photos: "hd-photos",
  photo: "hd-photo",
  photoImage: "hd-photo__image",
  photoCaption: "hd-photo__caption",
  /** On the document or one of its pages: leaves out its signature boxes, VAT cells or photos. */
  withoutSigns: "hd-without-signs",
  withoutVat: "hd-without-vat",
  withoutPhotos: "hd-without-photos",

  /** An ID card's layout: photo, lines and code side by side. */
  card: "hd-card",
  cardPhoto: "hd-card__photo",
  cardBody: "hd-card__body",
  cardName: "hd-card__name",
  cardCode: "hd-card__code",

  /** A product or part label filling its paper: title, text, code, meta line. */
  label: "hd-label",
  labelTitle: "hd-label__title",
  labelText: "hd-label__text",
  labelCode: "hd-label__code",
  labelMeta: "hd-label__meta",
  labelPrice: "hd-label__price",

  /** The dark band of the maintenance sticker and the key tag, and their rows. */
  tagBand: "hd-tag__band",
  tagName: "hd-tag__name",
  tagKind: "hd-tag__kind",
  tagLabel: "hd-tag__label",
  tagValue: "hd-tag__value",
  /** The 60 × 40 mm maintenance sticker. */
  maintenance: "hd-maint",
  maintenanceRows: "hd-maint__rows",
  maintenanceFoot: "hd-maint__foot",
  maintenancePhone: "hd-maint__phone",
  /** The 35 × 70 mm key tag; `keyTagGuide` draws its die line as a print guide. */
  keyTag: "hd-keytag",
  keyTagRows: "hd-keytag__rows",
  keyTagGuide: "hd-keytag--guide",
} as const);

export { DOC_CLASSES };
