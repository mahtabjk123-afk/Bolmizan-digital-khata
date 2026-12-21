import crypto from 'crypto';

export interface TrojanReceiptPayload {
    merchantId: string;
    merchantName: string;
    customerPhone: string;
    customerName: string;
    amount: number;
    currency?: string;
    type: 'UDHAAR_GIVEN' | 'PAYMENT_RECEIVED';
    haqProofScore: number;
    baseUrl?: string;
}

export interface TrojanOutput {
    receiptHash: string;
    verifyUrl: string;
    merchantReferralUrl: string;
    whatsappMessage: string;
    smsCompactMessage: string; // For button phones (160 chars limit)
}

export function generateTrojanLeverageReceipt(payload: TrojanReceiptPayload): TrojanOutput {
    const {
        merchantId,
        merchantName,
        customerPhone,
        customerName,
        amount,
        currency = 'PKR',
        type,
        haqProofScore,
        baseUrl = process.env.PUBLIC_APP_URL || 'https://bolmizan.pk'
    } = payload;

    // 1. Cryptographic HaqProof Hash (Tamper-proof)
    const rawString = `${merchantId}:${customerPhone}:${amount}:${type}:${Date.now()}`;
    const receiptHash = crypto.createHash('sha256').update(rawString).digest('hex').slice(0, 12).toUpperCase();

    // 2. Trojan Links (Har customer aur dukandar ko ecosystem mein lane ke liye)
    const verifyUrl = `${baseUrl}/v/${receiptHash}`;
    const merchantReferralUrl = `${baseUrl}/join?ref=${encodeURIComponent(merchantId)}`;

    const actionText = type === 'UDHAAR_GIVEN' ? 'Udhaar Darj (Credit)' : 'Wasooli (Paid)';

    // 3. WhatsApp Rich Trojan Receipt (Automatic Viral Loop)
    const whatsappMessage = [
        `✅ *BolMizan HaqProof Digital Receipt*`,
        `━━━━━━━━━━━━━━━━━━━━`,
        `🏪 *Dukaan:* ${merchantName}`,
        `👤 *Customer:* ${customerName}`,
        `💰 *Raqam:* ${currency} ${amount.toLocaleString()} (${actionText})`,
        `🛡️ *HaqProof Trust Score:* ${haqProofScore}/100`,
        `🔐 *Proof ID:* #${receiptHash}`,
        ``,
        `🔎 *Apna Record & Trust Score Verify Karein:*`,
        `${verifyUrl}`,
        ``,
        `━━━━━━━━━━━━━━━━━━━━`,
        `🚀 *Kya aap bhi dukandar hain?* Apni dukaan ka offline AI khata aur scam-shield muft shuru karein (3 doston ko jorne par Lifetime Pro Free):`,
        `${merchantReferralUrl}`
    ].join('\n');

    // 4. Button Phone SMS Trojan (160 Characters — Bina Internet Ke)
    const smsCompactMessage = `BolMizan: ${merchantName} ne ${currency}${amount} (${type === 'UDHAAR_GIVEN' ? 'Udhaar' : 'Paid'}) darj kiya. ID:#${receiptHash} Trust:${haqProofScore}/100. Verify: ${verifyUrl}`;

    return {
        receiptHash,
        verifyUrl,
        merchantReferralUrl,
        whatsappMessage,
        smsCompactMessage
    };
}
