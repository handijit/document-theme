import type { DocumentCompany } from "../types";

/** Throws unless `company` is an object with a non-blank `name`. */
// An assertion function needs a declared type at its call site (TS2775), hence `function`.
function checkCompany(
  company: unknown,
  caller: string
): asserts company is DocumentCompany {
  if (
    typeof company !== "object" ||
    company === null ||
    typeof (company as { name?: unknown }).name !== "string" ||
    (company as { name: string }).name.trim() === ""
  ) {
    throw new TypeError(`${caller}: the company needs a name`);
  }
}

/**
 * A company field's text, trimmed, or `undefined` when it is absent, `null` or blank. Any other
 * type is a caller error: a tax number passed as a number would lose its leading zero.
 */
const companyText = (
  company: DocumentCompany,
  field: keyof DocumentCompany,
  caller: string
): string | undefined => {
  const value: unknown = company[field];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(
      `${caller}: company.${field} must be a string, received ${typeof value}`
    );
  }
  const text = value.trim();
  return text === "" ? undefined : text;
};

export { checkCompany, companyText };
