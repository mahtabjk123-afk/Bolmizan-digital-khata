import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { defenseMoatRouter } from "../server/bolmizanDefenseMoats";

test("BolMizan Competitor-Proof Moats (Sindhi Word Numbers, Khata Export, B2B Partner, Anti-Clone)", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/moat", defenseMoatRouter);

  const server = app.listen(0);
  const port = (server.address() as any).port;
  const base = `http://127.0.0.1:${port}/api/v1/moat`;

  try {
    // 1. Test spoken Sindhi/Urdu number parsing ("panj hazar" -> 5000)
    const dRes = await fetch(`${base}/dialect-parse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: "sakrand-01", utterance: "Aslam je khate mein panj hazar rupiya likho" })
    });
    const dJson = await dRes.json();
    assert.equal(dJson.parsedAmountPkr, 5000);
    assert.ok(dJson.authenticitySeal.length === 64);

    // 2. Test Anti-Clone Verification
    const vRes = await fetch(`${base}/verify-authenticity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: "sakrand-01", amount: 5000, utterance: "Aslam je khate mein panj hazar rupiya likho", seal: dJson.authenticitySeal })
    });
    assert.equal((await vRes.json()).authentic, true);

    // 3. Test B2B Bank/Telco Partner Onboarding
    const pRes = await fetch(`${base}/partner-onboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orgName: "JazzCash Sindh" })
    });
    const pJson = await pRes.json();
    assert.ok(pJson.apiKey.startsWith("bmos_live_"));

    // 4. Test Merchant Sovereign Export
    const eRes = await fetch(`${base}/export-khata/sakrand-01`);
    const eJson = await eRes.json();
    assert.ok(eJson.csvExport.includes("SHA256_Hash"));
  } finally {
    server.close();
  }
});
