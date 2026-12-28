export class SoftwareKingCore {
  private static readonly WORDS = ['mehran', 'sindh', 'sakrand', 'mizan', 'amin', 'sajjan', 'barkat', 'haq', 'sach', 'noor', 'aman', 'izzat', 'rizq', 'khair', 'wafa', 'sabr'];

  static generateRecoveryPhrase(phone: string): string {
    let seed = 0;
    for (let i = 0; i < phone.length; i++) seed = (seed * 31 + phone.charCodeAt(i)) >>> 0;
    const out: string[] = [];
    for (let i = 0; i < 12; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      out.push(this.WORDS[seed % this.WORDS.length]);
    }
    return out.join('-');
  }

  static addExactPKR(a: number, b: number): number {
    return (Math.round(a * 100) + Math.round(b * 100)) / 100;
  }

  static formatAmount(amount: number, privacyShieldOn: boolean): string {
    return privacyShieldOn ? 'Rs. •••••' : 'Rs. ' + amount.toLocaleString();
  }

  static getGenesisStatus(recordCount: number): string {
    return recordCount >= 1 ? 'GENESIS SOVEREIGN NODE #0001' : 'READY FOR GENESIS ENTRY';
  }
}
