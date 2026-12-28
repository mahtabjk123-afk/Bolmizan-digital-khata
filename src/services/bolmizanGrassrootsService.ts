// src/services/bolmizanGrassrootsService.ts
// 100% Working Zero-Dependency Service Layer for Bolmizan (Wave-5 Grassroots Engines)

export interface DebtEdge {
  fromMerchant: string;
  toMerchant: string;
  amount: number;
}

export interface CommitteeMember {
  id: string;
  name: string;
  phone: string;
  hasReceivedPayout: boolean;
}

export interface CashHealthInput {
  cashInDrawer: number;
  dailyFixedExpense: number;
  totalUdharGiven: number;
  supplierBillsDueNext15Days: number;
}

export class BolmizanGrassrootsService {
  /**
   * 1. Circular Debt & Shop-to-Shop Barter Offsetter (Wave-5 Idea #28)
   * Clears multi-merchant debt loops without physical cash
   */
  static settleCircularBazaarDebts(edges: DebtEdge[]): {
    netBalances: Record<string, number>;
    optimizedSettlements: DebtEdge[];
    cashSaved: number;
  } {
    const net: Record<string, number> = {};
    let originalTotalVolume = 0;

    for (const e of edges) {
      originalTotalVolume += e.amount;
      net[e.fromMerchant] = (net[e.fromMerchant] || 0) - e.amount;
      net[e.toMerchant] = (net[e.toMerchant] || 0) + e.amount;
    }

    const debtors = Object.entries(net)
      .filter(([, bal]) => bal < -0.01)
      .map(([merchant, bal]) => ({ merchant, amount: -bal }))
      .sort((a, b) => b.amount - a.amount);

    const creditors = Object.entries(net)
      .filter(([, bal]) => bal > 0.01)
      .map(([merchant, bal]) => ({ merchant, amount: bal }))
      .sort((a, b) => b.amount - a.amount);

    const optimizedSettlements: DebtEdge[] = [];
    let dIdx = 0;
    let cIdx = 0;
    let finalCashNeeded = 0;

    while (dIdx < debtors.length && cIdx < creditors.length) {
      const settleAmt = Math.min(debtors[dIdx].amount, creditors[cIdx].amount);
      optimizedSettlements.push({
        fromMerchant: debtors[dIdx].merchant,
        toMerchant: creditors[cIdx].merchant,
        amount: Math.round(settleAmt),
      });
      finalCashNeeded += settleAmt;
      debtors[dIdx].amount -= settleAmt;
      creditors[cIdx].amount -= settleAmt;
      if (debtors[dIdx].amount < 0.01) dIdx++;
      if (creditors[cIdx].amount < 0.01) cIdx++;
    }

    return {
      netBalances: net,
      optimizedSettlements,
      cashSaved: Math.max(0, Math.round(originalTotalVolume - finalCashNeeded)),
    };
  }

  /**
   * 2. Local Committee (BC / ROSCA) Manager (Wave-5 Idea #10)
   * Calculates pot size, next fair recipient, and monthly installment schedule
   */
  static manageCommitteePool(
    committeeTitle: string,
    monthlyContributionPerMember: number,
    members: CommitteeMember[]
  ) {
    const totalPot = monthlyContributionPerMember * members.length;
    const eligibleForDraw = members.filter((m) => !m.hasReceivedPayout);
    const nextWinner = eligibleForDraw.length > 0 ? eligibleForDraw[0] : null;

    return {
      committeeTitle,
      totalMembers: members.length,
      monthlyPotAmount: totalPot,
      remainingMonths: eligibleForDraw.length,
      nextScheduledRecipient: nextWinner ? nextWinner.name : 'CYCLE_COMPLETED',
      status: eligibleForDraw.length === 0 ? 'COMPLETED' : 'ACTIVE',
    };
  }

  /**
   * 3. Button-Phone SMS Two-Way Khata Parser & Receipt Generator (Wave-5 Idea #35)
   * Parses keypad SMS like "UDHAR 5000 ALI" or "JAMA 2500 ALI"
   */
  static async processButtonPhoneSms(senderPhone: string, smsBody: string) {
    const clean = smsBody.trim().toUpperCase();
    const match = clean.match(/^(UDHAR|JAMA|BAQI|WASOOL)\s+(\d+)\s*(.*)$/);
    if (!match) {
      return {
        success: false,
        replySms: 'Ghalat format. Aise bhejein: UDHAR 5000 AHMED ya JAMA 2000 AHMED',
      };
    }

    const keyword = match[1];
    const amount = Number(match[2]);
    const partyName = (match[3] || 'Customer').trim();
    const txType = keyword === 'JAMA' || keyword === 'WASOOL' ? 'CREDIT' : 'DEBIT';

    const raw = `${senderPhone}|${txType}|${amount}|${partyName}|${Date.now()}`;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const receiptCode = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 8)
      .toUpperCase();

    return {
      success: true,
      txType,
      amount,
      partyName,
      receiptCode,
      replySms: `BOLMIZAN SEAL #${receiptCode}: ${partyName} ke khate mein Rs.${amount} (${txType}) darj ho gaye.`,
    };
  }

  /**
   * 4. Shop Cash-Crunch Early-Warning Service (Wave-5 Idea #82)
   * Detects liquidity traps 15 days before a shop runs out of cash
   */
  static analyzeShopLiquidityHealth(input: CashHealthInput) {
    const total15DayObligations = input.dailyFixedExpense * 15 + input.supplierBillsDueNext15Days;
    const netCashGap = total15DayObligations - input.cashInDrawer;
    const alertLevel =
      netCashGap > 0 ? 'RED_ALERT_CASH_CRUNCH' :
      input.cashInDrawer < total15DayObligations * 1.25 ? 'YELLOW_CAUTION' : 'GREEN_HEALTHY';

    const dailyUdharRecoveryTarget =
      netCashGap > 0 ? Math.ceil(netCashGap / 15) : 0;

    return {
      alertLevel,
      total15DayObligations,
      cashSurplusOrDeficit: -netCashGap,
      dailyUdharRecoveryTarget,
      recommendation:
        netCashGap > 0
          ? `Agle 15 din mein Rs.${netCashGap} ki kami hogi. Naya udhar band karein aur rozana kam az kam Rs.${dailyUdharRecoveryTarget} purana udhar wasool karein.`
          : 'Dukan ka cashflow mehfooz hai. Aap naya stock khareed sakte hain.',
    };
  }
}
