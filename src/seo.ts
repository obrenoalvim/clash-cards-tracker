import { CARDS, CATEGORY_META, REWARDS, type CardCategory } from "./data/cards";
import { LANGS, STRINGS, langPath, type Lang } from "./i18n";

const ORIGIN = "https://clash-cards-tracker.vercel.app";
const REPO = "https://github.com/obrenoalvim/clash-cards-tracker";
const FAQ_NUMBERS = [1, 2, 3, 4, 5];

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function jsonLd(data: object): string {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

export function renderHead(lang: Lang): string {
  const s = STRINGS[lang];
  const url = ORIGIN + langPath(lang);
  const title = escapeHtml(s.pageTitle);
  const description = escapeHtml(s.pageDescription);
  const image = `${ORIGIN}/og-banner.png`;

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${ORIGIN}${langPath(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Clash of Clans Tracker" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    jsonLd({
      "@type": "WebApplication",
      name: "Clash of Clans Tracker",
      url,
      inLanguage: lang,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      description: s.pageDescription,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      sameAs: REPO,
      author: { "@type": "Person", name: "Breno Alvim", url: "https://github.com/obrenoalvim" },
      isAccessibleForFree: true,
    }),
    jsonLd({
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: FAQ_NUMBERS.map((n) => ({
        "@type": "Question",
        name: s[`faqQ${n}`],
        acceptedAnswer: { "@type": "Answer", text: s[`faqA${n}`] },
      })),
    }),
  ].join("\n    ");
}

export function renderNoscript(lang: Lang): string {
  const s = STRINGS[lang];
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
  const categories = (Object.keys(CATEGORY_META) as CardCategory[]).map((category) => {
    const cards = CARDS.filter((c) => c.category === category);
    const lines = cards.map((c) => `${c.name}${c.hero ? ` (${c.hero})` : ""}: ${c.description[lang]}`);
    return `<h2>${escapeHtml(CATEGORY_META[category].short[lang])} (${cards.length})</h2>${list(lines)}`;
  });

  return [
    `<h1>${escapeHtml(s.pageTitle)}</h1>`,
    `<p>${escapeHtml(s.pageDescription)}</p>`,
    `<h2>${escapeHtml(s.milestoneRewards)}</h2>`,
    list(REWARDS.map((r) => `${r.count}: ${r.name[lang]}`)),
    `<h2>${escapeHtml(s.moreCardsTitle)}</h2>`,
    list(FAQ_NUMBERS.map((n) => s[`moreCardsItem${n}`])),
    ...categories,
    `<h2>${escapeHtml(s.faqTitle)}</h2>`,
    ...FAQ_NUMBERS.map((n) => `<h3>${escapeHtml(s[`faqQ${n}`])}</h3><p>${escapeHtml(s[`faqA${n}`])}</p>`),
  ].join("\n");
}

export function renderPage(template: string, lang: Lang): string {
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace("<!--seo-head-->", () => renderHead(lang))
    .replace("<!--seo-body-->", () => `<noscript>${renderNoscript(lang)}</noscript>`);
}
