const ZW_ZERO = '\u200B';
const ZW_ONE = '\u200C';
const ZW_SEP = '\u200D';
const FALLBACK_PREFIX = '[HAQPROOF:';

export interface DecodedHaqText {
  visibleText: string;
  signedEnvelope: string;
}

function toZeroWidthBinary(base64: string): string {
  return base64
    .split('')
    .map((ch) =>
      ch
        .charCodeAt(0)
        .toString(2)
        .padStart(8, '0')
        .replace(/0/g, ZW_ZERO)
        .replace(/1/g, ZW_ONE)
    )
    .join(ZW_SEP);
}

function fromZeroWidthBinary(zw: string): string {
  const tokens = zw.split(ZW_SEP).filter(Boolean);
  if (!tokens.length) throw new Error('Empty zero-width payload');
  return tokens
    .map((tok) => {
      const bits = tok.replace(/\u200B/g, '0').replace(/\u200C/g, '1');
      if (!/^[01]{8}$/.test(bits)) throw new Error('Invalid zero-width bits');
      return String.fromCharCode(parseInt(bits, 2));
    })
    .join('');
}

export function encodeHaqText(visibleText: string, signedEnvelope: string): string {
  const base64 = Buffer.from(signedEnvelope, 'utf8').toString('base64');
  const zeroWidth = toZeroWidthBinary(base64);
  return `${visibleText}${zeroWidth}\n${FALLBACK_PREFIX}${base64}]`;
}

export function decodeHaqText(text: string): DecodedHaqText {
  try {
    const url = new URL(text.trim());
    const haqproof = url.searchParams.get('haqproof');
    if (haqproof) {
      return {
        visibleText: url.searchParams.get('visible') || '',
        signedEnvelope: Buffer.from(haqproof, 'base64url').toString('utf8'),
      };
    }
  } catch {}

  const zwMatch = text.match(/([\u200B\u200C\u200D]+)/);
  if (zwMatch) {
    try {
      const base64 = fromZeroWidthBinary(zwMatch[1]);
      const signedEnvelope = Buffer.from(base64, 'base64').toString('utf8');
      const stripped = text.replace(/[\u200B\u200C\u200D\uFEFF\u2063]/g, '');
      const visibleText = stripped.replace(/\r?\n?\[HAQPROOF:[A-Za-z0-9+/=]+\]\s*$/, '').trim();
      return { visibleText, signedEnvelope };
    } catch {}
  }

  const cleaned = text.replace(/[\u200B\u200C\u200D\uFEFF\u2063]/g, '');
  const fallbackMatch = cleaned.match(/^(.*?)\r?\n?\[HAQPROOF:([A-Za-z0-9+/=]+)\]\s*$/s);
  if (fallbackMatch) {
    return {
      visibleText: fallbackMatch[1].trim(),
      signedEnvelope: Buffer.from(fallbackMatch[2], 'base64').toString('utf8'),
    };
  }

  throw new Error('No HaqProof text signature found');
}

export function createHaqDeepLink(baseUrl: string, signedEnvelope: string): string {
  const url = new URL(baseUrl);
  url.searchParams.set('haqproof', Buffer.from(signedEnvelope, 'utf8').toString('base64url'));
  return url.toString();
}
