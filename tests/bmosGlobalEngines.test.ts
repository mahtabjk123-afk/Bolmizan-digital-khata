import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { bmosRouter } from "../server/bolmizanBMOSProtocol";

test("BM-OS Global Dependency Engines (2G USSD, Haq-Score, Partner SDK, UN Relief)", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/bmos", bmosRouter);

  const server = app.listen(0);
  const port = (server.address() as any).port;
  const base = `http://127.0.0.1:${port}/api/v1/bmos`;

  try {
    // 1. Test 2G SIM USSD Khata
    const ussdRes = await fetch(`${base}/ussd-gateway`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber: "+923009998877", text: "1*4500" })
    });
    const ussdJson = await ussdRes.json();
    assert.equal(ussdJson.sessionAction, "END");
    assert.ok(ussdJson.ussdScreen.includes("Rs.4500"));

    // 2. Test Haq-Score Credit API
    const scoreRes = await fetch(`${base}/haq-score/sakrand-merchant-001`);
    const scoreJson = await scoreRes.json();
    assert.ok(scoreJson.haqScore >= 620);
    assert.equal(scoreJson.ribaFreeCompliant, true);

    // 3. Test Global Partner SDK (Kenya M-Pesa & India UPI)
    const sdkRes = await fetch(`${base}/sdk/infer`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-bmos-partner-key": "TRANSSION_CHIP_KEY" },
      body: JSON.stringify({ region: "KE", utterance: "Andika shilingi 3500" })
    });
    const sdkJson = await sdkRes.json();
    assert.equal(sdkJson.currency, "KES");
    assert.ok(sdkJson.paymentUri.startsWith("mpesa://"));

    // 4. Test UN / Climate Direct Relief Disbursement
    const reliefRes = await fetch(`${base}/relief-disburse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agency: "UN_WFP", beneficiaryId: "sakrand-01", amountPkr: 15000 })
    });
    const reliefJson = await reliefRes.json();
    assert.equal(reliefJson.status, "DISBURSED");
    assert.equal(reliefJson.voucher.zeroMiddlemanLeakage, true);
  } finally {
    server.close();
  }
});
