# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.9.0] - 2026-12-24

### Changed

- The theme gives a heading its case: the letterhead's title and subtitle and a section bar print in capitals, whatever
  the template writes, so two programs' papers no longer differ. Turkish by the document's `lang="tr"` ("teslim fişi"
  is "TESLİM FİŞİ"). The HTML keeps the words as written; a kept document keeps its own stylesheet and does not change.

## [1.8.1] - 2026-12-24

### Fixed

- The right line of a field box that stands alone (an `hd-field` outside `hd-boxes`: "Masa" on a slip,
  "Tedarikçi" on an order) prints as thick as the left. It reached one line past the text, where the page is cut.

## [1.8.0] - 2026-12-24

Take it together with `@handijitcom/print` 1.5.0, which sets a roll's page itself.

### Fixed

- **The right line of a table or a box prints as thick as the left.** The engine cut the page at its content's
  width and drew the line on whole pixels, outside the cut: on A4 the right line was missing, on other papers it
  was thin. `pageStyle` makes the page 0.3 mm wider at the right and the document gives it back
  (`@media print`), so the text keeps its width and its line breaks.
- **A note (`hd-note`) stands 2 mm off what is over it.** The paragraphs' own margins won over it.
- **What follows field boxes on a roll stands 2 mm off them.** Boxes, ticks and ruled lines that follow still
  share their line.
- The totals (`hd-totals`) are never wider than the paper: on 58 mm they were 2 mm wider.

### Added

- A guard reads the PDF the print engine makes: on every paper, and on every page of a long table, the right line
  is as thick as the left.

## [1.7.2] - 2026-12-24

### Fixed

- A section's heading band (`hd-section`) is never cut in two at the end of a page.

## [1.7.1] - 2026-12-24

### Fixed

- Field boxes on a roll stand two to a row (`--3` and `--4` take the whole row): four columns broke a date
  in two on 80 mm.

## [1.7.0] - 2026-12-24

### Added

- `renderFooter(company, { note })`: the company's own note above the footer's rule (`hd-footnote`).
- `hd-vat`: a VAT cell of a line table, its head and its rows alike.
- `hd-without-signs`, `hd-without-vat`, `hd-without-photos`: on the document or one of its pages, leave out
  the signature boxes, the VAT cells or the photos (ORTAK §15).

## [1.6.2] - 2026-12-23

### Fixed

- **A batch's records ran on as one page in the preview.** `hd-sheet` started a new page only in
  print, so on a screen a record's signature box touched the next one's heading. The preview now
  draws each at the page's height with the backdrop between them; print is unchanged.

## [1.6.1] - 2026-12-16

### Fixed

- **A wide logo printed 120 mm wide on A4.** `.hd-doc img { max-width: 100% }` was more specific
  than the logo box's `.hd-letterhead__logo`, so on A4 a 10 : 1 logo took the sheet's width. The
  box is `.hd-doc .hd-letterhead__logo`, after the image rule; a guard test holds the order, and
  the Chromium check now measures every logo against its box (A4 45 × 12 mm and the others).

## [1.6.0] - 2026-12-16

### Changed

- **A company logo of any shape fits the letterhead** (the owner, 16 Dec 2026: Ayarlar › Firma
  "Logo yükle", printouts only). The logo box keeps the ratio, never crops, never draws a raster
  larger than its own pixels (only maximum sizes; an SVG scales) and keeps transparency, on every
  paper: A4 45 × 12 mm, A5 30 × 10, a receipt 40 × 14 (grey), a card 30 × 9 (new) and a label
  22 × 7 (new, grey). On a label the logo stands above the name and the title under them. Checked
  in Chromium with wide, square, tall, tiny, huge, transparent and SVG logos on A4, A5, an 80 mm
  receipt, a card and a 60 × 40 label: nothing leaves the sheet or overlaps.

## [1.5.0] - 2026-12-15

### Added

- **The paper on a screen**: `pageStyle` adds an `@media screen` sheet after its `@page` rule:
  the document at its paper's width and height with its margins as padding, centred on a
  neutral backdrop (`--hd-ink-200`) with a light shadow, so a program's preview reads as paper
  in a light and a dark program. The margins follow the page's own (`margins`, a roll's length,
  edge to edge). Print is unchanged: the `@page` rule alone.

## [1.4.0] - 2026-12-15

### Changed

- Accepts the new majors; tests and the smoke test run against ui 4 and app-kit 2. Peers:
  `@handijitcom/ui` `^3.20.0 || ^4.0.0`.

## [1.3.0] - 2026-12-14

### Added

- Photos of a record (`hd-photos`, `hd-photo`, `hd-photo__image`, `hd-photo__caption`; in
  `DOC_CLASSES` as `photos`, `photo`, `photoImage`, `photoCaption`): two a row (one on a receipt
  roll), each photo whole in its own ratio and captioned. A landscape shot printed in the ID card's
  portrait `hd-card__photo` box was cropped; a service program's intake, approval and comparison
  printouts use these instead.

## [1.2.0] - 2026-12-12

### Added

- `pageStyle`'s `margins` option: a named paper's margins in millimetres, all at once or side by
  side, for paper that comes printed (a letterhead's header). A margin that is not a length, that
  leaves no room on the page, or that meets an edge-to-edge page is refused. Existing calls give
  the same rules as in 1.1.0.

## [1.1.0] - 2026-12-12

### Added

- `pageStyle`'s `edgeToEdge` option: the paper's exact size with `margin:0`, for layouts placed
  in millimetres from the paper's edge (labels, cheque and bond forms).
- `pageStyle` takes any `{ widthMm, heightMm }` size as well as a paper name; a custom size prints
  edge to edge. Existing calls give the same rules as in 1.0.0.

## [1.0.0] - 2026-12-12

First release: the corporate theme every printed document of Han Dijit desktop programs is drawn
with. `doc-template`, `print` and `report` read it and define no look of their own.

### Added

- `@handijitcom/document-theme/styles.css`, drawn from the approved print templates with their
  measurements and no brand marks: letterhead, one-line footer, numbered section bars, field
  boxes, checkbox rows, ruled free text, line table with an accent head row, totals with a dark
  grand total, approval and stamp boxes, ID card, product label, 60 × 40 mm maintenance sticker
  and 35 × 70 mm key tag (with a die line guide); A4, A5, receipt, card and label looks;
  black-only receipts, labels and `hd-doc--mono`. Every value is one of `@handijitcom/ui`'s
  theme-independent tokens.
- `PAPERS`: A4, A5 (upright and landscape), 80 mm and 58 mm rolls, CR80 cards and 35 × 70,
  40 × 30, 50 × 30, 60 × 40 and 100 × 50 mm labels, with margins, kind and root classes;
  `LABEL_GAP_MM`; `KEY_TAG_CUT`.
- `pageStyle`: the `@page` rules of a paper, with a roll's length, "Sayfa n / m" page numbers and
  the continuation pages' running head.
- `renderLetterhead` and `renderFooter`: the user's company identity as escaped HTML.
- `DOC_CLASSES`: the stylesheet's class names.

[Unreleased]: https://github.com/handijit/document-theme/compare/v1.3.0...HEAD
[1.3.0]: https://github.com/handijit/document-theme/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/handijit/document-theme/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/handijit/document-theme/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/handijit/document-theme/releases/tag/v1.0.0
