// Price-cut line for the morning email. Reads market.json price histories; writes nothing.
// The robot checks Sun and RE/MAX twice a week, so the window is the last 7 days
// (a "since yesterday" count would read 0 on most mornings).
const DAY_MS = 86400000;

// Number of asking-price step-downs dated within the 7 days ending `today` (YYYY-MM-DD).
export function cutsInLast7(market, today) {
  const from = new Date(Date.parse(today) - 6 * DAY_MS).toISOString().slice(0, 10);
  let n = 0;
  for (const h of Object.values(market?.homes || {})) {
    const prices = (h?.prices || []).filter(p => p && p.date && p.price != null);
    for (let i = 1; i < prices.length; i++) {
      const d = prices[i].date;
      if (prices[i].price < prices[i - 1].price && d >= from && d <= today) n++;
    }
  }
  return n;
}

export function priceCutLine(market, today) {
  return `Price cuts in the last 7 days: ${cutsInLast7(market, today)}`;
}
