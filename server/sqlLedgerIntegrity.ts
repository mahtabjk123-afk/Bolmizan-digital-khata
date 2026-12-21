import crypto from 'node:crypto';

export interface SqlLedgerHashInput {
  id: string;
  terminalId: string;
  customerName: string;
  customerPhone: string | null;
  entryType: string;
  amountPaisa: number;
  note: string | null;
  voiceTranscript: string | null;
  prevHash: string;
  createdAt: string;
}

export function computeSqlLedgerEntryHash(data: SqlLedgerHashInput): string {
  const canonical = JSON.stringify([
    2,
    data.prevHash,
    data.id,
    data.terminalId,
    data.customerName,
    data.customerPhone,
    data.entryType,
    data.amountPaisa,
    data.note,
    data.voiceTranscript,
    data.createdAt,
  ]);
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function computeLegacySqlLedgerEntryHash(data: Omit<SqlLedgerHashInput, 'customerPhone' | 'note' | 'voiceTranscript'>): string {
  const raw = `${data.prevHash}|${data.id}|${data.terminalId}|${data.customerName}|${data.entryType}|${data.amountPaisa}|${data.createdAt}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}
