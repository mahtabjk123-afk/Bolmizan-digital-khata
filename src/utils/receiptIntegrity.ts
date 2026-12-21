export function parseExplicitPkrAmount(text: string): number | null {
  let normalized = text.normalize('NFC')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[٬،]/g, ',');

  const matches = [
    normalized.match(/(?:PKR|Rs\.?)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i),
    normalized.match(/(?:روپے|روپي|روپیہ|روپيه)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i),
    normalized.match(/([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s*(?:روپے|روپي|روپیہ|روپيه)/i),
  ];

  for (const match of matches) {
    if (!match) continue;
    const raw = match[1].replace(/,/g, '');
    if (/\.\d{1,2}$/.test(raw)) {
      const parts = raw.split('.');
      if (parts[1].length === 2 && parts[1] === '00') return Number(parts[0]);
      return null;
    }
    if (raw.includes('.')) return null;
    const value = Number(raw);
    if (Number.isSafeInteger(value) && value >= 0) return value;
  }
  return null;
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
