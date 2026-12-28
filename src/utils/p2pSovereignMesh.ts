export interface LedgerTx { id: string; timestamp: number; amount: number; type: 'CREDIT' | 'DEBIT'; partyPhone: string; note: string; prevHash: string; hash: string; }
export class P2PSovereignMesh {
  static async createChainedTx(tx: Omit<LedgerTx, 'prevHash' | 'hash'>, lastHash: string): Promise<LedgerTx> {
    const raw = `${tx.id}|${tx.timestamp}|${tx.amount}|${tx.type}|${tx.partyPhone}|${lastHash}`;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const hash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    return { ...tx, prevHash: lastHash, hash };
  }
  static packDeltaForOfflineTransfer(transactions: LedgerTx[]): string {
    const minimal = transactions.map((t) => [t.id, t.timestamp, t.amount, t.type === 'CREDIT' ? 1 : 0, t.partyPhone, t.note, t.prevHash.slice(0, 12), t.hash.slice(0, 12)]);
    return btoa(unescape(encodeURIComponent(JSON.stringify(minimal))));
  }
  static mergeLedgers(localLedger: LedgerTx[], incomingLedger: LedgerTx[]): LedgerTx[] {
    const map = new Map<string, LedgerTx>();
    for (const item of localLedger) map.set(item.id, item);
    for (const item of incomingLedger) if (!map.has(item.id)) map.set(item.id, item);
    return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp);
  }
}
