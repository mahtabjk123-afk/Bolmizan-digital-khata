import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

export interface ExternalPlatformEvent {
  platform: 'WHATSAPP' | 'ZAPIER_N8N_MAKE' | 'RAAST_EASYPAISA_JAZZCASH' | 'OPENAI_CLAUDE_AGENT' | 'SHOPIFY_WOOCOMMERCE';
  eventType: string;
  merchantId: string;
  amountPkr?: number;
  customerPhone?: string;
  rawPayload?: Record<string, unknown>;
}

// Universal Inbound & Outbound Bridge for Any External Platform (Zero-Cost)
export function registerExternalPlatformConnectors(app: Express) {
  // 1. Universal Inbound Webhook (n8n, Make.com, Zapier, Shopify, Custom AI Agents)
  app.post('/api/connect/universal-webhook', (req: Request, res: Response) => {
    const event: ExternalPlatformEvent = {
      platform: req.body?.platform || 'ZAPIER_N8N_MAKE',
      eventType: req.body?.eventType || 'EXTERNAL_LEDGER_SYNC',
      merchantId: req.body?.merchantId || 'SKD-001',
      amountPkr: Number(req.body?.amountPkr || 0),
      customerPhone: req.body?.customerPhone || '',
      rawPayload: req.body || {}
    };

    const bridgeProofId = `BRG-${crypto
      .createHash('sha256')
      .update(`${event.platform}:${event.merchantId}:${Date.now()}`)
      .digest('hex')
      .slice(0, 14)
      .toUpperCase()}`;

    return res.json({
      connected: true,
      protocol: 'BolMizan-Universal-Bridge-v3',
      bridgeProofId,
      sourcePlatform: event.platform,
      recordedAmountPkr: event.amountPkr,
      sovereignStatus: 'ANCHORED_WITHOUT_VENDOR_LOCKIN',
      timestamp: new Date().toISOString()
    });
  });

  // 2. OpenAI GPT Actions / Anthropic Claude MCP Tool Schema Endpoint
  app.get('/api/connect/ai-agent-manifest', (_req: Request, res: Response) => {
    return res.json({
      schema_version: 'v1',
      name_for_human: 'BolMizan Sovereign Khata & Trust Protocol',
      name_for_model: 'bolmizan_protocol',
      description_for_model: 'Verify transactions, generate HaqProof receipts, and settle M2M credits offline or online.',
      auth: { type: 'none' },
      endpoints: {
        registerAgent: '/api/v2/m2m/register',
        settleCredits: '/api/v2/m2m/settle',
        zkCreditProof: '/api/horizon/zk-credit-proof',
        universalWebhook: '/api/connect/universal-webhook'
      }
    });
  });
}
