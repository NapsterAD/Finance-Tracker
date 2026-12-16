import { test } from 'node:test';
import assert from 'node:assert/strict';
import { due, initial, money, parseAmount, recurring, reducer, totals } from '../src/ledger.ts';

test('money uses integer paise and Indian digit grouping', () => {
  assert.equal(parseAmount('120.5'), 12050);
  assert.equal(parseAmount('0.01'), 1);
  assert.equal(money(-12345678), '−₹1,23,456.78');
  assert.equal(money(1000000000), '₹1,00,00,000');
  for (const invalid of ['-10', '0', '1.232', '5e2', 'NaN', '12x', '0.00', ''])
    assert.equal(parseAmount(invalid), null);
});
test('scheduled amounts and duplicate candidates do not inflate spending', () => {
  assert.equal(recurring, 254600);
  assert.equal(due, 744800);
  assert.deepEqual(totals(initial.entries), {
    income: 2500000,
    spent: 1845000,
    inflow: 2500000,
    outflow: 2195000,
  });
});
test('review retains evidence and only counts a separate expense once', () => {
  const merged = reducer(initial, { type: 'resolve', id: 'food', merge: true });
  assert.equal(merged.entries[0].sources.length, 2);
  assert.equal(merged.pending.length, 1);
  assert.deepEqual(totals(merged.entries), totals(initial.entries));
  const action = { type: 'resolve', id: 'basket', merge: false };
  const split = reducer(merged, action);
  assert.equal(totals(split.entries).spent, 1969000);
  assert.equal(reducer(split, action), split);
  assert.equal(split.pending.length, 0);
});
test('card repayment and internal transfers differ from purchases', () => {
  const transfer = initial.entries.find((e) => e.kind === 'Transfer');
  assert.deepEqual(totals([transfer]), { income: 0, spent: 0, inflow: 0, outflow: 350000 });
  assert.deepEqual(totals([{ ...transfer, to: 'Cash' }]), {
    income: 0,
    spent: 0,
    inflow: 0,
    outflow: 0,
  });
  const card = initial.entries.find((e) => e.id === 'purchase');
  assert.deepEqual(totals([card]), { income: 0, spent: 49900, inflow: 0, outflow: 0 });
  assert.deepEqual(totals([card, { ...card, kind: 'Refund' }]), {
    income: 0,
    spent: 0,
    inflow: 0,
    outflow: 0,
  });
});
test('manual income and spending update totals at paise precision', () => {
  const expense = { ...initial.entries[0], id: 'snack', amount: 2055 };
  const a = reducer(initial, { type: 'add', entry: expense });
  const b = reducer(a, {
    type: 'add',
    entry: { ...expense, id: 'gift', kind: 'Income', amount: 5000 },
  });
  assert.deepEqual(totals(b.entries), {
    spent: 1847055,
    income: 2505000,
    inflow: 2505000,
    outflow: 2197055,
  });
});
test('reminders are idempotent, removable and reset with the demo', () => {
  const remind = { type: 'remind', merchant: 'Netflix', enabled: true };
  const updated = reducer(reducer(initial, remind), remind);
  assert.deepEqual(updated.reminders, ['Netflix']);
  assert.deepEqual(reducer(updated, { ...remind, enabled: false }).reminders, []);
  assert.equal(reducer(updated, { type: 'reset' }), initial);
});
