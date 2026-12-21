export interface GallaReconciliationResult {
  expectedCashInDrawer: number;
  actualCashCounted: number;
  difference: number;
  status: 'MATCHED' | 'SHORTAGE_ALERT' | 'EXCESS_CASH';
  adviceUrdu: string;
}

// 1. REAL PROBLEM 1: Polite Cultural Udhaar Recovery Message (Bina Rishta Kharab Kiye Wasooli)
export function generatePoliteRecoveryMessage(params: {
  customerName: string;
  merchantName: string;
  amountDue: number;
  daysPending: number;
  language?: 'URDU' | 'SINDHI' | 'ENGLISH';
}): string {
  const { customerName, merchantName, amountDue, daysPending, language = 'URDU' } = params;

  if (language === 'SINDHI') {
    return `اسلام عليڪم محترم ${customerName} سائين، اميد ته توهان خيريت سان هوندا. ${merchantName} پاران ياددهاني آهي ته توهان جي ذمي PKR ${amountDue.toLocaleString()} (${daysPending} ڏينهن کان) باقي آهن. مهرباني ڪري سهولت موجب ادا ڪري ڇڏيو. مهرباني!`;
  }
  if (language === 'ENGLISH') {
    return `Assalam-o-Alaikum ${customerName}, gentle reminder from ${merchantName} regarding your pending balance of PKR ${amountDue.toLocaleString()} (${daysPending} days). Kindly clear at your convenience. JazakAllah!`;
  }
  return `السلام علیکم محترم ${customerName} بھائی، امید ہے آپ خیریت سے ہوں گے۔ ${merchantName} کی جانب سے گزارش ہے کہ آپ کے ذمے PKR ${amountDue.toLocaleString()} (${daysPending} دن سے) واجب الادا ہیں۔ براہِ کرم سہولت کے مطابق ادائیگی کر دیں۔ جزاک اللہ!`;
}

// 2. REAL PROBLEM 2: Raat Ko Galla (Cash Drawer) Milane Ka Engine (Chori aur Bhool Pakarne Ke Liye)
export function reconcileDailyGalla(params: {
  openingCash: number;
  cashSalesToday: number;
  udhaarRecoveredToday: number;
  shopExpensesToday: number;
  actualCashInBox: number;
}): GallaReconciliationResult {
  const expectedCashInDrawer =
    params.openingCash + params.cashSalesToday + params.udhaarRecoveredToday - params.shopExpensesToday;
  const difference = params.actualCashInBox - expectedCashInDrawer;

  if (difference === 0) {
    return {
      expectedCashInDrawer,
      actualCashCounted: params.actualCashInBox,
      difference: 0,
      status: 'MATCHED',
      adviceUrdu: '✅ شاباش! آج کا گلہ (Cash) اور کھاتہ 100% برابر ہے۔'
    };
  }
  if (difference < 0) {
    return {
      expectedCashInDrawer,
      actualCashCounted: params.actualCashInBox,
      difference,
      status: 'SHORTAGE_ALERT',
      adviceUrdu: `⚠️ گلے میں PKR ${Math.abs(difference).toLocaleString()} کم ہیں! آج کے خرچے یا بغیر لکھے دیے گئے ادھار کو چیک کریں۔`
    };
  }
  return {
    expectedCashInDrawer,
    actualCashCounted: params.actualCashInBox,
    difference,
    status: 'EXCESS_CASH',
    adviceUrdu: `ℹ️ گلے میں PKR ${difference.toLocaleString()} زیادہ ہیں—شاید کسی گاہک کی وصولی کھاتے میں لکھنا رہ گئی ہے۔`
  };
}

// 3. REAL PROBLEM 3: Fake EasyPaisa / JazzCash / Raast Transaction ID (TID) Validator
export function verifyMobileWalletTidFormat(provider: 'EASYPAISA' | 'JAZZCASH' | 'RAAST', tid: string) {
  const cleanTid = tid.trim();
  if (provider === 'EASYPAISA') {
    const valid = /^\d{10,12}$/.test(cleanTid);
    return { valid, warning: valid ? 'Format OK — App mein balance zaroor check karein.' : '🚨 JHOOTA TID! EasyPaisa TID hamesha 10–12 hindson ka hota hai.' };
  }
  if (provider === 'JAZZCASH') {
    const valid = /^(0\d{11}|\d{12})$/.test(cleanTid);
    return { valid, warning: valid ? 'Format OK — App mein balance zaroor check karein.' : '🚨 JHOOTA TID! JazzCash TID 12 hindson ka hota hai.' };
  }
  const valid = cleanTid.length >= 8;
  return { valid, warning: valid ? 'Raast Reference Format OK.' : '🚨 Invalid Raast Reference ID.' };
}
