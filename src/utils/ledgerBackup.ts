import type { JournalPosting } from './ledgerIntegrity';

export type LedgerBackupRecord = {
  id: string;
  role: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  type: 'PAID' | 'UDHAAR' | 'BARTER' | 'REVERSAL';
  details: string;
  extra: string;
  createdAt: number;
  chainHash?: string;
  prevHash?: string;
  reversalOfId?: string;
  settlementOfId?: string;
  journal?: JournalPosting[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isJournalPosting(value: unknown): value is JournalPosting {
  if (!isRecord(value)) return false;
  return (
    (value.account === 'CASH_ON_HAND' || value.account === 'CUSTOMER_RECEIVABLE' || value.account === 'MERCHANT_TRADE_CLEARING') &&
    (value.side === 'DEBIT' || value.side === 'CREDIT') &&
    Number.isSafeInteger(value.amountMinor) &&
    Number(value.amountMinor) > 0 &&
    value.currency === 'PKR'
  );
}

export function parseLedgerBackup(json: string): LedgerBackupRecord[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }

  if (!Array.isArray(parsed)) return null;

  const records: LedgerBackupRecord[] = [];
  for (const value of parsed) {
    if (!isRecord(value)) return null;

    const id = typeof value.id === 'string' ? value.id.trim() : '';
    const customerName = typeof value.customerName === 'string' ? value.customerName.trim() : '';
    const role = value.role === undefined ? 'SHOP' : value.role;
    const customerPhone = value.customerPhone === undefined ? '' : value.customerPhone;
    const details = value.details === undefined ? '' : value.details;
    const extra = value.extra === undefined ? '' : value.extra;
    const createdAt = value.createdAt;
    const journal = value.journal;

    if (
      !id ||
      !customerName ||
      typeof role !== 'string' ||
      !role.trim() ||
      typeof customerPhone !== 'string' ||
      typeof details !== 'string' ||
      typeof extra !== 'string' ||
      typeof value.amount !== 'number' ||
      !Number.isFinite(value.amount) ||
      value.amount <= 0 ||
      (value.type !== 'PAID' && value.type !== 'UDHAAR' && value.type !== 'BARTER' && value.type !== 'REVERSAL') ||
      (value.type === 'REVERSAL' && (typeof value.reversalOfId !== 'string' || !value.reversalOfId.trim())) ||
      (value.settlementOfId !== undefined && (typeof value.settlementOfId !== 'string' || !value.settlementOfId.trim())) ||
      (journal !== undefined && (!Array.isArray(journal) || journal.some((posting) => !isJournalPosting(posting)))) ||
      typeof createdAt !== 'number' ||
      !Number.isFinite(createdAt) ||
      createdAt <= 0 ||
      (value.chainHash !== undefined && typeof value.chainHash !== 'string') ||
      (value.prevHash !== undefined && typeof value.prevHash !== 'string')
    ) {
      return null;
    }

    records.push({
      id,
      role,
      customerName,
      customerPhone,
      amount: value.amount,
      type: value.type,
      details,
      extra,
      createdAt,
      ...(typeof value.chainHash === 'string' ? { chainHash: value.chainHash } : {}),
      ...(typeof value.prevHash === 'string' ? { prevHash: value.prevHash } : {}),
      ...(typeof value.reversalOfId === 'string' ? { reversalOfId: value.reversalOfId } : {}),
      ...(typeof value.settlementOfId === 'string' ? { settlementOfId: value.settlementOfId } : {}),
      ...(Array.isArray(journal) ? { journal } : {}),
    });
  }

  return records;
}
