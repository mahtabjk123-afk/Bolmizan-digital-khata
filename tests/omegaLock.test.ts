import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { omegaLockRouter } from "../server/bolmizanOmegaLock";

test("BolMizan Omega Lock (Solar Water Hardware PAYG, Satellite SOS, Autonomous Voice Caller)", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/omega", omegaLockRouter);
  const server = app.listen(0);
  const addr: any = server.address();
  const base = "http://127.0.0.1:" + addr.port + "/api/v1/omega";
  try {
    const hw = await fetch(base + "/hardware-payg-unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amountPkr: 20 }) });
    assert.equal((await hw.json()).hardwarePulseCode.length, 12);

    const sos = await fetch(base + "/satellite-sos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ emergency: "FLOOD" }) });
    assert.ok((await sos.json()).byteLength <= 64);

    const call = await fetch(base + "/auto-reminder-call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ duePkr: 4500 }) });
    assert.equal((await call.json()).status, "CALL_QUEUED");
  } finally {
    server.close();
  }
});

