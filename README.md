# BOLMIZAN-X: Offline-First Autonomous AI & Edge Robotics Protocol

**An edge-resilient Model Context Protocol (MCP) server, post-quantum cryptographic ledger, and low-resource voice-to-action engine built for autonomous B2B workflows and offline humanoid robotics.**

### Architecture (Phase 1 -> Phase 3 Scale)
- **Sovereign MCP Server (`server/bolmizanMcpServer.ts`):** Exposes real-time fraud detection (`scamClassifier.ts`) and cryptographic verification to autonomous agent swarms.
- **Voice-to-Action Edge Brain (`ml/bolmizan_x_agent.py` & `ml/mujoco_edge_bridge.py`):** Converts noisy, offline speech into deterministic JSON trajectories for **MuJoCo / NVIDIA Isaac Lab** robotics and B2B treasury execution.
- **Zero-Trust Offline Mesh (`src/utils/postQuantumVault.ts` & `offlineMeshSync.ts`):** Guarantees tamper-proof execution without cloud dependency.

### Terminal Quickstart
```bash
npm install && npm test
pip install pydantic-ai mujoco
python ml/mujoco_edge_bridge.py
```
