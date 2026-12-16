import { useState } from 'react';
import { View, StyleSheet, TextInput, Keyboard } from 'react-native';
import { Check, ChevronDown, Combine, Info, MessageSquareText, Pencil, Plus, X } from './icons';
import {
  accountLabels,
  accounts,
  dateLabel,
  money,
  parseAmount,
  today,
  totals,
  type Account,
  type Entry,
} from './ledger';
import { useDemo } from './demo';
import type { ScreenProps } from './navigation';
import {
  Amount,
  between,
  border,
  Button,
  Circle,
  colors,
  fonts,
  grow,
  Header,
  Item,
  Page,
  Pair,
  row,
  Segments,
  Sheet,
  T,
  Tag,
  Tap,
} from './ui';

const { ink, lime, lilac, muted, white, green } = colors;
function signedAmount(e: Entry) {
  return (e.kind === 'Transfer' ? '' : e.kind === 'Expense' ? '−' : '+') + money(e.amount);
}
function subtitle(e: Entry) {
  if (e.to)
    return (
      'Transfer · ' +
      accountLabels[e.account].split(' •')[0] +
      ' to ' +
      accountLabels[e.to].split(' •')[0]
    );
  return e.category + ' · ' + e.account;
}
export function Activity({ navigation: nav, route }: ScreenProps<'Activity'>) {
  const { state } = useDemo();
  const [detail, setDetail] = useState<Entry>();
  const filter = route.params?.account;
  const entries = state.entries.filter((e) => !filter || e.account === filter || e.to === filter);
  const days = Array.from(new Set(entries.map((e) => e.day))).sort((a, b) => b - a);
  const daily = Array.from(
    { length: 7 },
    (_, i) => totals(entries.filter((e) => e.day === today - 6 + i)).spent,
  );
  const max = Math.max(...daily, 1);
  return (
    <Page tab="Activity">
      <Header
        title="Activity"
        right={<Circle icon={Plus} label="Add transaction" onPress={() => nav.navigate('Add')} />}
      />
      {filter && (
        <Tap
          label="Clear filter"
          onPress={() => nav.setParams({ account: undefined })}
          style={[row, { gap: 12, padding: 10, marginBottom: 10 }]}
        >
          <T>{accountLabels[filter]}</T>
          <X size={18} color={ink} />
        </Tap>
      )}
      <View style={[between, styles.chart]}>
        <View style={grow}>
          <T size={14}>December spending</T>
          <View style={{ marginTop: 10 }}>
            <Amount size={33} value={money(totals(entries).spent)} />
          </View>
        </View>
        <View style={{ width: '40%', gap: 8 }}>
          <View style={[between, { alignItems: 'flex-end', height: 63 }]}>
            {daily.map((value, i) => (
              <View
                key={i}
                style={{
                  width: '10%',
                  height: Math.max(4, Math.round((63 * value) / max)),
                  borderRadius: 8,
                  backgroundColor: i === 6 ? ink : '#937AE7',
                }}
              />
            ))}
          </View>
          <T size={11} style={{ textAlign: 'center' }}>
            9 – 15 Dec
          </T>
        </View>
      </View>
      {days.length === 0 && <T style={{ marginTop: 28 }}>No activity in December.</T>}
      {days.map((day) => {
        const items = entries.filter((e) => e.day === day);
        return (
          <View key={day}>
            <T weight="bold" color={muted} style={{ marginTop: 18, marginLeft: 4 }}>
              {dateLabel(day)}
            </T>
            {items.map((entry, i) => (
              <Item
                key={entry.id}
                name={entry.merchant}
                sub={subtitle(entry)}
                amount={signedAmount(entry)}
                last={i === items.length - 1}
                onPress={() => setDetail(entry)}
              />
            ))}
          </View>
        );
      })}
      {detail && (
        <Sheet title={detail.merchant} onClose={() => setDetail(undefined)}>
          <T weight="heavy" size={30}>
            {signedAmount(detail)}
          </T>
          <Pair label="Type" value={detail.kind} />
          <Pair label="Date" value={dateLabel(detail.day)} />
          <Pair label={detail.to ? 'From' : 'Account'} value={accountLabels[detail.account]} />
          {detail.to ? (
            <Pair label="To" value={accountLabels[detail.to]} />
          ) : (
            <Pair label="Category" value={detail.category} />
          )}
          {detail.sources.map((source) => (
            <Pair key={source} label="Source" value={source} />
          ))}
          {detail.note && <Pair label="Note" value={detail.note} />}
          {state.pending.some((e) => e.id === detail.id) && (
            <View style={{ marginTop: 18 }}>
              <Button
                label="Review possible duplicate"
                onPress={() => {
                  setDetail(undefined);
                  nav.navigate('Review', { id: detail.id });
                }}
              />
            </View>
          )}
        </Sheet>
      )}
    </Page>
  );
}
const kinds = ['Expense', 'Income', 'Transfer'] as const;
const categories = {
  Expense: [
    'Dining',
    'Transport',
    'Entertainment',
    'Groceries',
    'Utilities',
    'Housing',
    'Shopping',
    'Other',
  ],
  Income: ['Salary', 'Freelance', 'Interest', 'Gift', 'Other'],
};
type Field = 'Category' | 'Account' | 'From' | 'To' | 'Date';
export function Add({ navigation: nav }: ScreenProps<'Add'>) {
  const { dispatch } = useDemo();
  const [kind, setKind] = useState<(typeof kinds)[number]>('Expense');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Dining');
  const [amount, setAmount] = useState('');
  const [account, setAccount] = useState<Account>('HDFC Bank');
  const [to, setTo] = useState<Account>('Axis Bank');
  const [day, setDay] = useState(today);
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [picker, setPicker] = useState<Field>();
  const [error, setError] = useState('');
  const transfer = kind === 'Transfer';
  const party = kind === 'Expense' ? 'Merchant' : 'Received from';
  function change(value: string) {
    const next = kinds.find((k) => k === value)!;
    if (next === kind) return;
    setKind(next);
    setError('');
    if (next !== 'Transfer') setCategory(categories[next][0]);
    if (account === 'Axis Bank' && next !== 'Expense') setAccount('HDFC Bank');
  }
  function save() {
    const paise = parseAmount(amount);
    if (!paise) return setError('Enter a positive amount with up to two decimal places.');
    if (!transfer && !merchant.trim())
      return setError(kind === 'Expense' ? 'Enter a merchant name.' : 'Enter the income source.');
    if (transfer && to === account) return setError('Choose different accounts.');
    const entry: Entry = {
      id: 'manual-' + Date.now(),
      merchant: transfer ? (to === 'Axis Bank' ? 'Card repayment' : 'Transfer') : merchant.trim(),
      amount: paise,
      kind,
      category: transfer ? 'Transfer' : category,
      day,
      account,
      to: transfer ? to : undefined,
      note: note.trim(),
      sources: ['Manual entry'],
    };
    dispatch({ type: 'add', entry });
    nav.popTo('Activity');
  }
  function select(field: Field, value: string) {
    return (
      <Tap
        label={field}
        onPress={() => {
          Keyboard.dismiss();
          setPicker(field);
        }}
        style={[styles.input, between]}
      >
        <View style={grow}>
          <T size={13} color={muted}>
            {field}
          </T>
          <T size={17} weight="bold">
            {value}
          </T>
        </View>
        <ChevronDown size={20} color={ink} />
      </Tap>
    );
  }
  function choices() {
    if (picker === 'Date') return Array.from({ length: today }, (_, i) => String(today - i));
    if (picker === 'Category') return categories[kind === 'Expense' ? 'Expense' : 'Income'];
    return accounts.filter((a) =>
      picker === 'To' ? a !== account : kind === 'Expense' || a !== 'Axis Bank',
    );
  }
  function pick(value: string) {
    if (picker === 'Date') setDay(Number(value));
    else if (picker === 'Category') setCategory(value);
    else if (picker === 'To') setTo(value as Account);
    else {
      setAccount(value as Account);
      if (to === value) setTo('Axis Bank');
    }
    setPicker(undefined);
    setError('');
  }
  return (
    <Page
      footer={
        <>
          {!!error && (
            <T accessibilityRole="alert" size={14} color="#A12B22">
              {error}
            </T>
          )}
          <Button label={'Save ' + kind.toLowerCase()} icon={Check} onPress={save} />
        </>
      }
    >
      <Header title="Add transaction" back />
      <Segments items={kinds} selected={kind} onChange={change} />
      <View style={styles.amount}>
        <T size={14}>Amount</T>
        <View style={[row, { justifyContent: 'center', marginTop: 5 }]}>
          <T size={amount.length > 8 ? 30 : 43} weight="heavy">
            ₹
          </T>
          <TextInput
            value={amount}
            onChangeText={(v) => {
              setAmount(v);
              setError('');
            }}
            placeholder="0"
            keyboardType="decimal-pad"
            accessibilityLabel="Amount"
            maxLength={11}
            placeholderTextColor="#616D24"
            style={[
              styles.amountField,
              {
                width: Math.max(
                  36,
                  Math.min(260, amount.length * (amount.length > 8 ? 19 : 28) + 10),
                ),
                fontSize: amount.length > 8 ? 30 : 43,
              },
            ]}
          />
        </View>
      </View>
      {!transfer && (
        <>
          <View style={styles.input}>
            <T size={13} color={muted}>
              {party}
            </T>
            <TextInput
              accessibilityLabel={party}
              value={merchant}
              maxLength={60}
              onChangeText={(v) => {
                setMerchant(v);
                setError('');
              }}
              style={styles.field}
              placeholder={kind === 'Expense' ? 'Enter merchant' : 'Enter source'}
              placeholderTextColor={muted}
            />
          </View>
          {select('Category', category)}
        </>
      )}
      {select(transfer ? 'From' : 'Account', accountLabels[account])}
      {transfer && select('To', accountLabels[to])}
      {select('Date', day + ' Dec 2026')}
      {showNote ? (
        <View style={styles.input}>
          <TextInput
            accessibilityLabel="Note"
            autoFocus
            placeholder="Optional note"
            placeholderTextColor={muted}
            value={note}
            maxLength={160}
            onChangeText={setNote}
            style={styles.field}
          />
        </View>
      ) : (
        <Tap
          style={[row, { gap: 7, minHeight: 53, paddingLeft: 8 }]}
          label="Add note"
          onPress={() => setShowNote(true)}
        >
          <Plus size={18} color={ink} />
          <T>Add note</T>
        </Tap>
      )}
      {picker && (
        <Sheet title={picker} onClose={() => setPicker(undefined)}>
          {choices().map((choice) => {
            const label =
              picker === 'Date'
                ? dateLabel(Number(choice))
                : picker === 'Category'
                  ? choice
                  : accountLabels[choice as Account];
            return (
              <Tap key={choice} label={label} style={styles.choice} onPress={() => pick(choice)}>
                <T size={16}>{label}</T>
              </Tap>
            );
          })}
        </Sheet>
      )}
    </Page>
  );
}

