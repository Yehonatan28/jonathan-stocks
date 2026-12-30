/** How many shares fit a chosen loss: (account × risk%) ÷ (distance from entry to stop). */
export function positionSize(account: number, riskPct: number, entry: number, stop: number) {
  if (![account, riskPct, entry, stop].every((v) => Number.isFinite(v) && v > 0) || entry === stop || riskPct > 100) return null;
  const perShare = Math.abs(entry - stop);
  const budget = (account * riskPct) / 100;
  // never more shares than the account can pay for
  const shares = Math.floor(Math.min(budget / perShare, account / entry) + 1e-9);
  return { shares, cost: shares * entry, loss: shares * perShare, share: (shares * entry) / account, capped: budget / perShare > account / entry };
}
