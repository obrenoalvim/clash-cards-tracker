import { describe, expect, it } from "vitest";
import { LANGS } from "@/i18n";
import { CARDS, REWARDS, type CardCategory } from "./cards";

const EXPECTED_TOTALS: Record<CardCategory, number> = {
  "common-equipment": 24,
  "epic-equipment": 19,
  pet: 12,
  hero: 6,
};

describe("card roster", () => {
  it("has exactly 61 cards", () => {
    expect(CARDS.length).toBe(61);
  });

  it("matches the official per-category split (24/19/12/6)", () => {
    const counts: Record<string, number> = {};
    for (const card of CARDS) {
      counts[card.category] = (counts[card.category] ?? 0) + 1;
    }
    expect(counts).toEqual(EXPECTED_TOTALS);
  });

  it("has a final milestone that matches the full collection", () => {
    expect(REWARDS[REWARDS.length - 1].count).toBe(CARDS.length);
  });

  it("has no duplicate ids", () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every card has a non-empty imageUrl and wikiUrl", () => {
    for (const card of CARDS) {
      expect(card.imageUrl, `${card.id} imageUrl`).toMatch(/^https:\/\//);
      expect(card.wikiUrl, `${card.id} wikiUrl`).toMatch(/^https:\/\//);
    }
  });

  it("every card has a description in every language", () => {
    for (const card of CARDS) {
      for (const lang of LANGS) {
        expect(card.description[lang], `${card.id} description ${lang}`).toBeTruthy();
      }
    }
  });
});
