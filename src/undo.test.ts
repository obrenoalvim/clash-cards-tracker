import { describe, expect, it } from "vitest";
import { restoreAccount, restoreCardCount } from "./undo";

describe("restoreCardCount", () => {
  it("devolve a contagem exata na conta certa", () => {
    const accounts: { id: string; collection: Record<string, number> }[] = [
      { id: "a", collection: { "card-1": 2 } },
      { id: "b", collection: {} },
    ];
    const result = restoreCardCount(accounts, "a", "card-1", 5);
    expect(result[0].collection["card-1"]).toBe(5);
    expect(result[1]).toBe(accounts[1]);
  });
});

describe("restoreAccount", () => {
  it("devolve a conta na posição original", () => {
    const accounts = ["x", "z"];
    expect(restoreAccount(accounts, "y", 1)).toEqual(["x", "y", "z"]);
  });
});
