export interface ScamTextResult {
  status: 'risk-indicators' | 'unverified';
  title: string;
  reason: string;
}

export function checkScamText(raw: string): ScamTextResult | null {
  const text = raw.trim();
  if (!text) return null;

  const indicators: string[] = [];
  if (/lottery|inaam|jeet|benazir|ehsaas|8171|bisp/i.test(text)) indicators.push('Fake government/lottery reward wording');
  if (/\bpin\b|\botp\b|mpin|password|cvv/i.test(text)) indicators.push('PIN/OTP/password request');
  if (/wapas\s*bhej|ghalti\s*se|refund|click|bit\.ly|tinyurl/i.test(text)) indicators.push('Urgent refund/link wording');
  if (/03\d{9}/.test(text) && /(easypaisa|jazzcash|raast|8558|3737)/i.test(text) && !/from\s*(8558|3737|9999)/i.test(text)) {
    indicators.push('Payment claim from an ordinary mobile number');
  }
  if (indicators.length) {
    return {
      status: 'risk-indicators',
      title: 'WARNING: MESSAGE MEIN SHAKKI NISHANIYAN',
      reason: `${indicators.join(' • ')}. PIN/OTP share na karein; payment ko apni official app/account mein khud verify karein.`,
    };
  }

  if (/(8558|3737|9999|raast)/i.test(text) && /(tid|trx)/i.test(text) && /rs\.?\s*\d+/i.test(text)) {
    return {
      status: 'unverified',
      title: 'UNVERIFIED: SMS FORMAT MATCH',
      reason: 'Yeh sirf text-format match hai. Sender ID, screenshot aur payment authenticate nahin huay; apni official app/account khol kar balance check karein.',
    };
  }

  return {
    status: 'unverified',
    title: 'UNVERIFIED MESSAGE',
    reason: 'Text rules se payment ya sender verify nahin hota. Apni official app/account khol kar balance check karein.',
  };
}
