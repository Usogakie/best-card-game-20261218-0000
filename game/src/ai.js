// Captain AI: five readable personalities. Pure functions over (hand, ledCard, trump, rng).
export function legalCards(hand, ledCard) {
  if (!ledCard) return hand.slice();
  const follow = hand.filter((c) => c.suit === ledCard.suit);
  return follow.length ? follow : hand.slice();
}
export function trickPower(card, ledSuit, trump, stormId, bonus) {
  let p = card.rank + (bonus || 0);
  if (card.suit === trump) p += 20 + (stormId === "surge" ? 3 : 0);
  else if (card.suit === ledSuit) p += 10;
  return p;
}
export function beats(a, b, ledSuit, trump, stormId, bonusA, bonusB) {
  const pa = trickPower(a, ledSuit, trump, stormId, bonusA);
  const pb = trickPower(b, ledSuit, trump, stormId, bonusB);
  return stormId === "undertow" ? pa < pb : pa > pb;
}
const byRank = (arr) => arr.slice().sort((x, y) => x.rank - y.rank);
export function chooseAiCard(style, hand, ledCard, trump, stormId, rng) {
  const legal = legalCards(hand, ledCard);
  const sorted = byRank(legal);
  if (!ledCard) {
    // Leading the trick.
    if (style === "aggressive") return sorted[sorted.length - 1];
    if (style === "hoarder") return sorted[0];
    if (style === "bluffer") { const t = legal.filter((c) => c.suit === trump); return t.length && rng() < 0.7 ? byRank(t)[0] : legal[Math.floor(rng() * legal.length)]; }
    if (style === "storm") { const s = legal.filter((c) => c.suit === "storm" || c.suit === trump); return s.length ? byRank(s)[byRank(s).length - 1] : sorted[sorted.length - 1]; }
    return sorted[Math.floor(sorted.length / 2)]; // defensive leads mid
  }
  const winners = legal.filter((c) => beats(c, ledCard, ledCard.suit, trump, stormId, 0, 0));
  const losers = legal.filter((c) => !winners.includes(c));
  if (style === "aggressive") return winners.length ? byRank(winners)[byRank(winners).length - 1] : sorted[0];
  if (style === "hoarder") return (ledCard.rank >= 9 && winners.length) ? byRank(winners)[0] : (losers.length ? byRank(losers)[0] : byRank(winners)[0]);
  if (style === "bluffer") return rng() < 0.45 ? legal[Math.floor(rng() * legal.length)] : (winners.length ? byRank(winners)[0] : sorted[0]);
  if (style === "storm") {
    const stormWin = winners.filter((c) => c.suit === "storm" || c.suit === trump);
    if (stormWin.length) return byRank(stormWin)[0];
    return winners.length ? byRank(winners)[0] : sorted[0];
  }
  // defensive: cheapest win, otherwise shed the lowest card
  return winners.length ? byRank(winners)[0] : sorted[0];
}
