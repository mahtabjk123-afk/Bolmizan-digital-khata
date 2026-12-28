export interface ParsedKhataCommand { partyName: string; amount: number; type: 'CREDIT' | 'DEBIT'; confidence: number; }
const NUMBER_WORDS: Record<string, number> = { ek: 1, hik: 1, do: 2, ba: 2, teen: 3, tre: 3, char: 4, panj: 5, panch: 5, chha: 6, sat: 7, sath: 7, ath: 8, nau: 9, das: 10, daha: 10, sau: 100, so: 100, hazar: 1000, hajaar: 1000, lakh: 100000 };
const DEBIT_KEYWORDS = ['udhar', 'udhaar', 'baqi', 'baki', 'dena', 'likh', 'khata'];
const CREDIT_KEYWORDS = ['jama', 'wasool', 'vasool', 'mila', 'wapas', 'aaya', 'paid'];
export class OfflineDialectParser {
  static parseVoiceTranscript(transcript: string): ParsedKhataCommand | null {
    const tokens = transcript.toLowerCase().trim().split(/\s+/);
    let amount = 0, currentMultiplier = 0;
    for (const token of tokens) {
      const num = parseFloat(token.replace(/,/g, ''));
      if (!isNaN(num)) amount += num;
      else if (NUMBER_WORDS[token]) {
        const val = NUMBER_WORDS[token];
        if (val >= 100) { amount += (currentMultiplier || 1) * val; currentMultiplier = 0; }
        else currentMultiplier += val;
      }
    }
    if (currentMultiplier > 0) amount += currentMultiplier;
    if (amount <= 0) return null;
    const type = tokens.some((t) => CREDIT_KEYWORDS.includes(t)) ? 'CREDIT' : 'DEBIT';
    const ignored = new Set([...Object.keys(NUMBER_WORDS), ...DEBIT_KEYWORDS, ...CREDIT_KEYWORDS, 'rupay', 'rupees', 'rs', 'ka', 'ke', 'ki', 'ko', 'jo', 'ji', 'khan', 'sahib']);
    const nameTokens = tokens.filter((t) => isNaN(Number(t)) && !ignored.has(t));
    const partyName = nameTokens.length > 0 ? nameTokens.slice(0, 2).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'Cash Customer';
    return { partyName, amount, type, confidence: 0.92 };
  }
}
