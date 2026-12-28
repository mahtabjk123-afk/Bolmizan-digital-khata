export class WorldDependencyLock {
  static async mintUniversalDID(phoneOrTaxId: string, countryCode = 'PAK'): Promise<string> {
    const clean = phoneOrTaxId.replace(/[^a-zA-Z0-9]/g, '');
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('MZN-DID|' + countryCode + '|' + clean));
    const hash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
    return 'did:mizan:' + countryCode.toLowerCase() + ':' + hash;
  }

  static async createCounterpartyLock(senderDID: string, receiverName: string, amount: number): Promise<{ lockCode: string; verifyUrl: string }> {
    const raw = senderDID + '|' + receiverName.trim().toLowerCase() + '|' + amount + '|' + Date.now();
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const lockCode = 'LOCK-' + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 10).toUpperCase();
    return { lockCode, verifyUrl: 'bolmizan-sakrand.surge.sh/?verify=' + lockCode };
  }

  static computeProtocolToll(volumeUSD: number): { tollUSD: number; netUSD: number } {
    const tollUSD = Number((volumeUSD * 0.0001).toFixed(4));
    return { tollUSD, netUSD: Number((volumeUSD - tollUSD).toFixed(4)) };
  }

  static generateBazaarGossipPacket(commodity: string, ratePKR: number, city = 'Sakrand'): string {
    return 'MZN-RATE|' + city.toUpperCase() + '|' + commodity.toUpperCase() + '|Rs.' + ratePKR + '|' + new Date().toLocaleDateString('en-PK');
  }
}
