import { describe, expect, test } from "vitest";

import renderLetterhead from "../lib/modules/render-letterhead";
import type { DocumentCompany } from "../lib/types";

const PNG = "data:image/png;base64,iVBORw0KGgo=";

const FULL: DocumentCompany = {
  name: "Örnek Oto Servis",
  legalName: "Örnek Oto Servis Ltd. Şti.",
  address: "Sanayi Cad. No: 48/B\nPendik / İstanbul",
  taxOffice: "Pendik",
  taxNumber: "0123456789",
  mersisNumber: "0123456789000015",
  logo: PNG,
  phone: "0216 555 01 23",
};

describe("renderLetterhead", () => {
  test("should lay out the company and the document block", () => {
    expect(
      renderLetterhead(FULL, {
        title: "SERVİS İŞ EMRİ",
        subtitle: "ARAÇ KABUL · İŞ EMRİ",
      })
    ).toBe(
      '<header class="hd-letterhead">' +
        `<img class="hd-letterhead__logo" src="${PNG}" alt="">` +
        '<div class="hd-letterhead__company">' +
        '<div class="hd-letterhead__name">Örnek Oto Servis</div>' +
        '<div class="hd-letterhead__info">Örnek Oto Servis Ltd. Şti.</div>' +
        '<div class="hd-letterhead__info">Sanayi Cad. No: 48/B\nPendik / İstanbul</div>' +
        '<div class="hd-letterhead__info">Vergi dairesi: Pendik · Vergi no: 0123456789</div>' +
        '<div class="hd-letterhead__info">MERSİS no: 0123456789000015</div>' +
        "</div>" +
        '<div class="hd-letterhead__document">' +
        '<div class="hd-letterhead__title">SERVİS İŞ EMRİ</div>' +
        '<div class="hd-letterhead__subtitle">ARAÇ KABUL · İŞ EMRİ</div>' +
        "</div>" +
        "</header>"
    );
  });

  test("should leave out every absent, null and blank field", () => {
    expect(
      renderLetterhead({
        name: "  Örnek  ",
        legalName: null,
        address: "   ",
        taxOffice: undefined,
        logo: "",
      })
    ).toBe(
      '<header class="hd-letterhead"><div class="hd-letterhead__company"><div class="hd-letterhead__name">Örnek</div></div></header>'
    );
  });

  test("should print a tax line with only the part it has", () => {
    expect(renderLetterhead({ name: "A", taxNumber: "1" })).toContain(
      '<div class="hd-letterhead__info">Vergi no: 1</div>'
    );
    expect(renderLetterhead({ name: "A", taxOffice: "Şişli" })).toContain(
      '<div class="hd-letterhead__info">Vergi dairesi: Şişli</div>'
    );
  });

  test("should show a title without a subtitle and the other way round", () => {
    expect(renderLetterhead({ name: "A" }, { title: "" })).toContain(
      '<div class="hd-letterhead__document"><div class="hd-letterhead__title"></div></div>'
    );
    expect(renderLetterhead({ name: "A" }, { subtitle: "B" })).toContain(
      '<div class="hd-letterhead__document"><div class="hd-letterhead__subtitle">B</div></div>'
    );
    expect(renderLetterhead({ name: "A" }, {})).not.toContain(
      "hd-letterhead__document"
    );
  });

  test("should escape every value", () => {
    const html = renderLetterhead(
      {
        name: `<script>alert("x")</script>`,
        legalName: "A & B",
        address: "'quoted'",
        taxOffice: "<b>",
        taxNumber: '"1"',
      },
      { title: "<i>FATURA</i>", subtitle: "&amp;" }
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<i>");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(html).toContain("A &amp; B");
    expect(html).toContain("&#39;quoted&#39;");
    expect(html).toContain("Vergi no: &quot;1&quot;");
    expect(html).toContain(">&amp;amp;<");
  });

  test.each([
    "data:image/jpeg;base64,/9j/4AAQ",
    "data:image/gif;base64,R0lGOD==",
    "data:image/webp;base64,UklGR",
    "data:image/svg+xml;base64,PHN2Zz4=",
  ])("should take the logo %s", (logo) => {
    expect(renderLetterhead({ name: "A", logo })).toContain(`src="${logo}"`);
  });

  test.each([
    "https://example.com/logo.png",
    "file:///C:/logo.png",
    'data:image/png;base64,AAAA" onerror="alert(1)',
    "data:image/svg+xml,<svg onload=alert(1)>",
    "data:text/html;base64,PGI+",
    "javascript:alert(1)",
  ])("should refuse the logo %s", (logo) => {
    expect(() => renderLetterhead({ name: "A", logo })).toThrow(
      "renderLetterhead: company.logo must be a base64 data:image URL"
    );
  });

  test.each([undefined, null, "", "   ", 42, {}, { name: 1 }])(
    "should refuse the company %j",
    (company) => {
      expect(() =>
        renderLetterhead(company as unknown as DocumentCompany)
      ).toThrow("renderLetterhead: the company needs a name");
    }
  );

  test("should refuse a field that is not text", () => {
    expect(() =>
      renderLetterhead({ name: "A", taxNumber: 123 as unknown as string })
    ).toThrow(
      "renderLetterhead: company.taxNumber must be a string, received number"
    );
  });

  test("should refuse a title or subtitle that is not text", () => {
    expect(() =>
      renderLetterhead({ name: "A" }, { title: 1 as unknown as string })
    ).toThrow("renderLetterhead: title must be a string, received number");
    expect(() =>
      renderLetterhead({ name: "A" }, { subtitle: null as unknown as string })
    ).toThrow("renderLetterhead: subtitle must be a string, received object");
  });

  test("should not change the caller's objects", () => {
    const company = Object.freeze({ ...FULL });
    const options = Object.freeze({ title: "A" });
    expect(() => renderLetterhead(company, options)).not.toThrow();
  });
});
