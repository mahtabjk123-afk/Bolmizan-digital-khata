export interface MandiQuote { commodity: string; city: string; pricePerUnit: number; unit: string; timestamp: number; }
export interface ArbitrageOpportunity { commodity: string; buyCity: string; sellCity: string; buyPrice: number; sellPrice: number; netSpreadPercent: number; }

export class SupplyChainArbitrageEngine {
  static findArbitrageGaps(quotes: MandiQuote[], minMarginPercent = 8): ArbitrageOpportunity[] {
    const grouped = new Map<string, MandiQuote[]>();
    for (const q of quotes) {
      const key = q.commodity.toLowerCase().trim();
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(q);
    }
    const opportunities: ArbitrageOpportunity[] = [];
    for (const [commodity, list] of grouped.entries()) {
      if (list.length < 2) continue;
      list.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
      const lowest = list[0];
      const highest = list[list.length - 1];
      const spread = ((highest.pricePerUnit - lowest.pricePerUnit) / lowest.pricePerUnit) * 100;
      if (spread >= minMarginPercent) {
        opportunities.push({
          commodity: commodity.toUpperCase(),
          buyCity: lowest.city,
          sellCity: highest.city,
          buyPrice: lowest.pricePerUnit,
          sellPrice: highest.pricePerUnit,
          netSpreadPercent: Number(spread.toFixed(2)),
        });
      }
    }
    return opportunities.sort((a, b) => b.netSpreadPercent - a.netSpreadPercent);
  }
}
