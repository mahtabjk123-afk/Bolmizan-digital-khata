export interface DailyLedgerSummary {
  entryCount: number;
  paidCount: number;
  paidAmount: number;
  dueCount: number;
  dueAmount: number;
  barterCount: number;
  barterReferenceAmount: number;
}

export function summarizeDailyLedger(
  entries: Array<{ createdAt: number; type: string; amount: number }>,
  day = new Date(),
): DailyLedgerSummary {
  const dayKey = day.toDateString();
  const summary: DailyLedgerSummary = {
    entryCount: 0,
    paidCount: 0,
    paidAmount: 0,
    dueCount: 0,
    dueAmount: 0,
    barterCount: 0,
    barterReferenceAmount: 0,
  };

  for (const entry of entries) {
    if (!Number.isFinite(entry.createdAt) || new Date(entry.createdAt).toDateString() !== dayKey) continue;
    if (!Number.isFinite(entry.amount) || entry.amount < 0) continue;
    if (entry.type === 'PAID') {
      summary.entryCount += 1;
      summary.paidCount += 1;
      summary.paidAmount += entry.amount;
    } else if (entry.type === 'UDHAAR') {
      summary.entryCount += 1;
      summary.dueCount += 1;
      summary.dueAmount += entry.amount;
    } else if (entry.type === 'BARTER') {
      summary.entryCount += 1;
      summary.barterCount += 1;
      summary.barterReferenceAmount += entry.amount;
    }
  }

  return summary;
}

export function dailyLedgerSpeech(summary: DailyLedgerSummary): string {
  return `Aaj ${summary.entryCount} entries darj hui. Wasool ki ${summary.paidCount} entries, Rs ${summary.paidAmount.toLocaleString()}. Baqi ki ${summary.dueCount} entries, Rs ${summary.dueAmount.toLocaleString()}. Non-cash barter ki ${summary.barterCount} entries, reference value Rs ${summary.barterReferenceAmount.toLocaleString()}.`;
}
