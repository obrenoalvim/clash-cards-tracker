export function restoreCardCount<T extends { id: string; collection: Record<string, number> }>(
  accounts: T[],
  accountId: string,
  cardId: string,
  count: number
): T[] {
  return accounts.map((a) =>
    a.id === accountId ? { ...a, collection: { ...a.collection, [cardId]: count } } : a
  );
}

export function restoreAccount<T>(accounts: T[], account: T, index: number): T[] {
  const next = [...accounts];
  next.splice(index, 0, account);
  return next;
}
