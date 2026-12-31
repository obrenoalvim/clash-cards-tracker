import { describe, expect, it } from "vitest";
import { CARDS } from "./data/cards";
import { LANGS, STRINGS, langPath } from "./i18n";
import { renderPage } from "./seo";
import template from "../index.html?raw";

describe.each(LANGS)("page in %s", (lang) => {
  const html = renderPage(template, lang);

  it("points to itself and to every other language", () => {
    expect(html).toContain(`<html lang="${lang}">`);
    expect(html).toContain(`rel="canonical" href="https://clash-cards-tracker.vercel.app${langPath(lang)}"`);
    for (const other of LANGS) expect(html).toContain(`hreflang="${other}"`);
    expect(html).not.toContain("<!--seo");
  });

  it("has valid structured data with the visible FAQ", () => {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(blocks.map((b) => b["@type"])).toEqual(["WebApplication", "FAQPage"]);
    expect(blocks[1].mainEntity[0].name).toBe(STRINGS[lang].faqQ1);
  });

  it("lists every card without JavaScript", () => {
    for (const card of CARDS) expect(html).toContain(`<li>${card.name}`);
  });
});
