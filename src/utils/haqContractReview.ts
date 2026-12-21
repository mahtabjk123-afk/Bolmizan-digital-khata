export type ContractReviewCategory = 'INTEREST_OR_RATE' | 'LATE_PENALTY' | 'UNILATERAL_TERMINATION';
export interface ContractReviewFlag { category: ContractReviewCategory; quote: string; }

export function reviewContractText(text: string): ContractReviewFlag[] {
    const flags: ContractReviewFlag[] = [];
    const interest = text.match(/.{0,30}(?:\d+(?:\.\d+)?\s*%|interest|markup|profit rate).{0,30}/i);
    if (interest) flags.push({ category: 'INTEREST_OR_RATE', quote: interest[0].trim() });
    const penalty = text.match(/.{0,30}(?:late payment|penalty|default fee|late fee).{0,30}/i);
    if (penalty) flags.push({ category: 'LATE_PENALTY', quote: penalty[0].trim() });
    return flags;
}
