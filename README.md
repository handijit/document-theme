# @handijitcom/document-theme

[![npm version](https://img.shields.io/npm/v/@handijitcom/document-theme.svg)](https://www.npmjs.com/package/@handijitcom/document-theme)
[![license](https://img.shields.io/npm/l/@handijitcom/document-theme.svg)](./LICENSE)

The one corporate look of every printed document of Han Dijit desktop programs: invoice views,
service work orders, receipts, 80 mm slips, intake and delivery slips, labels, key tags, quotes,
contracts and report PDFs. `@handijitcom/doc-template`, `@handijitcom/print` and
`@handijitcom/report` draw with it and define no look of their own. The look is taken, with its
measurements, from the approved print templates (the A4 service work order, the letterhead's
first and continuation pages, the 60 × 40 mm maintenance sticker and the 35 × 70 mm key tag),
with every brand mark removed. A document shows **only the user's company** (its logo and
`data_company` fields); neither Han Dijit nor the program is named on it.

- **One stylesheet, no values of its own.** Every colour, face and weight is a theme-independent
  token of `@handijitcom/ui/design`; a test fails on any other.
- **The work order's language.** Logo and title header, field boxes with small mono labels,
  numbered dark section bars, data-driven checkbox rows, ruled free text, a line table with an
  accent head row, a totals block with a dark grand total, approval boxes, a one-line mono footer.
- **Print first.** Black text and bars; the corporate cobalt on the table head row, accent labels
  and the footer rule. Receipts, labels and `hd-doc--mono` are black only, for thermal printers.
- **Typed sizes.** A4, A5 (upright and landscape), 80 and 58 mm rolls, CR80 cards and five label
  sizes, with margins, the `@page` rule of each and the key tag's die line.
- **Escaped helpers.** The letterhead and footer as HTML from company data, every value escaped,
  the logo only as an inline `data:image` URL.
- Zero runtime dependencies, one peer (`@handijitcom/ui`, for the tokens). 81 tests, 100 %
  coverage.

## Table of contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API reference](#api-reference)
- [Stylesheet classes](#stylesheet-classes)
- [Fonts](#fonts)
- [Bundle size](#bundle-size)
- [Contributing](#contributing)
- [Releasing](#releasing)
- [License](#license)

## Requirements

Node.js 24 or later, Electron's renderer or any evergreen browser. Page numbers use CSS margin
boxes (`@page { @bottom-right { … } }`), which Chromium prints since version 131.

## Installation

```bash
npm install @handijitcom/document-theme @handijitcom/ui
```

## Quick start

```ts
import {
  PAPERS,
  pageStyle,
  renderFooter,
  renderLetterhead,
} from "@handijitcom/document-theme";

const company = {
  name: "Örnek Oto Servis",
  legalName: "Örnek Oto Servis Ltd. Şti.",
  address: "Sanayi Cad. No: 48/B\nPendik / İstanbul",
  taxOffice: "Pendik",
  taxNumber: "6540012345",
  phone: "0216 555 01 23",
};

const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<style>${tokensCss}${fontsCss}${themeCss}${pageStyle("A4", { pageNumbers: true })}</style>
</head><body class="${PAPERS.A4.className}">
${renderLetterhead(company, { title: "FATURA", details: [{ label: "No", value: "ÖOS2026000184" }] })}
<table class="hd-table">…</table>
<table class="hd-totals">…</table>
${renderFooter(company)}
</body></html>`;
```

`tokensCss`, `fontsCss` and `themeCss` are the text of `@handijitcom/ui/tokens.css`,
`@handijitcom/ui/fonts.css` and `@handijitcom/document-theme/styles.css`, in that order. A print
window loads nothing else, so the printing package inlines them (fonts with their `url()`s
resolved to the package's files).

## API reference

### `PAPERS`

`Readonly<Record<PaperName, PaperSpec>>`. Each spec has `widthMm`, `heightMm`, `marginsMm`
(`top`, `right`, `bottom`, `left`), `kind` (`"sheet"`, `"roll"`, `"card"`, `"label"`) and
`className`, the classes of the document's root element.

| Name                                                                                               | Size (mm)       | Margins (mm)         | Root classes                             |
| -------------------------------------------------------------------------------------------------- | --------------- | -------------------- | ---------------------------------------- |
| `A4`, `A4-landscape`                                                                               | 210 × 297       | 12 · 12 · 10 · 12    | `hd-doc hd-doc--a4`                      |
| `A5`, `A5-landscape`                                                                               | 148 × 210       | 10 · 10 · 8 · 10     | `hd-doc hd-doc--a5`                      |
| `receipt-80`                                                                                       | 80 × 297 (roll) | 3 · 4 (72 printable) | `hd-doc hd-doc--receipt`                 |
| `receipt-58`                                                                                       | 58 × 297 (roll) | 3 · 5 (48 printable) | `hd-doc hd-doc--receipt`                 |
| `card-cr80`, `card-cr80-portrait`                                                                  | 85.6 × 53.98    | 3                    | `hd-doc hd-doc--card`                    |
| `label-35x70` (key tag), `label-40x30`, `label-50x30`, `label-60x40` (maintenance), `label-100x50` | as named        | 2                    | `hd-doc hd-doc--label hd-doc--label-WxH` |

`LABEL_GAP_MM` (2) is the gap between labels on a roll. `KEY_TAG_CUT` is the key tag's die line:
35 × 70 mm, 3 mm chamfers, a 5 mm hole centred 5 mm from the top.

### `pageStyle(paper, options?)`

Returns the paper's `@page` rules (size and margins) for the document's own `<style>`. `paper` is
a name from `PAPERS` or any size as `{ widthMm, heightMm }` (up to 5000 mm a side); a custom size
always prints edge to edge.

| Option        | Type                           | Default     |                                                                                                                                                                                              |
| ------------- | ------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lengthMm`    | `number`                       | 297         | A roll's length (the content's height); rolls only, up to 5000.                                                                                                                              |
| `pageNumbers` | `boolean`                      | `false`     | "Sayfa n / m" at the bottom right; sheets only.                                                                                                                                              |
| `runningHead` | `string`                       | none        | The continuation pages' head: a mono line at the top right of every page after the first (the first carries the letterhead); sheets only.                                                    |
| `edgeToEdge`  | `boolean`                      | `false`     | The page is the paper itself with `margin:0`, for a layout placed in millimetres from the paper's edge (label templates, cheque and bond forms).                                             |
| `margins`     | `number \| Partial<MarginsMm>` | the paper's | The margins in millimetres: one number for every side, or some sides (the rest stay the paper's); for paper that comes printed (a letterhead's header). Named papers only, not edge to edge. |

```ts
pageStyle("label-50x30", { edgeToEdge: true }); // "@page{size:50mm 30mm;margin:0;}"
pageStyle({ widthMm: 175, heightMm: 80 }); // a cheque: "@page{size:175mm 80mm;margin:0;}"
pageStyle("A4", { margins: { top: 45 } }); // "@page{size:210mm 297mm;margin:45mm 11.7mm 10mm 12mm;}" (see below)
```

Throws a `RangeError` for an unknown paper, a custom size out of range, a length on a non-roll or
out of range, page numbers or a running head on anything but a sheet with margins, and margins
that are not lengths, leave no room or meet an edge-to-edge page; a `TypeError` for a running head
that is not text or margins that are neither a number nor an object.

On a screen (a program's preview) the same call draws the document as a sheet: its paper's
width and height, its margins as padding, centred on a neutral backdrop with a light shadow
(`@media screen`, 1.5). Print does not see it. The page is 0.3 mm wider at the
right than its margin says and the document (`.hd-doc`, `@media print`) gives it back (1.8): the last line of
a table prints whole and the text keeps its width.

### `renderLetterhead(company, options?)`

The first page's letterhead: logo, name and identity lines (legal name, address, tax office and
number, MERSİS) on the left; `options.title` and the small mono `options.subtitle` on the right,
printed in capitals by the stylesheet, as a section bar is; the document's `lang="tr"` makes them Turkish. Absent, `null` and blank fields leave no
trace; every value is escaped. Throws a `TypeError` for a company without a name, a field that is
not a string, a logo that is not a base64 `data:image/(png|jpeg|gif|webp|svg+xml)` URL, or a
title or subtitle that is not a string.

### `renderFooter(company, options?)`

The accent rule and one mono line: the company's name and the last line of its address
(district / city) in Turkish capitals on the left, `TELEFON …` and `E-POSTA …` on the right. `options.note` is the
company's own note, printed above the rule with its line breaks kept; blank leaves no trace.

### `DocumentCompany`

`name` (required), `legalName`, `address`, `taxOffice`, `taxNumber`, `mersisNumber`, `phone`,
`email`, `website`, `logo`: strings, `null` or absent. Values are printed as given: format the
phone and numbers beforehand (`@handijitcom/tr`).

### `DOC_CLASSES`

The stylesheet's class names, as literal types: the contract a template writes against.

## Stylesheet classes

| Class                                                                                                           | Use                                                                                    |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `hd-doc` + paper class                                                                                          | the root; `hd-doc--mono` makes a sheet black only                                      |
| `hd-page`, `hd-page__body`                                                                                      | a table whose `thead` and `tfoot` repeat on every page                                 |
| `hd-sheet`                                                                                                      | one record of a batch, each on a new page                                              |
| `hd-letterhead…`, `hd-footer…`                                                                                  | written by `renderLetterhead` and `renderFooter`; `hd-footnote` is the note            |
| `hd-section`                                                                                                    | a numbered section bar: "01 · MÜŞTERİ" on a dark bar                                   |
| `hd-boxes` (`--3`), `hd-field` (`--2`, `--3`, `--4`, `--accent`, `--key`), `hd-field__label`, `hd-field__value` | field boxes in four (or three) columns; `--key` is the document's own number           |
| `hd-checks` (`--boxed`), `hd-check` (`--on`)                                                                    | data-driven checkbox rows; inside a field box they flow on one line                    |
| `hd-lines`                                                                                                      | ruled free text on 5 mm lines                                                          |
| `hd-table`, `num`                                                                                               | line table with the accent head row, and right-aligned tabular figures                 |
| `hd-summary`, `hd-totals`                                                                                       | a note beside the totals block; its last row is the grand total on the dark bar        |
| `hd-signs`, `hd-signs__stamp`, `hd-sign__title`, `hd-sign__caption`                                             | approval and handover boxes, one with room for a kaşe                                  |
| `hd-fields`                                                                                                     | a `<dl>` of label and value pairs (receipts)                                           |
| `hd-note`, `hd-muted`, `hd-mono`, `hd-center`, `hd-text`, `hd-rule`                                             | small print, secondary text, codes, centring, kept line breaks, a dashed divider       |
| `hd-vat`                                                                                                        | a VAT cell of a line table, its head and its rows alike                                |
| `hd-without-signs`, `hd-without-vat`, `hd-without-photos`                                                       | on the document or a page: leaves out the signature boxes, the VAT cells or the photos |
| `hd-keep`, `hd-page-break`                                                                                      | page flow                                                                              |
| `hd-chart`, `hd-code`, `hd-card…`                                                                               | chart and barcode/QR images, ID card layout                                            |
| `hd-photos`, `hd-photo`, `hd-photo__image`, `hd-photo__caption`                                                 | a record's photos two a row, each whole (never cropped), captioned                     |
| `hd-label`, `hd-label__title/__text/__code/__meta/__price`                                                      | a product or part label                                                                |
| `hd-maint`, `hd-maint__rows/__foot/__phone`                                                                     | the 60 × 40 mm maintenance sticker                                                     |
| `hd-keytag`, `hd-keytag__rows`, `hd-keytag--guide`                                                              | the 35 × 70 mm key tag; `--guide` draws its die line                                   |
| `hd-tag__band/__name/__kind/__label/__value`                                                                    | the dark band and write lines of both                                                  |

## Fonts

The tokens name Archivo (titles), Inter (text) and IBM Plex Mono (labels, numbers, codes), the
corporate faces. All three are under the SIL Open Font License 1.1 and draw every Turkish letter;
`@handijitcom/ui/fonts.css` ships them as local WOFF2 files with their licences
(`@handijitcom/ui/fonts/LICENSE-*.txt`), so a printed document needs no network. This package
ships no font files.

## Bundle size

From `npm run size`:

| File               | Raw      | Gzip    |
| ------------------ | -------- | ------- |
| `build/index.mjs`  | 19.77 kB | 6.73 kB |
| `build/styles.css` | 18.85 kB | 4.29 kB |

## Contributing

```bash
npm install
npm run verify
```

`verify` runs lint (ESLint and Prettier), the type check, the tests with 100 % coverage, the
build, the build checks, the size budgets, publint and attw, and the tarball smoke test.

## Releasing

Update `CHANGELOG.md`, raise the version with `npm version`, push `master`: the publish workflow
runs the same gates and publishes a version that is not on npm yet.

## License

[MIT](./LICENSE) © Han Dijit
