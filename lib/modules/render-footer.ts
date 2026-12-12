import { DOC_CLASSES } from "../constants/doc-classes";
import { checkCompany, companyText } from "../helpers/company.helper";
import { escapeHtml } from "../helpers/escape-html.helper";
import type { DocumentCompany } from "../types";

const CALLER = "renderFooter";

// Capitals the Turkish way (i → İ), whatever the page's lang attribute says.
const upper = (text: string): string => text.toLocaleUpperCase("tr-TR");

/**
 * The footer as HTML, after the service work order: the accent rule, then one mono line with the
 * company's name and the last line of its address (district / city) on the left, and its phone
 * and e-mail on the right. Every value is escaped; absent fields leave no trace.
 */
const renderFooter = (company: DocumentCompany): string => {
  checkCompany(company, CALLER);
  const address = companyText(company, "address", CALLER);
  const phone = companyText(company, "phone", CALLER);
  const email = companyText(company, "email", CALLER);
  // The address is trimmed, so its last line is never blank.
  const place =
    address === undefined
      ? undefined
      : upper(address.slice(address.lastIndexOf("\n") + 1).trim());
  const start = [upper(company.name.trim()), place]
    .filter((part) => part !== undefined)
    .join(" · ");
  const end = [
    phone === undefined ? undefined : `TELEFON ${phone}`,
    email === undefined ? undefined : `E-POSTA ${email}`,
  ]
    .filter((part) => part !== undefined)
    .join(" · ");
  return [
    `<footer class="${DOC_CLASSES.footer}">`,
    `<span class="${DOC_CLASSES.footerStart}">${escapeHtml(start)}</span>`,
    end === ""
      ? ""
      : `<span class="${DOC_CLASSES.footerEnd}">${escapeHtml(end)}</span>`,
    "</footer>",
  ].join("");
};

export default renderFooter;
