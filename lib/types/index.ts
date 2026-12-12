/** A page size in millimetres. */
type PageSizeMm = {
  /** Page width in millimetres. */
  widthMm: number;
  /** Page height in millimetres. */
  heightMm: number;
};

/** The space a document keeps clear at each edge of the page, in millimetres. */
type MarginsMm = {
  /** Top margin in millimetres. */
  top: number;
  /** Right margin in millimetres. */
  right: number;
  /** Bottom margin in millimetres. */
  bottom: number;
  /** Left margin in millimetres. */
  left: number;
};

/**
 * The business that issues the document: the program user's own company (`data_company`), never
 * Han Dijit or the program. Absent, `null` and blank fields are left out of the document.
 */
type DocumentCompany = {
  /** The name the business is known by. Required. */
  name: string;
  /** The full legal name (ticari unvan), when it differs from the name. */
  legalName?: string | null;
  /** The address; a line break starts a new line. */
  address?: string | null;
  /** The tax office (vergi dairesi). */
  taxOffice?: string | null;
  /** The tax number (VKN, or the TCKN of a sole proprietor). */
  taxNumber?: string | null;
  /** The MERSİS number. */
  mersisNumber?: string | null;
  /** The phone number, already formatted the way it is printed. */
  phone?: string | null;
  /** The e-mail address. */
  email?: string | null;
  /** The web address. */
  website?: string | null;
  /** The logo as a base64 `data:image/…` URL (PNG, JPEG, GIF, WebP or SVG). */
  logo?: string | null;
};

export type { DocumentCompany, MarginsMm, PageSizeMm };
