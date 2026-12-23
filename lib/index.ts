// lib/index.ts holds no logic; the list below IS the public contract.
import { DOC_CLASSES } from "./constants/doc-classes";
import { KEY_TAG_CUT, LABEL_GAP_MM, PAPERS } from "./constants/papers";
import type { PaperKind, PaperName, PaperSpec } from "./constants/papers";
import pageStyle from "./modules/page-style";
import type { PageStyleOptions } from "./modules/page-style";
import renderFooter from "./modules/render-footer";
import type { FooterOptions } from "./modules/render-footer";
import renderLetterhead from "./modules/render-letterhead";
import type { LetterheadOptions } from "./modules/render-letterhead";
import type { DocumentCompany, MarginsMm, PageSizeMm } from "./types";

export {
  DOC_CLASSES,
  KEY_TAG_CUT,
  LABEL_GAP_MM,
  PAPERS,
  pageStyle,
  renderFooter,
  renderLetterhead,
};
export type {
  DocumentCompany,
  FooterOptions,
  LetterheadOptions,
  MarginsMm,
  PageSizeMm,
  PageStyleOptions,
  PaperKind,
  PaperName,
  PaperSpec,
};
