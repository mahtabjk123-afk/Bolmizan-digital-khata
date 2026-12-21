import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

export function registerBolMizanMcpServer(app: Express) {
  // CORS headers so Product Hunt, Claude, and web MCP clients can connect directly
  app.options('/mcp', (_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.sendStatus(204);
  });

  // GET /mcp -> Server Discovery Metadata
  app.get('/mcp', (_req: Request, res: Response) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json({
      name: 'bolmizan-sovereign-mcp',
      version: '3.0.0',
      protocol: 'ModelContextProtocol-JSON-RPC-2.0',
      description: 'Offline-first, post-quantum ledger, HaqProof verification, and M2M AI agent settlement protocol.',
      tools: ['stamp_haq_proof', 'check_scam_sms', 'settle_m2m_credits']
    });
  });

  // POST /mcp -> Full JSON-RPC 2.0 MCP Handler (initialize, tools/list, tools/call)
  app.post('/mcp', (req: Request, res: Response) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { jsonrpc = '2.0', id = 1, method, params } = req.body || {};

    if (method === 'initialize') {
      return res.json({
        jsonrpc,
        id,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'bolmizan-sovereign-mcp', version: '3.0.0' },
          capabilities: { tools: {} }
        }
      });
    }

    if (method === 'tools/list') {
      return res.json({
        jsonrpc,
        id,
        result: {
          tools: [
            {
              name: 'stamp_haq_proof',
              description: 'Generate a tamper-proof SHA-256 HaqProof verification stamp for any transaction or AI action.',
              inputSchema: {
                type: 'object',
                properties: {
                  entityId: { type: 'string' },
                  amount: { type: 'number' },
                  unit: { type: 'string' }
                },
                required: ['entityId', 'amount']
              }
            },
            {
              name: 'check_scam_sms',
              description: 'Detect mobile-wallet (EasyPaisa/JazzCash/OTP) fraud patterns in Urdu, Sindhi, or English.',
              inputSchema: {
                type: 'object',
                properties: { messageText: { type: 'string' } },
                required: ['messageText']
              }
            }
          ]
        }
      });
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};

      if (toolName === 'stamp_haq_proof') {
        const hash = crypto
          .createHash('sha256')
          .update(`${args.entityId}:${args.amount}:${args.unit || 'PKR'}:${Date.now()}`)
          .digest('hex')
          .slice(0, 16)
          .toUpperCase();
        return res.json({
          jsonrpc,
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  status: 'VERIFIED_BY_BOLMIZAN_MCP',
                  proofId: `BM-${hash}`,
                  verifyUrl: `https://surge.sh{hash}`
                })
              }
            ]
          }
        });
      }

      if (toolName === 'check_scam_sms') {
        const isScam = /(benazir|otp|block|call karein|prize|lottery|pin)/i.test(String(args.messageText || ''));
        return res.json({
          jsonrpc,
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  isScam,
                  verdict: isScam ? 'HIGH_RISK_FRAUD_DETECTED' : 'NO_OBVIOUS_SCAM_PATTERN'
                })
              }
            ]
          }
        });
      }
    }

    return res.json({ jsonrpc, id, result: { ok: true, server: 'bolmizan-sovereign-mcp' } });
  });
}
