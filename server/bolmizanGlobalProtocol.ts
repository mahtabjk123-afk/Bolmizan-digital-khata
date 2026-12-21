export function buildUniversalPaymentUri(regionCode: string, tenantId: string, amount: number, txnId: string): { currency: string; rail: string; uri: string } {
  const code = String(regionCode || "PK").toUpperCase();
  if (code === "IN") {
    return { currency: "INR", rail: "UPI Instant Pay", uri: `upi://pay?pa=${tenantId}@bolmizan&pn=BolMizan&am=${amount}&cu=INR&tn=${txnId}` };
  }
  if (code === "KE") {
    return { currency: "KES", rail: "M-Pesa Mobile Money", uri: `mpesa://pay?till=889900&amount=${amount}&ref=${txnId}` };
  }
  if (code === "BR") {
    return { currency: "BRL", rail: "PIX Instant Pay", uri: `pix://pay?key=${tenantId}@bolmizan.br&amount=${amount}&txid=${txnId}` };
  }
  if (code === "GLOBAL") {
    return { currency: "USD", rail: "Universal QR Pay", uri: `bolmizan://pay?merchant=${tenantId}&amount=${amount}&currency=USD&ref=${txnId}` };
  }
  return { currency: "PKR", rail: "Raast Instant Pay", uri: `raast://pay?pa=merchant.${tenantId}@bolmizan.pk&am=${amount}&cu=PKR&tn=${txnId}` };
}
