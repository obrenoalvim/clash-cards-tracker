import { CARDS, CATEGORY_META, type Card, type CardCategory } from "./data/cards";

export interface Account {
  id: string;
  name: string;
  collection: Record<string, number>;
}

export interface Swap {
  give: Card;
  take: Card;
}

export interface PairSuggestion {
  a: Account;
  b: Account;
  freeSwaps: Swap[];
}

export interface MainPlanSwap extends Swap {
  other: Account;
}

export interface FriendComparison {
  swaps: Swap[];
  theirSpares: Card[];
  mySpares: Card[];
}

const CATEGORIES = Object.keys(CATEGORY_META) as CardCategory[];

export function computeTradeSuggestions(accounts: Account[], mainId: string | null): PairSuggestion[] {
  const result: PairSuggestion[] = [];
  for (let i = 0; i < accounts.length; i++) {
    for (let j = i + 1; j < accounts.length; j++) {
      const a = accounts[i];
      const b = accounts[j];
      const freeSwaps: Swap[] = [];
      CATEGORIES.forEach((cat) => {
        const aToB = CARDS.filter(
          (c) => c.category === cat && (a.collection[c.id] || 0) >= 2 && (b.collection[c.id] || 0) === 0
        );
        const bToA = CARDS.filter(
          (c) => c.category === cat && (b.collection[c.id] || 0) >= 2 && (a.collection[c.id] || 0) === 0
        );
        const matched = Math.min(aToB.length, bToA.length);
        for (let k = 0; k < matched; k++) freeSwaps.push({ give: aToB[k], take: bToA[k] });
      });
      if (freeSwaps.length > 0) result.push({ a, b, freeSwaps });
    }
  }
  const isMainPair = (p: PairSuggestion) => p.a.id === mainId || p.b.id === mainId;
  return result.sort((x, y) => Number(!isMainPair(x)) - Number(!isMainPair(y)));
}

export function compareWithFriend(
  mine: Account["collection"],
  theirs: Account["collection"]
): FriendComparison {
  const [pair] = computeTradeSuggestions(
    [
      { id: "mine", name: "", collection: mine },
      { id: "theirs", name: "", collection: theirs },
    ],
    null
  );
  return {
    swaps: pair?.freeSwaps ?? [],
    theirSpares: CARDS.filter((c) => (theirs[c.id] || 0) >= 2 && !mine[c.id]),
    mySpares: CARDS.filter((c) => (mine[c.id] || 0) >= 2 && !theirs[c.id]),
  };
}

export function buildMainPlan(accounts: Account[], mainId: string | null): MainPlanSwap[] {
  const main = accounts.find((a) => a.id === mainId);
  if (!main) return [];
  const givenByMain: Record<string, number> = {};
  const requested = new Set<string>();
  const plan: MainPlanSwap[] = [];

  accounts.forEach((other) => {
    if (other.id === main.id) return;
    CATEGORIES.forEach((cat) => {
      const gives = CARDS.filter(
        (c) =>
          c.category === cat &&
          (main.collection[c.id] || 0) >= 2 &&
          (givenByMain[c.id] || 0) < (main.collection[c.id] || 0) - 1 &&
          (other.collection[c.id] || 0) === 0
      );
      const takes = CARDS.filter(
        (c) =>
          c.category === cat &&
          (other.collection[c.id] || 0) >= 2 &&
          (main.collection[c.id] || 0) === 0 &&
          !requested.has(c.id)
      );
      const matched = Math.min(gives.length, takes.length);
      for (let k = 0; k < matched; k++) {
        const give = gives[k];
        const take = takes[k];
        givenByMain[give.id] = (givenByMain[give.id] || 0) + 1;
        requested.add(take.id);
        plan.push({ give, take, other });
      }
    });
  });

  return plan;
}
