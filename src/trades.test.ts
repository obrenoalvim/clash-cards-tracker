import { describe, expect, it } from "vitest";
import { buildMainPlan, compareWithFriend, computeTradeSuggestions, type Account } from "./trades";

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

describe("compareWithFriend", () => {
  it("pairs duplicates of the same category and lists each side's useful spares", () => {
    const result = compareWithFriend({ [A]: 2, [PET]: 2 }, { [B]: 3, [C]: 1 });
    expect(result.swaps.map((s) => [s.give.id, s.take.id])).toEqual([[A, B]]);
    expect(result.theirSpares.map((c) => c.id)).toEqual([B]);
    expect(result.mySpares.map((c) => c.id)).toEqual([A, PET]);
  });

  it("offers nothing when both collections are the same", () => {
    expect(compareWithFriend({ [A]: 2 }, { [A]: 2 })).toEqual({ swaps: [], theirSpares: [], mySpares: [] });
  });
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
