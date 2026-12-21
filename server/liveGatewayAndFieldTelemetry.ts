import fs from 'fs';
import path from 'path';

export interface LiveGatewayConfig {
  whatsappToken?: string;
  whatsappPhoneId?: string;
  smsGatewayUrl?: string;
  smsApiKey?: string;
}

export async function dispatchLiveGatewayAlert(
  phone: string,
  message: string,
  channel: 'WHATSAPP' | 'SMS_BUTTON_PHONE'
) {
  if (channel === 'WHATSAPP' && process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    const resp = await fetch(
      `https://facebook.com{process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { body: message }
        })
      }
    );
    return { live: true, channel, status: resp.status };
  }

  if (channel === 'SMS_BUTTON_PHONE' && process.env.SMS_GATEWAY_URL && process.env.SMS_API_KEY) {
    const resp = await fetch(process.env.SMS_GATEWAY_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SMS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ to: phone, text: message.slice(0, 160) })
    });
    return { live: true, channel, status: resp.status };
  }

  // Fallback: Generate instant zero-cost deep link when API keys are not set
  const encoded = encodeURIComponent(message);
  return {
    live: false,
    mode: 'ZERO_COST_INSTANT_LINK',
    uri: channel === 'WHATSAPP' ? `https://wa.me{phone}?text=${encoded}` : `sms:${phone}?body=${encoded}`
  };
}

export function appendSakrandFieldRecord(record: {
  shopName: string;
  sector: string;
  phoneHash: string;
  txCount: number;
  scamBlocked: boolean;
}) {
  const filePath = path.resolve('data/sakrand_field_records.json');
  const existing = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf-8')) : [];
  existing.push({ ...record, verifiedAt: new Date().toISOString(), location: 'Sakrand, Sindh, PK' });
  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), 'utf-8');
  return existing.length;
}
