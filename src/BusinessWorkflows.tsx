import React, { useState } from 'react';
import {
  calculateBarterExchange,
  calculateFeeBalance,
  calculatePropertyCommission,
  calculateRestockSuggestion,
  calculateRecoveryBalance,
  calculateStorageBill,
  calculateTailorBalance,
  calculateTransportSettlement,
  type BusinessCalculation,
} from './utils/businessCalculations';

const E = React.createElement;
type EntryType = 'PAID' | 'UDHAAR' | 'BARTER';

export interface BusinessEntryDraft {
  customerName: string;
  amountPkr: number;
  entryType: EntryType;
  details: string;
}

export interface RestockMessageDraft {
  supplierName: string;
  supplierPhone: string;
  message: string;
}

interface BusinessWorkflowsProps {
  role: string;
  hidden?: boolean;
  onCreateDraft: (draft: BusinessEntryDraft) => void;
  onShareRestockDraft: (draft: RestockMessageDraft) => void;
}

const numberValue = (value: string) => value.trim() ? Number(value) : Number.NaN;

function WorkflowField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  min?: string;
  max?: string;
  step?: string;
}) {
  return E('label', { className: 'lbl' }, props.label,
    E('input', {
      type: props.type || 'text',
      min: props.min,
      max: props.max,
      step: props.step,
      value: props.value,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => props.onChange(event.target.value),
      placeholder: props.placeholder,
    })
  );
}

