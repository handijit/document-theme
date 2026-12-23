import { describe, expect, test } from "vitest";

import renderFooter from "../lib/modules/render-footer";
import type { DocumentCompany } from "../lib/types";

describe("renderFooter", () => {
  test("should print the name and place left, phone and e-mail right", () => {
    expect(
      renderFooter({
        name: "Örnek Oto Servis",
        address: "Sanayi Cad. No: 48/B\nPendik / İstanbul",
        phone: "0216 555 01 23",
        email: "servis@ornekotoservis.com.tr",
        website: "ornekotoservis.com.tr",
      })
    ).toBe(
      '<footer class="hd-footer">' +
        '<span class="hd-footer__start">ÖRNEK OTO SERVİS · PENDİK / İSTANBUL</span>' +
        '<span class="hd-footer__end">TELEFON 0216 555 01 23 · E-POSTA servis@ornekotoservis.com.tr</span>' +
        "</footer>"
    );
  });

  test("should capitalise the Turkish way", () => {
    expect(renderFooter({ name: "işçi ıhlamur" })).toContain(">İŞÇİ IHLAMUR<");
  });

  test("should take a one-line address whole and leave out what is absent", () => {
    expect(renderFooter({ name: "A", address: "Kadıköy" })).toBe(
      '<footer class="hd-footer"><span class="hd-footer__start">A · KADIKÖY</span></footer>'
    );
    expect(renderFooter({ name: "A", phone: null, email: " " })).toBe(
      '<footer class="hd-footer"><span class="hd-footer__start">A</span></footer>'
    );
    expect(renderFooter({ name: "A", email: "a@b.c" })).toContain(
      '<span class="hd-footer__end">E-POSTA a@b.c</span>'
    );
  });

  test("should print the company's own note above the rule, escaped, and nothing for a blank one", () => {
    const plain = renderFooter({ name: "A" });
    expect(
      renderFooter({ name: "A" }, { note: " Bizi seçtiniz <3\nSağ olun " })
    ).toBe(`<p class="hd-footnote">Bizi seçtiniz &lt;3\nSağ olun</p>${plain}`);
    expect(renderFooter({ name: "A" }, { note: " \n" })).toBe(plain);
    expect(() => renderFooter({ name: "A" }, { note: 3 as never })).toThrow(
      "renderFooter: note must be a string, received number"
    );
  });

  test("should escape every value", () => {
    expect(renderFooter({ name: "A", email: '"a"<b>&' })).toContain(
      "&quot;a&quot;&lt;b&gt;&amp;"
    );
    expect(renderFooter({ name: "<x>" })).toContain("&lt;X&gt;");
  });

  test("should refuse a company without a name and a field that is not text", () => {
    expect(() => renderFooter({} as DocumentCompany)).toThrow(
      "renderFooter: the company needs a name"
    );
    expect(() =>
      renderFooter({ name: "A", phone: 5551234 as unknown as string })
    ).toThrow("renderFooter: company.phone must be a string, received number");
  });
});
