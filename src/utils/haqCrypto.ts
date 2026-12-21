export interface ProofPayload {
    version: number;
    kind: 'RECEIPT' | 'CONTRACT' | 'INVOICE';
    title: string;
    details: string;
    transactionId: string;
    amountPaisa: number;
    createdAt: string;
    nonce: string;
}
export interface ProofEnvelope { payload: ProofPayload; signature: string; publicKeyJwk: JsonWebKey; }

function canonical(payload: ProofPayload): string {
    return JSON.stringify(Object.keys(payload).sort().reduce((out, key) => { (out as any)[key] = (payload as any)[key]; return out; }, {} as Record<string, unknown>));
}

export async function signProof(payload: ProofPayload, keyPair: CryptoKeyPair): Promise<ProofEnvelope> {
    const publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keyPair.privateKey, new TextEncoder().encode(canonical(payload)));
    return { payload, publicKeyJwk, signature: Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, '0')).join('') };
}

export async function verifyProof(envelope: ProofEnvelope): Promise<{ valid: boolean }> {
    try {
        const publicKey = await crypto.subtle.importKey('jwk', envelope.publicKeyJwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['verify']);
        const signature = Uint8Array.from(envelope.signature.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)));
        const valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publicKey, signature, new TextEncoder().encode(canonical(envelope.payload)));
        return { valid };
    } catch { return { valid: false }; }
}
