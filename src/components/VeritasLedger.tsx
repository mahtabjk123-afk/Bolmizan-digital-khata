import React from 'react';

export default function VeritasLedger({ entries }: { entries?: unknown[] }) {
    return <section aria-label="Veritas ledger">{entries?.length ?? 0}</section>;
}
