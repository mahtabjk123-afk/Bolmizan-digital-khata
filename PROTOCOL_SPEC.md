# BolMizan Open Universal Protocol Specification (v3.0)

## Core Principle: Zero-Cost Sovereignty + Global Dependency
BolMizan operates as an open, client-first cryptographic settlement and trust layer across all 195+ countries, currencies, AI agents, and offline environments.

- **SDK Entrypoint:** `sdk/bolmizan-protocol-sdk.ts` (`BolMizanUniversalSDK.stampUniversalTruth`)
- **Public Developer Hub:** `https://surge.sh`
- **M2M Autonomous API:** `server/m2mAutonomousProtocol.ts` (`/api/v2/m2m/register`, `/api/v2/m2m/settle`)
- **Post-Quantum & ZKP Layer:** `src/utils/postQuantumVault.ts` (`ML-KEM-768`) + `server/bolmizan2100HorizonProtocol.ts`
- **Offline Mesh & Last-Mile:** `src/utils/offlineMeshSync.ts` (BLE Mesh) + `server/buttonPhoneBridge.ts` (SMS)
