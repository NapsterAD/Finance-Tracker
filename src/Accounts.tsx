import { useState } from 'react';
import { View, Image } from 'react-native';
import {
  Archive,
  ArrowUpRight,
  Bell,
  Calendar,
  ChevronRight,
  Layers,
  Repeat,
  Settings2,
  ShieldCheck,
  type LucideIcon,
} from './icons';
import {
  Amount,
  Brand,
  Button,
  colors,
  grow,
  Header,
  Item,
  Page,
  Pair,
  Section,
  Sheet,
  T,
  Tap,
  row,
  between,
} from './ui';
import { useNav } from './navigation';
import { useDemo } from './demo';
import { accountLabels, money, payments, totals } from './ledger';
import { wallet } from './Overview';
const { ink, lilac, muted } = colors;
export function Accounts() {
  const nav = useNav();
  const { state } = useDemo();
  const { inflow, outflow } = totals(state.entries);
  return (
    <Page tab="Accounts">
      <Header title="Accounts" />
      <View
        style={{
          backgroundColor: lilac,
          borderRadius: 31,
          paddingHorizontal: 20,
          paddingBottom: 19,
        }}
      >
        <View style={between}>
          <View style={[grow, { gap: 10 }]}>
            <T weight="bold">December cash flow</T>
            <Amount value={(inflow > outflow ? '+' : '') + money(inflow - outflow)} />
          </View>
          <Image source={wallet} resizeMode="contain" style={{ width: '40%', height: 141 }} />
        </View>
        <View
          style={[
            between,
            { borderTopWidth: 1, borderTopColor: '#AC9DED', paddingTop: 17, gap: 16 },
          ]}
        >
          {[
            ['Inflow', money(inflow)],
            ['Outflow', money(outflow)],
          ].map(([label, value]) => (
            <View style={[grow, { gap: 4 }]} key={label}>
              <T size={14}>{label}</T>
              <Amount size={19} value={value} />
            </View>
          ))}
        </View>
      </View>
      <Section title="Bank accounts" />
      {(['HDFC Bank', 'State Bank of India'] as const).map((account) => (
        <Item
          key={account}
          name={account}
          sub={'Savings •• ' + accountLabels[account].slice(-4)}
          onPress={() => nav.navigate('Activity', { account })}
        />
      ))}
      <Section title="Credit cards" />
      <Tap
        label="Axis card bill"
        onPress={() => nav.navigate('Payment', { index: 1 })}
        style={{ backgroundColor: '#FFD8BC', padding: 18, borderRadius: 27, marginTop: 6 }}
      >
        <View style={[row, { gap: 12 }]}>
          <Brand name="Axis Bank" />
          <View style={grow}>
            <T size={16} weight="bold">
              Axis Bank
            </T>
            <T size={14}>Visa •• 1142</T>
          </View>
          <ArrowUpRight color={ink} size={22} />
        </View>
        <View
          style={[
            between,
            { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#E8B998' },
          ]}
        >
          <T>Bill due 18 Dec</T>
          <T size={21} weight="bold">
            {money(payments[1].amount)}
          </T>
        </View>
      </Tap>
      <Section title="Other" />
      <Item
        name="Cash"
        sub="Manual entries"
        last
        onPress={() => nav.navigate('Activity', { account: 'Cash' })}
      />
    </Page>
  );
}
type Panel = 'Sources' | 'Reminders' | 'Privacy & security' | 'Backup & restore' | 'Settings';
export function More() {
  const nav = useNav();
  const { state, dispatch } = useDemo();
  const [panel, setPanel] = useState<Panel>();
  const [confirm, setConfirm] = useState(false);
  const close = () => {
    setPanel(undefined);
    setConfirm(false);
  };
  function menu(label: string, Icon: LucideIcon, go: () => void, prefs = false, extra = '') {
    return (
      <Tap label={label} onPress={go} style={[row, { gap: 14, minHeight: 60 }]}>
        <View
          style={{ backgroundColor: prefs ? '#E6F5BC' : '#E8E2FF', padding: 11, borderRadius: 25 }}
        >
          <Icon color={ink} size={20} />
        </View>
        <View
          style={[row, grow, { minHeight: 60, borderBottomWidth: 1, borderColor: colors.line }]}
        >
          <T style={grow} weight="bold" size={16}>
            {label}
          </T>
          {extra !== '' && (
            <T color={muted} style={{ marginRight: 10 }} size={13}>
              {extra}
            </T>
          )}
          <ChevronRight size={18} color={ink} />
        </View>
      </Tap>
    );
  }
  return (
    <Page tab="More">
      <Header title="More" />
      <Tap
        label="Review queue"
        style={[
          row,
          { borderRadius: 28, padding: 20, gap: 13, backgroundColor: colors.peach, minHeight: 99 },
        ]}
        onPress={() => nav.navigate('Review')}
      >
        <View style={{ backgroundColor: 'white', borderRadius: 24, padding: 12 }}>
          <Layers size={20} color={ink} />
        </View>
        <View style={grow}>
          <T size={19} weight="bold">
            Review queue
          </T>
          <T size={14}>
            {state.pending.length === 0
              ? 'All reviewed'
              : state.pending.length === 1
                ? '1 item to check'
                : '2 items to check'}
          </T>
        </View>
        <ArrowUpRight color={ink} size={22} />
      </Tap>
      <Section title="Manage" />
      {menu('Upcoming payments', Calendar, () => nav.navigate('Upcoming'))}
      {menu('Mandates', Repeat, () => nav.navigate('Autopay', { mandates: true }))}
      {menu('Sources', Layers, () => setPanel('Sources'), false, 'Demo')}
      {menu('Reminders', Bell, () => setPanel('Reminders'), false, String(state.reminders.length))}
      <Section title="Preferences" />
      {menu('Privacy & security', ShieldCheck, () => setPanel('Privacy & security'), true)}
      {menu('Backup & restore', Archive, () => setPanel('Backup & restore'), true)}
      {menu('Settings', Settings2, () => setPanel('Settings'), true)}
      <T style={{ textAlign: 'center', marginVertical: 16 }} color={muted} size={13}>
        Loop · Sample data · 15 Dec 2026
      </T>
      {panel && (
        <Sheet title={panel} onClose={close}>
          {panel === 'Sources' && (
            <>
              <Pair label="Bank alerts" value="Simulated" />
              <Pair label="Manual entry" value="Enabled" />
              <T style={{ marginVertical: 12 }}>
                This demo uses sample transactions. It has no access to your messages or bank
                accounts.
              </T>
            </>
          )}
          {panel === 'Reminders' && (
            <>
              <T color={muted}>Demo reminders stay in this session. Phone alerts are disabled.</T>
              {payments.map((p, index) => (
                <Item
                  key={p.merchant}
                  name={p.merchant}
                  sub={
                    state.reminders.includes(p.merchant)
                      ? p.day - 1 + ' Dec · 6:00 pm'
                      : 'No reminder set'
                  }
                  onPress={() => {
                    close();
                    nav.navigate('Payment', { index });
                  }}
                />
              ))}
            </>
          )}
          {panel === 'Privacy & security' && (
            <T>
              Use sample data only. Entries stay in memory and clear on reload. This demo does not
              connect to banks or upload your records.
            </T>
          )}
          {panel === 'Backup & restore' && (
            <T>
              Backup and restore are unavailable in demo mode. To restore the original sample
              entries, open Settings and reset the demo.
            </T>
          )}
          {panel === 'Settings' && (
            <View style={{ gap: 20 }}>
              <T>
                {confirm
                  ? 'This clears your demo entries, review choices and reminders.'
                  : 'This session uses sample data for December 2026.'}
              </T>
              <Button
                label={confirm ? 'Confirm reset' : 'Reset demo'}
                onPress={() => {
                  if (!confirm) return setConfirm(true);
                  dispatch({ type: 'reset' });
                  close();
                  nav.reset({ index: 0, routes: [{ name: 'Home' }] });
                }}
              />
            </View>
          )}
        </Sheet>
      )}
    </Page>
  );
}
