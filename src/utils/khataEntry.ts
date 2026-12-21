export type KhataEntryType = 'PAID' | 'UDHAAR';

export interface ParsedKhataEntry {
  customerName: string;
  extractedPhone: string;
  amount: number;
  type: KhataEntryType;
  details: string;
  formula: string;
}

const NUMBER = '\\d+(?:,\\d{3})*(?:\\.\\d+)?';
const UNITS = 'mann|man|dhari|dharri|ser|seer|bori|goni|katta|khandi|acre|jireb|kg|kilo|bag|peti';
const TRADE_WORDS = 'udhaar|udhar|qarz|baqaya|baqi|due|wasool|wasooli|jama|mila|mili|mil|gaye|paid|payment|received|cash|diye|diya|di|naqad|rok|chukta|biyana|sai|kapas|phutti|gandum|kanak|chawal|sari|ganna|kamad|khad|beej|fee|fees|mareez|student|kharcha|aamdani|rupay|rupiya|rupees|rs|ka|ki|ke|naam|hisab|se|likh|likho|lo|ko|je|khate|khata|mein|bori|goni|katta|peti|cheeni|chini|aata|atta|oil|sugar';
const PAID_WORDS = /\b(?:wasool|wasooli|jama|mila|mili|mil|paid|payment|received|cash|naqad|rok|chukta|aamdani)\b/i;
const DUE_WORDS = /\b(?:udhaar|udhar|qarz|baqaya|baqi|due|diya|diye|di)\b/i;

function parseNumber(value: string): number {
  return Number(value.replace(/,/g, ''));
}

export function parseKhataEntry(raw: string): ParsedKhataEntry {
  let clean = raw.trim().replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
  const phoneMatch = clean.match(/(?:0092|0)3\d{2}[\s-]?\d{7}/);
  const extractedPhone = phoneMatch ? phoneMatch[0].replace(/[\s-]/g, '') : '';
  if (phoneMatch) clean = clean.replace(phoneMatch[0], ' ');

  const type: KhataEntryType = DUE_WORDS.test(clean)
    ? 'UDHAAR'
    : PAID_WORDS.test(clean)
      ? 'PAID'
      : 'UDHAAR';
  const quantityRateMatch = clean.match(new RegExp(`(${NUMBER})\\s*(?:${UNITS})\\s+.*?\\s(?:@|per)\\s*(${NUMBER})`, 'i'));
  const numbers = clean.match(new RegExp(NUMBER, 'g'));
  const isQuantityPrice = Boolean(quantityRateMatch);
  const amount = isQuantityPrice
    ? Math.round(parseNumber(quantityRateMatch![1]) * parseNumber(quantityRateMatch![2]))
    : numbers?.length
      ? Math.round(parseNumber(numbers[numbers.length - 1]))
      : 0;
  const formula = isQuantityPrice
    ? `${quantityRateMatch![1]} x ${quantityRateMatch![2]} = Rs. ${amount.toLocaleString()}`
    : '';

  const name = clean
    .replace(new RegExp(`(${NUMBER})\\s*(?:${UNITS})\\s+.*?\\s(?:@|per)\\s*(${NUMBER})`, 'gi'), ' ')
    .replace(new RegExp(NUMBER, 'g'), ' ')
    .replace(new RegExp(`\\b(?:${TRADE_WORDS})\\b`, 'gi'), ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    customerName: name ? name.replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Customer',
    extractedPhone,
    amount,
    type,
    details: raw.trim(),
    formula,
  };
}
