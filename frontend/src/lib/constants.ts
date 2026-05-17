export const PAYMENT_MODES = [
  { value: 'cash', label: 'Cash' },
  { value: 'upi', label: 'UPI' },
  { value: 'bank', label: 'Bank' },
  { value: 'other', label: 'Other' },
] as const;

export const REF_ID_LABELS: Record<string, string> = {
  cash: 'Collector Name',
  upi: 'UTR ID',
  bank: 'Cheque / Transaction Number',
  other: 'Other Details / Remarks',
};
