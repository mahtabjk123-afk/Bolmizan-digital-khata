export interface ImportedRecord {
  party: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  sourceSystem: string;
}

export class UniversalUniverseBridge {
  static absorbAnySoftwareData(raw: string): ImportedRecord[] {
    const clean = raw.trim();
    if (!clean) return [];
    const out: ImportedRecord[] = [];

    if (clean.startsWith('[') || clean.startsWith('{')) {
      try {
        const parsed = JSON.parse(clean);
        const arr = Array.isArray(parsed) ? parsed : (parsed.records || parsed.data || parsed.entries || [parsed]);
        for (const item of arr) {
          const party = String(item.party || item.customer || item.merchant || item.name || item.account || 'Global Entity');
          const amt = Math.abs(Number(item.amount || item.balance || item.total || item.debit || item.credit || 0));
          const isCr = String(item.type || item.status || '').toUpperCase().includes('CR') || Number(item.credit || 0) > 0;
          if (amt > 0) out.push({ party, amount: amt, type: isCr ? 'CREDIT' : 'DEBIT', sourceSystem: 'ERP/API JSON' });
        }
        return out;
      } catch {}
    }

    for (const line of clean.split(/\r?\n/)) {
      const m = line.match(/(\d+(?:\.\d+)?)/);
      if (!m) continue;
      const amount = Math.round(Number(m[1]));
      if (amount <= 0) continue;
      const isCr = /jama|credit|cr|received|wasool|paid|inflow/i.test(line);
      const party = line.replace(/(\d+(?:\.\d+)?)/g, '').replace(/[,;|:\t-]+/g, ' ').replace(/\b(udhar|jama|debit|credit|dr|cr|rs|pkr|usd|eur|sar|aed)\b/gi, '').trim() || 'Universal Entity';
      out.push({ party, amount, type: isCr ? 'CREDIT' : 'DEBIT', sourceSystem: 'Excel/CSV/Khata' });
    }
    return out;
  }
}
