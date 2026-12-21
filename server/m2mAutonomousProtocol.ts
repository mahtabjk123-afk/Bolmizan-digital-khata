import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

interface M2MAgentWallet {
  agentId: string;
  agentType: 'AI_AGENT' | 'HUMANOID_ROBOT' | 'DRONE' | 'EXTERNAL_APP';
  apiKeyHash: string;
  balances: Record<string, number>; // PKR, USD, COMPUTE_CREDITS, ENERGY_KWH
  haqProofTrustScore: number;
  createdAt: string;
}

const m2mRegistry = new Map<string, M2MAgentWallet>();

export function registerM2MAutonomousRoutes(app: Express) {
  // 1. Autonomous Agent Self-Registration (Zero-Human Onboarding)
  app.post('/api/v2/m2m/register', (req: Request, res: Response) => {
    const { agentId, agentType = 'AI_AGENT' } = req.body || {};
    if (!agentId) return res.status(400).json({ error: 'agentId required' });

    const rawApiKey = `bm_live_${crypto.randomBytes(24).toString('hex')}`;
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    const wallet: M2MAgentWallet = {
      agentId,
      agentType,
      apiKeyHash,
      balances: { PKR: 0, USD: 0, COMPUTE_CREDITS: 100, ENERGY_KWH: 0 },
      haqProofTrustScore: 85,
      createdAt: new Date().toISOString()
    };

    m2mRegistry.set(agentId, wallet);
    return res.json({
      protocol: 'BolMizan-M2M-v2',
      agentId,
      apiKey: rawApiKey, // Shown once to autonomous agent
      initialWallet: wallet.balances
    });
  });

  // 2. Machine-to-Machine Instant Settlement (0.01% Protocol Fee)
  app.post('/api/v2/m2m/settle', (req: Request, res: Response) => {
    const { fromAgent, toAgent, amount, unit = 'COMPUTE_CREDITS', memo = '' } = req.body || {};
    const sender = m2mRegistry.get(fromAgent);
    if (!sender) return res.status(404).json({ error: 'Sender agent not registered' });

    const currentBal = sender.balances[unit] || 0;
    if (currentBal < amount) return res.status(402).json({ error: 'Insufficient sovereign balance' });

    const protocolFee = Number((amount * 0.0001).toFixed(6)); // 0.01% Global Toll-Booth
    sender.balances[unit] = currentBal - amount;

    const receiver = m2mRegistry.get(toAgent);
    if (receiver) {
      receiver.balances[unit] = (receiver.balances[unit] || 0) + (amount - protocolFee);
    }

    const txHash = crypto.createHash('sha256').update(`${fromAgent}:${toAgent}:${amount}:${Date.now()}`).digest('hex');
    return res.json({
      status: 'SETTLED_ON_BOLMIZAN',
      txHash,
      unit,
      netTransferred: amount - protocolFee,
      protocolFeeCollected: protocolFee,
      memo
    });
  });
}
