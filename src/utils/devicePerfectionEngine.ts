export interface LedgerItemMini {
  customerName: string;
  amount: number;
  type: 'UDHAAR' | 'PAID';
  date: string;
}

// 1. Button-Phone 2-Way SMS / USSD Shortcode Query Handler (*786# or "BAL ALI")
export function processButtonPhoneQuery(smsText: string, entries: LedgerItemMini[]): string {
  const clean = smsText.trim().toUpperCase();
  if (clean.startsWith('BAL')) {
    const queryName = clean.replace(/^BAL\s*/, '').trim();
    const matched = queryName
      ? entries.filter((e) => e.customerName.toUpperCase().includes(queryName))
      : entries;

    const totalUdhaar = matched
      .filter((e) => e.type === 'UDHAAR')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalPaid = matched
      .filter((e) => e.type === 'PAID')
      .reduce((sum, e) => sum + e.amount, 0);
    const netDue = totalUdhaar - totalPaid;

    const label = queryName || 'TOTAL SHOP';
    return `BolMizan (${label}): Baqi Udhaar PKR ${netDue.toLocaleString()} | Wasool: PKR ${totalPaid.toLocaleString()}. Reply STOP to mute.`.slice(0, 160);
  }
  return 'BolMizan SMS: Apna khata check karne ke liye "BAL <NAAM>" likh kar bhejein.';
}

// 2. Low-RAM Phone Protection: 1-Tap WhatsApp Encrypted Self-Backup Link
export function generateWhatsAppSelfBackupUri(merchantName: string, entries: LedgerItemMini[]): string {
  const summaryLines = entries.slice(-15).map(
    (e, i) => `${i + 1}. ${e.customerName}: PKR ${e.amount} (${e.type}) [${e.date}]`
  );
  const totalDue = entries.reduce((acc, e) => (e.type === 'UDHAAR' ? acc + e.amount : acc - e.amount), 0);

  const backupMessage = [
    `🔐 *BolMizan Sovereign Self-Backup*`,
    `🏪 *Dukaan:* ${merchantName}`,
    `📅 *Date:* ${new Date().toLocaleDateString('en-PK')}`,
    `💰 *Net Baqi Udhaar:* PKR ${totalDue.toLocaleString()}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    ...summaryLines,
    `━━━━━━━━━━━━━━━━━━━━`,
    `✅ *Zero-Cloud Backup:* Yeh message apne WhatsApp mein mehfooz rakhein.`
  ].join('\n');

  return `https://wa.me${encodeURIComponent(backupMessage)}`;
}
