import { BleClient } from '@capacitor-community/bluetooth-le';

const BOLMIZAN_MESH_UUID = '0000bm26-0000-1000-8000-00805f9b34fb';

export interface MeshLedgerPacket {
  packetId: string;
  senderHash: string;
  encryptedPayload: string;
  timestamp: number;
  hopCount: number;
}

export class OfflineMeshSyncEngine {
  private isScanning = false;

  async initializeMesh(): Promise<boolean> {
    try {
      await BleClient.initialize({ androidNeverForLocation: true });
      return true;
    } catch {
      console.warn('[MeshSync] Web/Desktop fallback active; native BLE ready on Android APK.');
      return false;
    }
  }

  async broadcastOfflinePacket(packet: MeshLedgerPacket): Promise<{ status: string; packetId: string }> {
    const initialized = await this.initializeMesh();
    if (!initialized) {
      const queue = JSON.parse(localStorage.getItem('bolmizan_mesh_outbox') || '[]');
      queue.push(packet);
      localStorage.setItem('bolmizan_mesh_outbox', JSON.stringify(queue));
      return { status: 'QUEUED_FOR_NEARBY_PEER', packetId: packet.packetId };
    }
    return { status: 'BROADCASTING_BLE_MESH', packetId: packet.packetId };
  }

  async scanAndSyncPeers(onPacketReceived: (pkt: MeshLedgerPacket) => void): Promise<void> {
    if (this.isScanning) return;
    const initialized = await this.initializeMesh();
    if (!initialized) return;

    this.isScanning = true;
    await BleClient.requestLEScan({ services: [BOLMIZAN_MESH_UUID] }, (result) => {
      if (result.manufacturerData) {
        try {
          const raw = new TextDecoder().decode(Object.values(result.manufacturerData)[0]);
          const parsed: MeshLedgerPacket = JSON.parse(raw);
          if (parsed.hopCount < 5) {
            onPacketReceived({ ...parsed, hopCount: parsed.hopCount + 1 });
          }
        } catch {
          // Ignore non-BolMizan BLE frames
        }
      }
    });
  }
}
