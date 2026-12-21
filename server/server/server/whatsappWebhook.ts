import { generateTrojanLeverageReceipt } from './trojanGrowthEngine';

// Jab bhi koi dukandar transaction save kare:
export async function dispatchAutonomousTrojanReceipt(txData: {
    merchantId: string;
    merchantName: string;
    customerPhone: string;
    customerName: string;
    amount: number;
    type: 'UDHAAR_GIVEN' | 'PAYMENT_RECEIVED';
    haqProofScore: number;
    isButtonPhone?: boolean;
}) {
    const trojan = generateTrojanLeverageReceipt(txData);

    if (txData.isButtonPhone) {
        // Button phone user ko SMS gateway ke zariye bhejein (buttonPhoneBridge.ts)
        console.log(`[SMS TROJAN DISPATCH -> ${txData.customerPhone}]:`, trojan.smsCompactMessage);
        return { channel: 'SMS', payload: trojan.smsCompactMessage, hash: trojan.receiptHash };
    } else {
        // Smartphone user ko WhatsApp API ke zariye bhejein (whatsappWebhook.ts)
        console.log(`[WHATSAPP TROJAN DISPATCH -> ${txData.customerPhone}]:`, trojan.whatsappMessage);
        return { channel: 'WHATSAPP', payload: trojan.whatsappMessage, hash: trojan.receiptHash };
    }
}
