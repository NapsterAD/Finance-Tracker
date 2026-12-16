// The walkthrough always opens on 15 December 2026. All monetary values are paise.
export const today = 15;
export const accounts = ['HDFC Bank', 'State Bank of India', 'Axis Bank', 'Cash'] as const;
export type Account = (typeof accounts)[number];
export const accountLabels: Record<Account, string> = {
  'HDFC Bank': 'HDFC •• 4821',
  'State Bank of India': 'SBI •• 3019',
  'Axis Bank': 'Axis •• 1142',
  Cash: 'Cash',
};
export type Kind = 'Expense' | 'Income' | 'Transfer' | 'Refund';
export type Entry = {
  id: string;
  merchant: string;
  amount: number;
  day: number;
  account: Account;
  to?: Account;
  category: string;
  kind: Kind;
  note?: string;
  sources: string[];
};

export function parseAmount(input: string) {
  const raw = input.trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(raw)) return null;
  const [whole, fraction = ''] = raw.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0')) || null;
}
export function money(paise: number) {
  const n = Math.abs(paise);
  const major = Math.floor(n / 100).toString();
  const prefix = major.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  const decimal = n % 100 ? '.' + String(n % 100).padStart(2, '0') : '';
  return (paise < 0 ? '−' : '') + '₹' + (prefix ? prefix + ',' : '') + major.slice(-3) + decimal;
}

export function totals(entries: Entry[]) {
  let income = 0,
    spent = 0,
    inflow = 0,
    outflow = 0;
  for (const entry of entries) {
    const { kind, amount, account, to } = entry;
    if (kind === 'Income') income += amount;
    if (kind === 'Expense') spent += amount;
    if (kind === 'Refund') spent -= amount;
    // Paying the card moves cash but does not repeat the underlying purchase.
    if (kind === 'Transfer') {
      if (to === 'Axis Bank') outflow += amount;
    } else if (account !== 'Axis Bank') {
      if (kind === 'Expense') outflow += amount;
      else inflow += amount;
    }
  }
  return { income, spent, inflow, outflow };
}

const sample: Entry[] = [
  {
    id: 'food',
    merchant: 'Swiggy',
    kind: 'Expense',
    day: 15,
    amount: 38500,
    category: 'Dining',
    account: 'HDFC Bank',
    sources: ['Bank SMS · 1:12 pm'],
  },
  {
    id: 'ride',
    merchant: 'Auto ride',
    kind: 'Expense',
    day: 15,
    amount: 14000,
    category: 'Transport',
    account: 'Cash',
    sources: ['Manual entry'],
  },
  {
    id: 'basket',
    merchant: 'BigBasket',
    kind: 'Expense',
    day: 14,
    amount: 124000,
    category: 'Groceries',
    account: 'HDFC Bank',
    sources: ['Bank SMS · 10:45 am'],
  },
  {
    id: 'refund',
    merchant: 'Amazon',
    kind: 'Refund',
    day: 14,
    amount: 49900,
    category: 'Refund',
    account: 'Axis Bank',
    sources: ['Card SMS'],
    note: 'Refund for the 10 Dec purchase',
  },
  {
    id: 'card',
    merchant: 'Card repayment',
    kind: 'Transfer',
    day: 14,
    amount: 350000,
    category: 'Transfer',
    account: 'HDFC Bank',
    to: 'Axis Bank',
    sources: ['Bank SMS'],
  },
  {
    id: 'ticket',
    merchant: 'BookMyShow',
    kind: 'Expense',
    day: 13,
    amount: 56000,
    category: 'Entertainment',
    account: 'State Bank of India',
    sources: ['Bank SMS'],
  },
  {
    id: 'purchase',
    merchant: 'Amazon',
    kind: 'Expense',
    day: 10,
    amount: 49900,
    category: 'Shopping',
    account: 'Axis Bank',
    sources: ['Card SMS'],
  },
  {
    id: 'electric',
    merchant: 'Electricity',
    kind: 'Expense',
    day: 8,
    amount: 112500,
    category: 'Utilities',
    account: 'HDFC Bank',
    sources: ['Bank SMS'],
  },
  {
    id: 'rent',
    merchant: 'Rent',
    kind: 'Expense',
    day: 3,
    amount: 1500000,
    category: 'Housing',
    account: 'HDFC Bank',
    sources: ['Manual entry'],
  },
  {
    id: 'pay',
    merchant: 'Salary',
    kind: 'Income',
    day: 1,
    amount: 2500000,
    category: 'Salary',
    account: 'HDFC Bank',
    sources: ['Bank SMS'],
  },
];

