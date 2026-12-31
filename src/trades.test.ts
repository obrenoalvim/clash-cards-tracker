import { describe, expect, it } from "vitest";
import { buildMainPlan, computeTradeSuggestions, type Account } from "./trades";

const A = "barbarian-puppet";
const B = "rage-vial";
const C = "earthquake-boots";
const D = "vampstache";
const PET = "lassi";

const account = (id: string, collection: Record<string, number>): Account => ({
  id,
  name: id,
  collection,
});

describe("buildMainPlan", () => {
  it("gives each duplicate once when the main account has only one spare", () => {
    const accounts = [
      account("main", { [A]: 2 }),
      account("two", { [B]: 2 }),
      account("three", { [C]: 2 }),
    ];
    const plan = buildMainPlan(accounts, "main");
    expect(plan.map((s) => [s.give.id, s.take.id])).toEqual([[A, B]]);
  });

  it("gives the same duplicate to each account while spares remain", () => {
    const accounts = [
      account("main", { [A]: 3 }),
      account("two", { [B]: 2 }),
      account("three", { [C]: 2 }),
    ];
    const plan = buildMainPlan(accounts, "main");
    expect(plan.map((s) => [s.give.id, s.take.id])).toEqual([
      [A, B],
      [A, C],
    ]);
  });

  it("requests a missing card only once across accounts", () => {
    const accounts = [
      account("main", { [A]: 2, [D]: 2 }),
      account("two", { [B]: 2 }),
      account("three", { [B]: 2 }),
    ];
    const plan = buildMainPlan(accounts, "main");
    expect(plan.map((s) => s.take.id)).toEqual([B]);
  });

  it("finds no trade across different categories", () => {
    const accounts = [account("main", { [A]: 2 }), account("two", { [PET]: 2 })];
    expect(buildMainPlan(accounts, "main")).toEqual([]);
    expect(computeTradeSuggestions(accounts, "main")).toEqual([]);
  });
});
