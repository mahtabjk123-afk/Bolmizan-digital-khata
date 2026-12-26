import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { classifyScamRisk } from "./scamClassifier.js";
import { verifyLedgerIntegrity } from "./ledgerIntegrity.js";

const server = new Server(
  { name: "bolmizan-x-sovereign-protocol", version: "2.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "audit_autonomous_transaction",
      description: "Evaluates B2B/B2C transactions for fraud and commits cryptographic proof to offline ledger.",
      inputSchema: {
        type: "object",
        properties: {
          sender: { type: "string" },
          amountUsd: { type: "number" },
          memoText: { type: "string" }
        },
        required: ["sender", "amountUsd", "memoText"]
      }
    },
    {
      name: "edge_voice_to_robot_intent",
      description: "Converts noisy edge ASR voice transcripts into deterministic robotic or treasury JSON actions.",
      inputSchema: {
        type: "object",
        properties: {
          transcript: { type: "string" },
          domain: { type: "string", enum: ["robotics_actuation", "autonomous_treasury"] }
        },
        required: ["transcript", "domain"]
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "audit_autonomous_transaction") {
    const memo = String(args?.memoText || "");
    const amount = Number(args?.amountUsd || 0);
    const risk = classifyScamRisk(memo);
    const hash = verifyLedgerIntegrity({ sender: String(args?.sender || "unknown"), amount, timestamp: Date.now() });
    return { content: [{ type: "text", text: JSON.stringify({ protocol: "BOLMIZAN-X", approved: risk.riskScore < 0.7, risk, hash }, null, 2) }] };
  }
  if (name === "edge_voice_to_robot_intent") {
    const t = String(args?.transcript || "").toLowerCase();
    const d = String(args?.domain || "robotics_actuation");
    let cmd = "HOLD_POSITION";
    if (t.includes("move") || t.includes("pick") || t.includes("uthao") || t.includes("transfer")) {
      cmd = d === "robotics_actuation" ? "EXECUTE_PICK_AND_PLACE" : "DISPATCH_USDC_SETTLEMENT";
    } else if (t.includes("stop") || t.includes("halt") || t.includes("roko")) {
      cmd = "EMERGENCY_HALT_LOCK";
    }
    return { content: [{ type: "text", text: JSON.stringify({ protocol: "BOLMIZAN-X-EDGE", domain: d, command: cmd, offline: true }, null, 2) }] };
  }
  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
main().catch((e) => { console.error(e); process.exit(1); });
