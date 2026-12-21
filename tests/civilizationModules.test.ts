import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { civilizationRouter } from "../server/bolmizanUniversalCivilization";

test("BolMizan Civilizational Modules (Zakat/Qard-e-Hasana, Life-Pass, Parametric Insurance, Heritage Vault)", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/civ", civilizationRouter);

  const server = app.listen(0);
  const port = (server.address() as any).port;
  const base = `http://127.0.0.1:${port}/api/v1/civ`;

  try {
    // 1. Zakat / Qard-e-Hasana (Blocks Riba, Approves 0% Interest)
    const ribaRes = await fetch(`${base}/zakat-qard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "QARD_E_HASANA", amountPkr: 10000, interestRate: 5 })
    });
    assert.equal(ribaRes.status, 400);

    const qardRes = await fetch(`${base}/zakat-qard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "QARD_E_HASANA", amountPkr: 10000, interestRate: 0 })
    });
    assert.equal((await qardRes.json()).interestRatePercent, 0);

    // 2. Offline Life-Pass Health ID
    const lifeRes = await fetch(`${base}/life-pass`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ citizenId: "sakrand-01", bloodGroup: "B+" })
    });
    assert.ok((await lifeRes.json()).lifePass.offlineQrPayload.startsWith("bolmizan://lifepass"));

    // 3. Parametric Auto-Trigger Crop Insurance (47.5C Heatwave -> Instant Payout)
    const insRes = await fetch(`${base}/parametric-insurance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farmerId: "sakrand-farmer-01", observedTempC: 47.5, insuredAcres: 4 })
    });
    const insJson = await insRes.json();
    assert.equal(insJson.triggered, true);
    assert.equal(insJson.instantPayoutPkr, 26000);

    // 4. Mother-Tongue Heritage Vault
    const herRes = await fetch(`${base}/heritage-vault`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: "Sindhi", phrase: "سچ وڏو ڏوهه ناهي پر طاقت آهي" })
    });
    assert.equal((await herRes.json()).item.horizon, "2026-2126");
  } finally {
    server.close();
  }
});
