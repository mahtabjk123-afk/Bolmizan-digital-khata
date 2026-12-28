export interface RemittanceOrder { id: string; userCountry: string; fromCurrency: string; toCurrency: string; amountUSD: number; rate: number; }
export interface MatchedSettlement { senderOrderId: string; receiverOrderId: string; settledAmountUSD: number; feeSavedPercent: number; }

export class P2PRemittanceMatcher {
  static matchOrders(senders: RemittanceOrder[], receivers: RemittanceOrder[]): MatchedSettlement[] {
    const matches: MatchedSettlement[] = [];
    const usedReceivers = new Set<string>();
    for (const s of senders) {
      for (const r of receivers) {
        if (usedReceivers.has(r.id)) continue;
        if (s.fromCurrency === r.toCurrency && s.toCurrency === r.fromCurrency) {
          const settled = Math.min(s.amountUSD, r.amountUSD);
          matches.push({ senderOrderId: s.id, receiverOrderId: r.id, settledAmountUSD: settled, feeSavedPercent: 6.5 });
          usedReceivers.add(r.id);
          break;
        }
      }
    }
    return matches;
  }
}
