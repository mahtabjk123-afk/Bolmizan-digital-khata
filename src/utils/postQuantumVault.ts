import { ml_kem768 } from '@noble/post-quantum/ml-kem';
import { sha3_256 } from '@noble/hashes/sha3';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils';

export interface SovereignCipherEnvelope {
  alg: 'ML-KEM-768+AES-GCM-256';
  kemCiphertextHex: string;
  ivHex: string;
  ciphertextHex: string;
  zkCommitment: string;
}

export function generatePostQuantumKeypair() {
  const { publicKey, secretKey } = ml_kem768.keygen();
  return {
    publicKeyHex: bytesToHex(publicKey),
    secretKeyHex: bytesToHex(secretKey)
  };
}

export async function sealSovereignLedger(
  plaintextJson: string,
  recipientPublicKeyHex: string
): Promise<SovereignCipherEnvelope> {
  const pubKeyBytes = hexToBytes(recipientPublicKeyHex);
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(pubKeyBytes);

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aesKey = await crypto.subtle.importKey('raw', sharedSecret, { name: 'AES-GCM' }, false, ['encrypt']);
  const encoded = new TextEncoder().encode(plaintextJson);
  const encryptedBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, encoded);

  const zkCommitment = bytesToHex(sha3_256(new Uint8Array(encryptedBuffer)));

  return {
    alg: 'ML-KEM-768+AES-GCM-256',
    kemCiphertextHex: bytesToHex(cipherText),
    ivHex: bytesToHex(iv),
    ciphertextHex: bytesToHex(new Uint8Array(encryptedBuffer)),
    zkCommitment
  };
}
