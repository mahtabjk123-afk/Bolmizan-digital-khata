import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { global195Router } from "../server/bolmizan195GlobalHooks";

test("BolMizan 195+ Countries Mandatory Adoption Hooks (Remit, ESG, Mesh, Macro, Senior Shield)", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/global195", global195Router);

  const server = app.listen(0);
  const port = (server.address() as any).port;
  const base = `http://127.0.0.1:${port}/api/v1/global195`;

  try {
    // 1. Cross-Border Zero-Fee Voice Remittance (UAE -> Sakrand PK)
    const rRes = await fetch(`${base}/remit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromCountry: "UAE", toCountry: "PK", sourceCurrency: "AED", amount: 500 })
    });
    const rJson = await rRes.json();
    assert.equal(rJson.villagePayoutPkr, 37900);

    // 2. EU / Global Supply-Chain ESG & Carbon Certificate
    const eRes = await fetch(`${base}/esg-certify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmerId: "sakrand-farmer-01", crop: "Cotton", acres: 10 })
    });
    const eJson = await eRes.json();
    assert.equal(eJson.certificate.euCsdddCompliant, true);
    assert.equal(eJson.certificate.carbonCreditsTons, 14);

    // 3. Offline Mesh P2P Sync (Zero-Tower Disaster Mode)
    const mRes = await fetch(`${base}/mesh-sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packets: [{ id: "MESH-01", amountPkr: 2000 }] })
    });
    assert.equal((await mRes.json()).reconciledPackets, 1);

    // 4. Sovereign Macro Food Radar
    const macroRes = await fetch(`${base}/macro-radar`);
    assert.equal((await macroRes.json()).activeCountriesReady, 195);

    // 5. G7 Senior Citizen Scam Shield
    const sRes = await fetch(`${base}/senior-shield`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: "JP", utterance: "Urgent transfer to unknown caller" })
    });
    assert.equal((await sRes.json()).elderFraudBlocked, true);
  } finally {
    server.close();
  }
});
