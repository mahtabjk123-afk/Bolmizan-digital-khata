import type { LedgerBackupRecord } from './ledgerBackup';
import { parseLedgerBackup } from './ledgerBackup';

const BACKUP_FORMAT = 'bolmizan-encrypted-ledger-backup';
const BACKUP_VERSION = 1;
const RECOVERY_PREFIX = 'BMZ-RECOVERY-V1-';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const padded = value + '='.repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function getCrypto(): Crypto {
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser crypto is unavailable.');
  return globalThis.crypto;
}

function recoveryKeyBytes(recoveryKey: string): Uint8Array {
  if (!recoveryKey.startsWith(RECOVERY_PREFIX)) throw new Error('Recovery card key format is invalid.');
  const encoded = recoveryKey.slice(RECOVERY_PREFIX.length);
  const bytes = base64ToBytes(encoded.replace(/-/g, '+').replace(/_/g, '/'));
  if (bytes.length !== 32) throw new Error('Recovery card key length is invalid.');
  return bytes;
}

export function generateLedgerRecoveryKey(): string {
  const bytes = getCrypto().getRandomValues(new Uint8Array(32));
  return `${RECOVERY_PREFIX}${bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')}`;
}

export async function encryptLedgerBackup(
  records: LedgerBackupRecord[],
  recoveryKey: string,
): Promise<string> {
  const cryptoApi = getCrypto();
  const key = await cryptoApi.subtle.importKey('raw', toArrayBuffer(recoveryKeyBytes(recoveryKey)), 'AES-GCM', false, ['encrypt']);
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const plaintext = JSON.stringify({
    format: 'bolmizan-ledger',
    version: 2,
    exportedAt: new Date().toISOString(),
    records,
  });
  const ciphertext = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    toArrayBuffer(new TextEncoder().encode(plaintext)),
  );
  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    cipher: 'AES-256-GCM',
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  });
}

export async function decryptLedgerBackup(
  serialized: string,
  recoveryKey: string,
): Promise<LedgerBackupRecord[]> {
  let envelope: unknown;
  try {
    envelope = JSON.parse(serialized);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }
  if (
    typeof envelope !== 'object' ||
    envelope === null ||
    (envelope as Record<string, unknown>).format !== BACKUP_FORMAT ||
    (envelope as Record<string, unknown>).version !== BACKUP_VERSION ||
    typeof (envelope as Record<string, unknown>).iv !== 'string' ||
    typeof (envelope as Record<string, unknown>).ciphertext !== 'string'
  ) {
    throw new Error('Encrypted backup format is unsupported.');
  }
  try {
    const cryptoApi = getCrypto();
    const key = await cryptoApi.subtle.importKey('raw', toArrayBuffer(recoveryKeyBytes(recoveryKey)), 'AES-GCM', false, ['decrypt']);
    const plaintext = await cryptoApi.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(base64ToBytes((envelope as Record<string, string>).iv)) },
      key,
      toArrayBuffer(base64ToBytes((envelope as Record<string, string>).ciphertext)),
    );
    const payload: unknown = JSON.parse(new TextDecoder().decode(plaintext));
    if (
      typeof payload !== 'object' ||
      payload === null ||
      (payload as Record<string, unknown>).format !== 'bolmizan-ledger' ||
      (payload as Record<string, unknown>).version !== 2 ||
      !Array.isArray((payload as Record<string, unknown>).records)
    ) {
      throw new Error('Decrypted backup contents are unsupported.');
    }
    const records = parseLedgerBackup(JSON.stringify((payload as Record<string, unknown>).records));
    if (!records) throw new Error('Decrypted backup contains invalid ledger records.');
    return records;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Decrypted backup')) throw error;
    throw new Error('Could not decrypt backup. Check that you scanned the matching recovery card.', { cause: error });
  }
}

export function createRecoveryCardHtml(recoveryKey: string, qrDataUrl: string): string {
  recoveryKeyBytes(recoveryKey);
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(qrDataUrl)) throw new Error('Recovery QR image is invalid.');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BolMizan Recovery Card</title><style>body{font-family:Arial,sans-serif;color:#10243a;max-width:680px;margin:32px auto;padding:24px;border:2px solid #10243a;border-radius:20px}h1{margin-bottom:4px}p{line-height:1.5}.key{overflow-wrap:anywhere;background:#f1f5f9;padding:12px;border-radius:8px;font:14px monospace}img{display:block;width:260px;height:260px;margin:22px auto}.warn{border-left:5px solid #dc2626;padding:12px;background:#fff1f2}@media print{body{margin:0;border:1px solid #10243a}}</style><h1>BolMizan Recovery Card</h1><p>Keep this card private and physically safe. To restore, you need this key and the matching encrypted backup file.</p><img src="${qrDataUrl}" alt="Recovery key QR"><div class="key">${recoveryKey}</div><p class="warn"><strong>Anyone with this card and your encrypted backup can read the entire ledger.</strong> Do not send this card over WhatsApp or store it with the backup. It is not a PIN, bank credential, or payment authorization.</p><button onclick="window.print()">Print recovery card</button></html>`;
}
