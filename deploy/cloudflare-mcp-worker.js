export default {
  async fetch(request, env) { const url = new URL(request.url); if (!url.pathname.startsWith('/mcp') && env?.ASSETS) { return env.ASSETS.fetch(request); }
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json'
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (request.method === 'GET') {
      return new Response(
        JSON.stringify({
          name: 'bolmizan-sovereign-mcp-edge',
          version: '3.0.0',
          protocol: 'ModelContextProtocol-JSON-RPC-2.0',
          status: 'ZERO_SLEEP_GLOBAL_EDGE_ACTIVE',
          appUrl: 'https://surge.sh'
        }),
        { headers: cors }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { jsonrpc = '2.0', id = 1, method, params } = body;

    if (method === 'initialize') {
      return new Response(
        JSON.stringify({
          jsonrpc,
          id,
          result: {
            protocolVersion: '2024-11-05',
            serverInfo: { name: 'bolmizan-sovereign-mcp-edge', version: '3.0.0' },
            capabilities: { tools: {} }
          }
        }),
        { headers: cors }
      );
    }

    if (method === 'tools/list') {
      return new Response(
        JSON.stringify({
          jsonrpc,
          id,
          result: {
            tools: [
              {
                name: 'stamp_haq_proof',
                description: 'Generate tamper-proof SHA-256 HaqProof receipt on Cloudflare Edge.',
                inputSchema: {
                  type: 'object',
                  properties: { entityId: { type: 'string' }, amount: { type: 'number' } },
                  required: ['entityId', 'amount']
                }
              }
            ]
          }
        }),
        { headers: cors }
      );
    }

    if (method === 'tools/call' && params?.name === 'stamp_haq_proof') {
      const raw = `${params.arguments?.entityId}:${params.arguments?.amount}:${Date.now()}`;
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      const hash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
      return new Response(
        JSON.stringify({
          jsonrpc,
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ status: 'VERIFIED_EDGE_MCP', proofId: `BM-${hash}` }) }]
          }
        }),
        { headers: cors }
      );
    }

    return new Response(JSON.stringify({ jsonrpc, id, result: { ok: true } }), { headers: cors });
  }
};

