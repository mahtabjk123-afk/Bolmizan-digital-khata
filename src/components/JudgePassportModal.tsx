import React from 'react';

export default function JudgePassportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    if (!open) return null;
    return (
        <dialog open aria-label="Judge passport">
            <button onClick={onClose}>Close</button>
        </dialog>
    );
}
