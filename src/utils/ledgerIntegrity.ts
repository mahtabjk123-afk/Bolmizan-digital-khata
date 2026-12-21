import type { LedgerBackupRecord } from './ledgerBackup';

export const LEDGER_GENESIS_HASH = 'GENESIS-BOLMIZAN';
const HASH_PREFIX = 'sha256:';

export interface JournalPosting {
  account: 'CASH_ON_HAND' | 'CUSTOMER_RECEIVABLE' | 'MERCHANT_TRADE_CLEARING';
  side: 'DEBIT' | 'CREDIT';
  amountMinor: number;
  currency: 'PKR';
}

export function buildBalancedJournal(
  type: 'PAID' | 'UDHAAR' | 'BARTER' | 'REVERSAL',
  amount: number,
  options: { settlementOfId?: string; reversalOf?: JournalPosting[] } = {},
): JournalPosting[] {
  if (type === 'BARTER') return [];
  if (type === 'REVERSAL') {
    if (!options.reversalOf?.length) throw new Error('Original journal postings are required to reverse this entry.');
    return options.reversalOf.map((posting) => ({
      ...posting,
      side: posting.side === 'DEBIT' ? 'CREDIT' : 'DEBIT',
    }));
  }
  const amountMinor = Math.round(amount * 100);
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) throw new Error('Entry amount cannot be posted safely in minor currency units.');
  if (type === 'UDHAAR') {
    return [
      { account: 'CUSTOMER_RECEIVABLE', side: 'DEBIT', amountMinor, currency: 'PKR' },
      { account: 'MERCHANT_TRADE_CLEARING', side: 'CREDIT', amountMinor, currency: 'PKR' },
    ];
  }
  return [
    { account: 'CASH_ON_HAND', side: 'DEBIT', amountMinor, currency: 'PKR' },
    {
      account: options.settlementOfId ? 'CUSTOMER_RECEIVABLE' : 'MERCHANT_TRADE_CLEARING',
      side: 'CREDIT',
      amountMinor,
      currency: 'PKR',
    },
  ];
}

export function isBalancedJournal(postings: JournalPosting[]): boolean {
  if (!postings.length) return false;
  if (postings.some((posting) => !Number.isSafeInteger(posting.amountMinor) || posting.amountMinor <= 0)) return false;
  const debits = postings.filter((posting) => posting.side === 'DEBIT').reduce((sum, posting) => sum + posting.amountMinor, 0);
  const credits = postings.filter((posting) => posting.side === 'CREDIT').reduce((sum, posting) => sum + posting.amountMinor, 0);
  return Number.isSafeInteger(debits) && debits === credits;
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== 'chainHash' && key !== 'prevHash')
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, child]) => [key, stableValue(child)]),
  );
}

