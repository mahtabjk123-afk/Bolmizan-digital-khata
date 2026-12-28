export interface DeliveryContract { orderId: string; sellerPhone: string; buyerPhone: string; amount: number; timestamp: number; }

export class CryptographicProofOfDelivery {
  static async generateDeliveryPin(contract: DeliveryContract): Promise<{ pin: string; sealHash: string }> {
    const raw = `${contract.orderId}|${contract.sellerPhone}|${contract.buyerPhone}|${contract.amount}|${contract.timestamp}`;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    const numericPin = (parseInt(hex.slice(0, 8), 16) % 900000 + 100000).toString();
    return { pin: numericPin, sealHash: hex.slice(0, 20).toUpperCase() };
  }

  static async verifyDelivery(contract: DeliveryContract, enteredPin: string): Promise<boolean> {
    const { pin } = await this.generateDeliveryPin(contract);
    return pin === enteredPin.trim();
  }
}