export function Review({ route, navigation: nav }: ScreenProps<'Review'>) {
  const { state, dispatch } = useDemo();
  const pending = state.pending.find((p) => p.id === route.params?.id) ?? state.pending[0];
  if (!pending)
    return (
      <Page footer={<Button label="Back to home" onPress={() => nav.popTo('Home')} />}>
        <Header title="Review" back />
        <View style={[styles.confirm, grow]}>
          <Check color={green} size={50} />
          <T size={27} weight="heavy">
            All reviewed
          </T>
          <T color={muted}>Your activity is up to date.</T>
        </View>
      </Page>
    );
  const original = state.entries.find((e) => e.id === pending.id)!;
  function resolve(merge: boolean) {
    dispatch({ type: 'resolve', id: pending.id, merge });
  }
  return (
    <Page
      footer={
        <>
          <Button label="Merge as one" icon={Combine} onPress={() => resolve(true)} />
          <Button label="Keep separate" icon={null} bg={white} onPress={() => resolve(false)} />
        </>
      }
    >
      <Header
        title="Review"
        back
        right={<Tag text={state.pending.length + ' left'} bg="#EAE6FA" />}
      />
      <T size={31} weight="heavy" style={{ marginTop: 12 }}>
        Same payment?
      </T>
      <T size={16} weight="regular" color={muted} style={{ marginTop: 10, marginBottom: 22 }}>
        These records may refer to one purchase.
      </T>
      {[original, pending].map((e, i) => {
        const Icon = i === 0 ? MessageSquareText : Pencil;
        const [source, time] = e.sources[0].split(' · ');
        return (
          <View
            key={source}
            style={[styles.review, { backgroundColor: i === 0 ? lilac : '#FFC5A0' }]}
          >
            <View
              style={[
                row,
                { gap: 9, paddingBottom: 16, borderBottomWidth: 1, borderColor: '#17171730' },
              ]}
            >
              <Icon color={ink} size={20} />
              <T weight="bold">{source}</T>
            </View>
            <View style={[between, { marginTop: 13, marginBottom: 8 }]}>
              <T weight="bold" size={22}>
                {e.merchant}
              </T>
              <T weight="heavy" size={24}>
                {money(e.amount)}
              </T>
            </View>
            <T size={14}>
              {e.day} Dec · {time} · {accountLabels[e.account]}
            </T>
          </View>
        );
      })}
      <View style={[row, { gap: 9, paddingHorizontal: 4, marginTop: 10 }]}>
        <Info size={18} color={muted} />
        <T color={muted} style={grow}>
          Merging keeps both sources on file. Keeping both adds {money(pending.amount)} to spending.
        </T>
      </View>
    </Page>
  );
}
const styles = StyleSheet.create({
  chart: { backgroundColor: lilac, borderRadius: 30, padding: 20, minHeight: 128, gap: 8 },
  amount: {
    backgroundColor: lime,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 29,
    minHeight: 132,
    marginTop: 18,
    marginBottom: 9,
  },
  amountField: {
    fontFamily: fonts.heavy,
    color: ink,
    letterSpacing: -1.4,
    maxWidth: '83%',
    padding: 0,
  },
  field: { fontFamily: fonts.bold, fontSize: 17, padding: 0, color: ink, minHeight: 28 },
  input: {
    ...border,
    borderRadius: 21,
    marginTop: 12,
    backgroundColor: white,
    paddingHorizontal: 19,
    paddingVertical: 11,
    minHeight: 70,
    justifyContent: 'center',
    gap: 4,
  },
  choice: {
    minHeight: 54,
    justifyContent: 'center',
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
  },
  review: { padding: 20, borderRadius: 28, marginBottom: 16 },
  confirm: { justifyContent: 'center', alignItems: 'center', gap: 9 },
});