export function BusinessWorkflows({ role, hidden = false, onCreateDraft, onShareRestockDraft }: BusinessWorkflowsProps) {
  const [party, setParty] = useState('');
  const [reference, setReference] = useState('');
  const [period, setPeriod] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('UDHAAR');
  const [invoicePkr, setInvoicePkr] = useState('');
  const [receivedPkr, setReceivedPkr] = useState('0');
  const [bags, setBags] = useState('');
  const [kgPerBag, setKgPerBag] = useState('');
  const [ratePerBagPerDayPkr, setRatePerBagPerDayPkr] = useState('');
  const [storageDays, setStorageDays] = useState('');
  const [advancePkr, setAdvancePkr] = useState('0');
  const [measurements, setMeasurements] = useState({ chest: '', waist: '', length: '', sleeve: '' });
  const [orderPricePkr, setOrderPricePkr] = useState('');
  const [freightPkr, setFreightPkr] = useState('');
  const [commissionPercent, setCommissionPercent] = useState('');
  const [driverAdvancePkr, setDriverAdvancePkr] = useState('0');
  const [dieselPkr, setDieselPkr] = useState('0');
  const [feePkr, setFeePkr] = useState('');
  const [lateFeePkr, setLateFeePkr] = useState('0');
  const [alreadyPaidPkr, setAlreadyPaidPkr] = useState('0');
  const [installmentPkr, setInstallmentPkr] = useState('');
  const [gaveItem, setGaveItem] = useState('');
  const [gaveQuantity, setGaveQuantity] = useState('');
  const [gaveUnit, setGaveUnit] = useState('kg');
  const [gaveUnitValuePkr, setGaveUnitValuePkr] = useState('');
  const [receivedItem, setReceivedItem] = useState('');
  const [receivedQuantity, setReceivedQuantity] = useState('');
  const [receivedUnit, setReceivedUnit] = useState('kg');
  const [receivedUnitValuePkr, setReceivedUnitValuePkr] = useState('');
  const [restockItem, setRestockItem] = useState('');
  const [restockUnit, setRestockUnit] = useState('');
  const [restockSupplier, setRestockSupplier] = useState('');
  const [restockSupplierPhone, setRestockSupplierPhone] = useState('');
  const [currentStockQuantity, setCurrentStockQuantity] = useState('');
  const [averageDailySalesQuantity, setAverageDailySalesQuantity] = useState('');
  const [supplierLeadTimeDays, setSupplierLeadTimeDays] = useState('');
  const [safetyStockDays, setSafetyStockDays] = useState('1');
  const [error, setError] = useState('');

  if (!['SHOP', 'DISTRIBUTOR', 'MILL', 'TAILOR', 'TRANSPORT', 'ACADEMY', 'PROPERTY', 'BARTER'].includes(role)) return null;

  if (role === 'SHOP') {
    const restockSuggestion = supplierLeadTimeDays.trim()
      ? calculateRestockSuggestion({
          currentStockQuantity: numberValue(currentStockQuantity),
          averageDailySalesQuantity: numberValue(averageDailySalesQuantity),
          supplierLeadTimeDays: numberValue(supplierLeadTimeDays),
          safetyStockDays: numberValue(safetyStockDays),
        })
      : null;
    const shareRestockDraft = () => {
      setError('');
      if (!restockItem.trim() || !restockUnit.trim()) { setError('Maal ka naam aur unit bharein.'); return; }
      if (!restockSupplier.trim()) { setError('Supplier ka naam bharein.'); return; }
      if (!restockSuggestion) { setError('Stock, rozana farokht aur supplier lead time bharein.'); return; }
      if (restockSuggestion.ok === false) { setError(restockSuggestion.error); return; }
      if (restockSuggestion.suggestedQuantity <= 0) { setError('In manual inputs ke mutabiq abhi reorder quantity zero hai. Stock aur farokht dobara check karein.'); return; }

      const quantity = restockSuggestion.suggestedQuantity.toLocaleString(undefined, { maximumFractionDigits: 2 });
      const message = `REORDER REQUEST DRAFT — NOT AN ORDER\nAssalam-o-Alaikum ${restockSupplier.trim()}, please confirm availability and current price before any order.\nItem: ${restockItem.trim()}\nSuggested quantity: ${quantity} ${restockUnit.trim()}\nThis is a manual estimate from the shop's entered stock, average daily sales, and lead-time assumptions. Please review these details; BolMizan has not placed or confirmed an order.`;
      onShareRestockDraft({
        supplierName: restockSupplier.trim(),
        supplierPhone: restockSupplierPhone.trim(),
        message,
      });
    };

    return E('section', { hidden, className: 'card', style: { display: hidden ? 'none' : 'flex', flexDirection: 'column', gap: '9px', border: '1px solid #CBD5E1' } },
      E('strong', { style: { color: '#064E3B', fontSize: '14px' } }, 'Manual stock reorder suggestion'),
      E('div', { style: { fontSize: '11px', color: '#475569' } }, 'Yeh sirf manually entered stock, average farokht aur lead time par mabni estimate hai—live inventory/AI forecast nahin. WhatsApp kholne par message review karke aap khud bhejte hain; koi order place nahin hota.'),
      E('div', { className: 'g2' },
        E(WorkflowField, { label: 'Maal / item', value: restockItem, onChange: setRestockItem, placeholder: 'Cheeni' }),
        E(WorkflowField, { label: 'Unit', value: restockUnit, onChange: setRestockUnit, placeholder: 'bori / kg / carton' }),
        E(WorkflowField, { label: 'Supplier ka naam', value: restockSupplier, onChange: setRestockSupplier }),
        E(WorkflowField, { label: 'Supplier WhatsApp (optional)', type: 'tel', value: restockSupplierPhone, onChange: setRestockSupplierPhone }),
        E(WorkflowField, { label: 'Abhi ka stock', type: 'number', min: '0', step: '0.01', value: currentStockQuantity, onChange: setCurrentStockQuantity }),
        E(WorkflowField, { label: 'Average rozana farokht', type: 'number', min: '0', step: '0.01', value: averageDailySalesQuantity, onChange: setAverageDailySalesQuantity }),
        E(WorkflowField, { label: 'Supplier lead time (din)', type: 'number', min: '1', step: '1', value: supplierLeadTimeDays, onChange: setSupplierLeadTimeDays }),
        E(WorkflowField, { label: 'Extra safety stock (din)', type: 'number', min: '0', step: '1', value: safetyStockDays, onChange: setSafetyStockDays })
      ),
      restockSuggestion
        ? restockSuggestion.ok
          ? E('div', { style: { background: '#FFFBEB', color: '#92400E', borderRadius: '10px', padding: '9px', fontWeight: 800, fontSize: '12px' } },
              `Target stock: ${restockSuggestion.targetStockQuantity.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${restockUnit || 'units'} • Suggested reorder: ${restockSuggestion.suggestedQuantity.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${restockUnit || 'units'}`
            )
          : E('div', { role: 'alert', style: { color: '#9F1239', fontSize: '12px' } }, restockSuggestion.ok === false ? restockSuggestion.error : '')
        : null,
      error ? E('div', { role: 'alert', style: { color: '#9F1239', fontSize: '12px' } }, error) : null,
      E('button', { type: 'button', onClick: shareRestockDraft, className: 'btn-in' }, 'Review WhatsApp reorder draft')
    );
  }

  let title = '';
  let explanation = '';
  let result: BusinessCalculation | null = null;
  const fields: React.ReactNode[] = [];

  if (role === 'DISTRIBUTOR') {
    title = 'Distributor recovery follow-up';
    explanation = 'Invoice aur pehle wasool raqam se baqi nikalein. Save ke baad ledger ke WhatsApp button se reminder khud review karke bhejein; automatic bot nahin.';
    fields.push(
      E(WorkflowField, { key: 'invoice', label: 'Invoice total (Rs)', type: 'number', min: '1', step: '1', value: invoicePkr, onChange: setInvoicePkr }),
      E(WorkflowField, { key: 'received', label: 'Pehle wasool (Rs)', type: 'number', min: '0', step: '1', value: receivedPkr, onChange: setReceivedPkr }),
      E(WorkflowField, { key: 'due-date', label: 'Follow-up date (optional)', type: 'date', value: dueDate, onChange: setDueDate })
    );
    result = invoicePkr.trim()
      ? calculateRecoveryBalance({ invoicePkr: numberValue(invoicePkr), receivedPkr: numberValue(receivedPkr) })
      : null;
  } else if (role === 'MILL') {
    title = 'Cold storage / mill bill';
    explanation = 'Bori, wazan aur storage ke din manually bharein. Stock register ya weighbridge integration nahin.';
    fields.push(
      E(WorkflowField, { key: 'reference', label: 'Lot / maal reference', value: reference, onChange: setReference, placeholder: 'Lot 24 / gandum' }),
      E(WorkflowField, { key: 'bags', label: 'Bori tadaad', type: 'number', min: '1', step: '1', value: bags, onChange: setBags }),
      E(WorkflowField, { key: 'kg', label: 'Har bori ka wazan (kg)', type: 'number', min: '0', step: '0.01', value: kgPerBag, onChange: setKgPerBag }),
      E(WorkflowField, { key: 'rate', label: 'Rozana rate / bori (Rs)', type: 'number', min: '1', step: '1', value: ratePerBagPerDayPkr, onChange: setRatePerBagPerDayPkr }),
      E(WorkflowField, { key: 'days', label: 'Storage ke din', type: 'number', min: '1', step: '1', value: storageDays, onChange: setStorageDays }),
      E(WorkflowField, { key: 'advance', label: 'Advance (Rs)', type: 'number', min: '0', step: '1', value: advancePkr, onChange: setAdvancePkr }),
      E('label', { key: 'type', className: 'lbl' }, 'Entry status',
        E('select', { value: entryType, onChange: (event: React.ChangeEvent<HTMLSelectElement>) => setEntryType(event.target.value as EntryType) },
          E('option', { value: 'UDHAAR' }, 'Baqi / due'),
          E('option', { value: 'PAID' }, 'Wasool / paid')
        )
      )
    );
    result = bags.trim() || ratePerBagPerDayPkr.trim() || storageDays.trim()
      ? calculateStorageBill({
          bags: numberValue(bags),
          kgPerBag: numberValue(kgPerBag),
          ratePerBagPerDayPkr: numberValue(ratePerBagPerDayPkr),
          days: numberValue(storageDays),
          advancePkr: numberValue(advancePkr),
        })
      : null;
  } else if (role === 'TAILOR') {
    title = 'Darzi order + naap';
    explanation = 'Naap customer ki ijazat se bharein. Yeh unencrypted browser ledger mein save honge; sensitive naap record na karein agar yeh storage qabool nahin.';
    fields.push(
      E(WorkflowField, { key: 'ref', label: 'Order / kapray ki tafseel', value: reference, onChange: setReference, placeholder: 'Eid suit / blue fabric' }),
      ...Object.entries(measurements).map(([key, value]) => E(WorkflowField, {
        key,
        label: `${key[0].toUpperCase()}${key.slice(1)} (cm)`,
        type: 'number',
        min: '0',
        step: '0.1',
        value,
        onChange: (next: string) => setMeasurements((current) => ({ ...current, [key]: next })),
      })),
      E(WorkflowField, { key: 'price', label: 'Order total (Rs)', type: 'number', min: '1', step: '1', value: orderPricePkr, onChange: setOrderPricePkr }),
      E(WorkflowField, { key: 'advance', label: 'Advance received (Rs)', type: 'number', min: '0', step: '1', value: advancePkr, onChange: setAdvancePkr })
    );
    const parsedMeasurements = Object.fromEntries(
      Object.entries(measurements).filter(([, value]) => value.trim()).map(([key, value]) => [key, numberValue(value)]),
    );
    result = orderPricePkr.trim()
      ? calculateTailorBalance({
          orderPricePkr: numberValue(orderPricePkr),
          advancePkr: numberValue(advancePkr),
          measurements: parsedMeasurements,
        })
      : null;
  } else if (role === 'TRANSPORT') {
    title = 'Goods adda bilty hisaab';
    explanation = 'Kiraya, commission, driver advance aur diesel ka local estimate. Yeh official bilty number ya live fuel expense nahin.';
    fields.push(
      E(WorkflowField, { key: 'ref', label: 'Bilty / gaari reference', value: reference, onChange: setReference, placeholder: 'Truck number / route' }),
      E(WorkflowField, { key: 'freight', label: 'Bilty kiraya (Rs)', type: 'number', min: '1', step: '1', value: freightPkr, onChange: setFreightPkr }),
      E(WorkflowField, { key: 'commission', label: 'Commission (%)', type: 'number', min: '0', max: '100', step: '0.01', value: commissionPercent, onChange: setCommissionPercent }),
      E(WorkflowField, { key: 'driver', label: 'Driver advance (Rs)', type: 'number', min: '0', step: '1', value: driverAdvancePkr, onChange: setDriverAdvancePkr }),
      E(WorkflowField, { key: 'diesel', label: 'Diesel kharcha (Rs)', type: 'number', min: '0', step: '1', value: dieselPkr, onChange: setDieselPkr }),
      E('label', { key: 'type', className: 'lbl' }, 'Entry status',
        E('select', { value: entryType, onChange: (event: React.ChangeEvent<HTMLSelectElement>) => setEntryType(event.target.value as EntryType) },
          E('option', { value: 'UDHAAR' }, 'Baqi / due'),
          E('option', { value: 'PAID' }, 'Wasool / paid')
        )
      )
    );
    result = freightPkr.trim()
      ? calculateTransportSettlement({
          freightPkr: numberValue(freightPkr),
          commissionPercent: numberValue(commissionPercent),
          driverAdvancePkr: numberValue(driverAdvancePkr),
          dieselPkr: numberValue(dieselPkr),
        })
      : null;
  } else if (role === 'ACADEMY') {
    title = 'Academy fee balance';
    explanation = 'Student fee period ka baqi calculate karein. WhatsApp reminder bhejna manual hai; messages automatically send nahin hote.';
    fields.push(
      E(WorkflowField, { key: 'ref', label: 'Class / course', value: reference, onChange: setReference, placeholder: 'Class 8 / course name' }),
      E(WorkflowField, { key: 'period', label: 'Fee month / period', value: period, onChange: setPeriod, placeholder: 'December 2026' }),
      E(WorkflowField, { key: 'fee', label: 'Fee (Rs)', type: 'number', min: '1', step: '1', value: feePkr, onChange: setFeePkr }),
      E(WorkflowField, { key: 'late', label: 'Late fee (Rs)', type: 'number', min: '0', step: '1', value: lateFeePkr, onChange: setLateFeePkr }),
      E(WorkflowField, { key: 'paid', label: 'Is period mein pehle jama (Rs)', type: 'number', min: '0', step: '1', value: alreadyPaidPkr, onChange: setAlreadyPaidPkr }),
      E(WorkflowField, { key: 'due', label: 'Due date (optional)', type: 'date', value: dueDate, onChange: setDueDate })
    );
    result = feePkr.trim()
      ? calculateFeeBalance({
          feePkr: numberValue(feePkr),
          lateFeePkr: numberValue(lateFeePkr),
          alreadyPaidPkr: numberValue(alreadyPaidPkr),
        })
      : null;
  } else if (role === 'PROPERTY') {
    title = 'Property qist + commission';
    explanation = 'Har installment par commission ka manual hisaab. Yeh legal ownership, escrow, verified installment schedule, ya automatic due alert nahin.';
    fields.push(
      E(WorkflowField, { key: 'ref', label: 'Property / deal reference', value: reference, onChange: setReference, placeholder: 'Plot / file reference' }),
      E(WorkflowField, { key: 'installment', label: 'Qist raqam (Rs)', type: 'number', min: '1', step: '1', value: installmentPkr, onChange: setInstallmentPkr }),
      E(WorkflowField, { key: 'commission', label: 'Commission (%)', type: 'number', min: '0', max: '100', step: '0.01', value: commissionPercent, onChange: setCommissionPercent }),
      E(WorkflowField, { key: 'due', label: 'Qist date (optional)', type: 'date', value: dueDate, onChange: setDueDate }),
      E('label', { key: 'type', className: 'lbl' }, 'Commission status',
        E('select', { value: entryType, onChange: (event: React.ChangeEvent<HTMLSelectElement>) => setEntryType(event.target.value as EntryType) },
          E('option', { value: 'UDHAAR' }, 'Baqi / due'),
          E('option', { value: 'PAID' }, 'Wasool / paid')
        )
      )
    );
    result = installmentPkr.trim()
      ? calculatePropertyCommission({
          installmentPkr: numberValue(installmentPkr),
          commissionPercent: numberValue(commissionPercent),
        })
      : null;
  } else {
    title = 'Maal ke badlay maal • barter';
    explanation = 'Dono taraf ki unit qeemat manually dal kar non-cash record banayein. Yeh cash payment, qarz recovery ya official valuation nahin; maal/measurement khud check karein.';
    fields.push(
        E(WorkflowField, { key: 'gave-item', label: 'Aap ne kya diya?', value: gaveItem, onChange: setGaveItem, placeholder: 'Gandum' }),
        E(WorkflowField, { key: 'gave-qty', label: 'Di hui miktar', type: 'number', min: '0', step: '0.01', value: gaveQuantity, onChange: setGaveQuantity }),
        E(WorkflowField, { key: 'gave-unit', label: 'Di hui unit', value: gaveUnit, onChange: setGaveUnit, placeholder: 'kg / bori' }),
        E(WorkflowField, { key: 'gave-price', label: 'Di hui unit ki qeemat (Rs)', type: 'number', min: '1', step: '1', value: gaveUnitValuePkr, onChange: setGaveUnitValuePkr }),
        E(WorkflowField, { key: 'received-item', label: 'Aap ne badlay mein kya liya?', value: receivedItem, onChange: setReceivedItem, placeholder: 'Khad' }),
        E(WorkflowField, { key: 'received-qty', label: 'Li hui miktar', type: 'number', min: '0', step: '0.01', value: receivedQuantity, onChange: setReceivedQuantity }),
        E(WorkflowField, { key: 'received-unit', label: 'Li hui unit', value: receivedUnit, onChange: setReceivedUnit, placeholder: 'kg / bori' }),
        E(WorkflowField, { key: 'received-price', label: 'Li hui unit ki qeemat (Rs)', type: 'number', min: '1', step: '1', value: receivedUnitValuePkr, onChange: setReceivedUnitValuePkr })
    );
    result = gaveQuantity.trim() || receivedQuantity.trim()
        ? calculateBarterExchange({
            gaveItem,
            gaveQuantity: numberValue(gaveQuantity),
            gaveUnit,
            gaveUnitValuePkr: numberValue(gaveUnitValuePkr),
            receivedItem,
            receivedQuantity: numberValue(receivedQuantity),
            receivedUnit,
            receivedUnitValuePkr: numberValue(receivedUnitValuePkr),
          })
        : null;
  }

  const createDraft = () => {
    setError('');
    if (!party.trim()) { setError('Pehle customer / party ka naam bharein.'); return; }
    if (!result) { setError('Hisaab ke liye zaroori raqmein bharein.'); return; }
    if (result.ok === false) { setError(result.error); return; }
    const extra = [reference.trim(), period.trim() ? `Period ${period.trim()}` : '', dueDate ? `Due ${dueDate}` : '', result.details]
      .filter(Boolean)
      .join(' | ');
    onCreateDraft({
      customerName: party.trim(),
      amountPkr: result.amountPkr,
      entryType: role === 'BARTER'
        ? 'BARTER'
        : role === 'DISTRIBUTOR' || role === 'ACADEMY' || role === 'TAILOR'
          ? 'UDHAAR'
          : entryType,
      details: extra,
    });
  };

  return E('section', { hidden, className: 'card', style: { display: hidden ? 'none' : 'flex', flexDirection: 'column', gap: '9px', border: '1px solid #CBD5E1' } },
    E('strong', { style: { color: '#064E3B', fontSize: '14px' } }, title),
    E('div', { style: { fontSize: '11px', color: '#475569' } }, explanation),
    E(WorkflowField, {
      label: role === 'TAILOR' ? 'Customer ka naam' : role === 'ACADEMY' ? 'Student / parent ka naam' : role === 'PROPERTY' ? 'Buyer / dealer ka naam' : role === 'TRANSPORT' ? 'Customer / driver / party' : role === 'MILL' ? 'Depositor / customer ka naam' : 'Dukaan / customer ka naam',
      value: party,
      onChange: setParty,
      placeholder: 'Naam likhein',
    }),
    E('div', { className: 'g2' }, fields),
    result
      ? result.ok
        ? E('div', { style: { background: role === 'BARTER' ? '#FFFBEB' : '#ECFDF5', color: role === 'BARTER' ? '#92400E' : '#065F46', borderRadius: '10px', padding: '9px', fontWeight: 800, fontSize: '12px' } }, role === 'BARTER'
          ? `Non-cash outgoing goods reference value: Rs. ${result.amountPkr.toLocaleString()} • not a cash transaction`
          : `Calculated ledger amount: Rs. ${result.amountPkr.toLocaleString()} • review before saving`)
        : E('div', { role: 'alert', style: { color: '#9F1239', fontSize: '12px' } }, result.ok === false ? result.error : '')
      : null,
    error ? E('div', { role: 'alert', style: { color: '#9F1239', fontSize: '12px' } }, error) : null,
    E('button', { type: 'button', className: 'btn-in', onClick: createDraft }, 'Hisaab ko reviewable ledger draft mein daalein')
  );
}