async function hashEntry(previousHash: string, entry: Record<string, unknown>): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser crypto is unavailable.');
  const canonical = JSON.stringify({ previousHash, entry: stableValue(entry) });
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${HASH_PREFIX}${hex}`;
}

export async function appendHashChainedEntry<T extends Record<string, unknown>>(
  entry: T,
  previousHash: string = LEDGER_GENESIS_HASH,
): Promise<T & { prevHash: string; chainHash: string }> {
  return {
    ...entry,
    prevHash: previousHash,
    chainHash: await hashEntry(previousHash, entry),
  };
}

export async function upgradeLedgerHashChain(
  newestFirst: LedgerBackupRecord[],
): Promise<{ records: LedgerBackupRecord[]; migrated: boolean }> {
  const hasModernChain = newestFirst.some((entry) => entry.chainHash?.startsWith(HASH_PREFIX));
  if (hasModernChain && !(await verifyLedgerHashChain(newestFirst))) {
    throw new Error('Ledger hash chain is invalid; refusing to rewrite it.');
  }
  if (newestFirst.every((entry) => entry.chainHash?.startsWith(HASH_PREFIX))) {
    return { records: newestFirst, migrated: false };
  }

  const rebuiltOldestFirst: LedgerBackupRecord[] = [];
  const rebuiltById = new Map<string, LedgerBackupRecord>();
  let previousHash = LEDGER_GENESIS_HASH;
  for (let index = newestFirst.length - 1; index >= 0; index -= 1) {
    const source = newestFirst[index];
    let journal = source.journal;
    if (!journal && source.type === 'PAID') journal = buildBalancedJournal('PAID', source.amount, { settlementOfId: source.settlementOfId });
    if (!journal && source.type === 'UDHAAR') journal = buildBalancedJournal('UDHAAR', source.amount);
    if (!journal && source.type === 'BARTER') journal = [];
    if (!journal && source.type === 'REVERSAL') {
      const original = source.reversalOfId ? rebuiltById.get(source.reversalOfId) : undefined;
      if (!original?.journal?.length) throw new Error('Cannot migrate reversal without its original journal entry.');
      journal = buildBalancedJournal('REVERSAL', source.amount, { reversalOf: original.journal });
    }

    const { chainHash: _oldChainHash, prevHash: _oldPrevHash, ...fields } = source;
    const rebuilt = await appendHashChainedEntry({ ...fields, journal }, previousHash);
    rebuiltOldestFirst.push(rebuilt);
    rebuiltById.set(rebuilt.id, rebuilt);
    previousHash = rebuilt.chainHash;
  }
  return { records: rebuiltOldestFirst.reverse(), migrated: true };
}

export async function verifyLedgerHashChain(
  newestFirst: Array<Partial<LedgerBackupRecord> & Pick<LedgerBackupRecord, 'prevHash' | 'chainHash'>>,
): Promise<boolean> {
  let previousHash = LEDGER_GENESIS_HASH;
  const olderEntries = new Map<string, Partial<LedgerBackupRecord>>();
  for (let index = newestFirst.length - 1; index >= 0; index -= 1) {
    const entry = newestFirst[index];
    if (!entry.chainHash?.startsWith(HASH_PREFIX)) {
      previousHash = entry.chainHash || LEDGER_GENESIS_HASH;
      if (entry.id) olderEntries.set(entry.id, entry);
      continue;
    }
    if (entry.prevHash !== previousHash) return false;
    const expectedHash = await hashEntry(previousHash, newestFirst[index] as Record<string, unknown>);
    if (entry.chainHash !== expectedHash) return false;
    if (entry.journal?.length && !isBalancedJournal(entry.journal)) return false;
    if (entry.type === 'REVERSAL') {
      const original = entry.reversalOfId ? olderEntries.get(entry.reversalOfId) : undefined;
      if (!original) return false;
      const originalPostings = original.journal || [];
      const expectedReversal = originalPostings.map((posting) => ({
        ...posting,
        side: posting.side === 'DEBIT' ? 'CREDIT' : 'DEBIT',
      }));
      if (JSON.stringify(entry.journal || []) !== JSON.stringify(expectedReversal)) return false;
    } else if (entry.type !== 'BARTER' && (!entry.journal || entry.journal.length === 0)) {
      return false;
    } else if (entry.type === 'BARTER' && (entry.journal?.length || 0) > 0) {
      return false;
    }
    previousHash = entry.chainHash;
    if (entry.id) olderEntries.set(entry.id, entry);
  }
  return true;
}

export function getActiveLedgerRecords<T extends LedgerBackupRecord>(records: T[]): T[] {
  const reversedIds = new Set(
    records.flatMap((record) =>
      record.type === 'REVERSAL' && record.reversalOfId ? [record.reversalOfId] : [],
    ),
  );
  return records.filter((record) => record.type !== 'REVERSAL' && !reversedIds.has(record.id));
}

export function isLedgerRecordReversed(
  recordId: string,
  records: Array<Pick<LedgerBackupRecord, 'type' | 'reversalOfId'>>,
): boolean {
  return records.some((record) => record.type === 'REVERSAL' && record.reversalOfId === recordId);
}