export const payments = [
  {
    merchant: 'Netflix',
    day: 16,
    amount: 64900,
    status: 'Pre-debit',
    method: 'HDFC •• 4821',
    source: 'Bank SMS',
    info: 'UPI AutoPay',
  },
  {
    merchant: 'Axis Bank',
    day: 18,
    amount: 600000,
    status: 'Card bill',
    method: 'Visa •• 1142',
    source: 'Card statement',
    info: 'Statement due',
  },
  {
    merchant: 'Airtel Fiber',
    day: 20,
    amount: 79900,
    status: 'Estimated',
    method: 'Axis •• 1142',
    source: 'Previous renewals',
    info: 'Monthly renewal',
  },
];
export const subscriptions = [
  payments[0],
  payments[2],
  { merchant: 'Spotify', day: 23, amount: 11900 },
  { merchant: 'YouTube Premium', day: 25, amount: 14900 },
  { merchant: 'Google One', day: 28, amount: 13000 },
  { merchant: 'iCloud+', day: 29, amount: 7500 },
  { merchant: 'Prime Video', day: 30, amount: 29900 },
  { merchant: 'Music lessons', day: 31, amount: 32600 },
];
export const mandates = [
  { merchant: 'Netflix', account: 'UPI AutoPay · HDFC •• 4821', limit: 79900 },
  { merchant: 'Spotify', account: 'UPI AutoPay · SBI •• 3019', limit: 19900 },
  { merchant: 'Airtel Fiber', account: 'Card · Axis •• 1142', limit: 99900 },
];
export const recurring = subscriptions.reduce((sum, s) => sum + s.amount, 0);
export const due = payments.reduce((sum, p) => sum + p.amount, 0);
export function dateLabel(day: number) {
  if (day === today) return 'Today, 15 Dec';
  if (day === today - 1) return 'Yesterday, 14 Dec';
  return (
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(2026, 11, day).getDay()] +
    ', ' +
    day +
    ' Dec'
  );
}

export type Demo = { entries: Entry[]; pending: Entry[]; reminders: string[] };
export const initial: Demo = {
  entries: sample,
  pending: [
    { ...sample[0], sources: ['Manual entry · 1:15 pm'] },
    { ...sample[2], sources: ['Manual entry · 10:50 am'] },
  ],
  reminders: [],
};
export type Action =
  | { type: 'add'; entry: Entry }
  | { type: 'resolve'; id: string; merge: boolean }
  | { type: 'remind'; merchant: string; enabled: boolean }
  | { type: 'reset' };

export function reducer(state: Demo, action: Action): Demo {
  switch (action.type) {
    case 'reset':
      return initial;
    case 'add':
      return { ...state, entries: [action.entry, ...state.entries] };
    case 'remind': {
      const rest = state.reminders.filter((m) => m !== action.merchant);
      return { ...state, reminders: action.enabled ? [...rest, action.merchant] : rest };
    }
    case 'resolve': {
      const candidate = state.pending.find((entry) => entry.id === action.id);
      if (!candidate) return state;
      const entries = action.merge
        ? state.entries.map((entry) =>
            entry.id === candidate.id
              ? { ...entry, sources: [...entry.sources, ...candidate.sources] }
              : entry,
          )
        : [{ ...candidate, id: candidate.id + '-manual' }, ...state.entries];
      return {
        ...state,
        entries,
        pending: state.pending.filter((entry) => entry.id !== action.id),
      };
    }
  }
}
