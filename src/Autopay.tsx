import { useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { ArrowUpRight, Bell, CalendarDays, Check, Info, X } from './icons';
import { useDemo } from './demo';
import {
  dateLabel,
  due,
  mandates,
  money,
  payments,
  recurring,
  subscriptions,
  today,
} from './ledger';
import { type ScreenProps, useNav } from './navigation';
import {
  between,
  border,
  Brand,
  Button,
  Circle,
  colors,
  grow,
  Header,
  Item,
  Logo,
  Page,
  Pair,
  row,
  Section,
  Segments,
  Sheet,
  T,
  Tag,
  Tap,
} from './ui';
import { clock } from './Overview';

const { ink, lime, lilac, orange, white, muted } = colors;
export function Autopay({ route, navigation: nav }: ScreenProps<'Autopay'>) {
  const limits = route.params?.mandates === true;
  const [detail, setDetail] = useState<string>();
  const subscription = subscriptions.find((s) => s.merchant === detail);
  const mandate = mandates.find((m) => m.merchant === detail);
  const index = payments.findIndex((p) => p.merchant === detail);
  return (
    <Page tab="Autopay">
      <Header
        title="Autopay"
        right={
          <Circle
            label="Upcoming payments"
            icon={CalendarDays}
            onPress={() => nav.navigate('Upcoming')}
          />
        }
      />
      <Segments
        items={['Subscriptions', 'Mandates']}
        selected={limits ? 'Mandates' : 'Subscriptions'}
        onChange={(choice) => nav.setParams({ mandates: choice === 'Mandates' })}
      />
      <View style={[between, styles.recurring, { backgroundColor: limits ? lilac : orange }]}>
        <View style={{ gap: 8, flex: 1 }}>
          <T weight="bold">{limits ? 'Active mandates' : 'Monthly recurring'}</T>
          <T size={36} weight="heavy" numberOfLines={1} adjustsFontSizeToFit>
            {limits ? mandates.length + ' active' : money(recurring)}
          </T>
          <T size={14}>{limits ? 'From bank alerts' : subscriptions.length + ' subscriptions'}</T>
        </View>
        <Image source={clock} resizeMode="contain" style={{ width: '44%', height: 150 }} />
      </View>
      {limits ? (
        <>
          <Section title="Authorised limits" />
          {mandates.map((m) => (
            <Item
              key={m.merchant}
              name={m.merchant}
              sub={m.account}
              amount={money(m.limit)}
              onPress={() => setDetail(m.merchant)}
            />
          ))}
          <View style={[styles.note, row]}>
            <Info size={20} color={ink} />
            <T size={14} style={grow}>
              Limits show the most each merchant can debit. Actual charges may be lower.
            </T>
          </View>
        </>
      ) : (
        <>
          <Section title="Renewals" action="Calendar" onPress={() => nav.navigate('Upcoming')} />
          {subscriptions.map((s, i) => (
            <Item
              key={s.merchant}
              name={s.merchant}
              sub={s.day + ' Dec · Monthly'}
              amount={money(s.amount)}
              last={i === subscriptions.length - 1}
              onPress={() => setDetail(s.merchant)}
            />
          ))}
        </>
      )}
      {detail && subscription && (
        <Sheet title={detail} onClose={() => setDetail(undefined)}>
          <Pair label="Monthly price" value={money(subscription.amount)} />
          <Pair label="Next renewal" value={subscription.day + ' Dec 2026'} />
          {mandate && (
            <>
              <Pair label="Mandate limit" value={money(mandate.limit)} />
              <Pair label="Method" value={mandate.account} />
            </>
          )}
          {index !== -1 && (
            <View style={{ marginTop: 18 }}>
              <Button
                label="View payment"
                onPress={() => {
                  setDetail(undefined);
                  nav.navigate('Payment', { index });
                }}
              />
            </View>
          )}
        </Sheet>
      )}
    </Page>
  );
}
export function Upcoming() {
  const nav = useNav();
  const { state } = useDemo();
  return (
    <Page tab="Home">
      <Header title="Upcoming" back />
      <View style={styles.calendar}>
        <View style={between}>
          <T size={20} weight="heavy">
            December 2026
          </T>
          <Tag text="This week" bg="#E8E3FF" />
        </View>
        <View style={[between, { marginVertical: 18 }]}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
            const n = i + 14,
              on = n === today,
              index = payments.findIndex((p) => p.day === n);
            const content = (
              <>
                <T size={12} color={on ? white : ink}>
                  {day}
                </T>
                <T size={17} weight="bold" color={on ? lime : ink}>
                  {n}
                </T>
                {index >= 0 && <View style={styles.dayDot} />}
              </>
            );
            if (index >= 0)
              return (
                <Tap
                  key={n}
                  style={styles.day}
                  label={'Payment on ' + n + ' Dec'}
                  onPress={() => nav.navigate('Payment', { index })}
                >
                  {content}
                </Tap>
              );
            return (
              <View key={n} style={[styles.day, on && { backgroundColor: ink }]}>
                {content}
              </View>
            );
          })}
        </View>
        <View style={{ paddingTop: 16, borderTopColor: '#A997E8', borderTopWidth: 1 }}>
          <T size={14}>Due in 7 days</T>
          <View style={between}>
            <T size={34} weight="heavy">
              {money(due)}
            </T>
            <T>{payments.length} payments</T>
          </View>
        </View>
      </View>
      {payments.map((p, index) => (
        <View key={p.merchant} style={{ marginTop: 20, gap: 8 }}>
          <T size={14} color={muted} weight="bold" style={{ marginLeft: 5 }}>
            {dateLabel(p.day)}
          </T>
          <Tap
            label={p.merchant + ' payment'}
            onPress={() => nav.navigate('Payment', { index })}
            style={styles.bill}
          >
            <Brand name={p.merchant} />
            <View style={[grow, { gap: 4 }]}>
              <T weight="bold" size={16}>
                {p.merchant}
              </T>
              <Tag text={p.status} bg={['#D7F4CB', '#EAE5FF', '#FFE5C6'][index]} />
            </View>
            {state.reminders.includes(p.merchant) && <Bell size={16} color={ink} />}
            <T weight="bold" size={17}>
              {money(p.amount)}
            </T>
          </Tap>
        </View>
      ))}
    </Page>
  );
}

export function Payment({ route, navigation: nav }: ScreenProps<'Payment'>) {
  const { state, dispatch } = useDemo();
  const { index } = route.params;
  const p = payments[index];
  const enabled = state.reminders.includes(p.merchant);
  const isEstimate = p.status === 'Estimated';
  const when = p.day === today + 1 ? 'tomorrow' : 'on ' + p.day + ' Dec';
  function remind() {
    dispatch({ type: 'remind', merchant: p.merchant, enabled: !enabled });
    if (!enabled) nav.navigate('Reminder', { index });
  }
  return (
    <Page
      bg={ink}
      footer={
        <Button
          label={enabled ? 'Remove reminder' : 'Set reminder'}
          bg={lime}
          icon={Bell}
          onPress={remind}
        />
      }
    >
      <Header title="Payment details" dark back />
      <View style={styles.ticket}>
        <View style={[row, { gap: 14 }]}>
          <Brand name={p.merchant} size={57} />
          <View style={grow}>
            <T size={22} weight="heavy">
              {p.merchant}
            </T>
            <T size={14}>{p.status === 'Pre-debit' ? 'Pre-debit notice' : p.status}</T>
          </View>
        </View>
        <T size={60} style={{ marginTop: 13 }} weight="heavy">
          {money(p.amount)}
        </T>
        <T size={18}>{(isEstimate ? 'Expected ' : index === 1 ? 'Due ' : 'Scheduled ') + when}</T>
        <View style={styles.perforation}>
          {Array.from({ length: 26 }, (_, i) => (
            <View key={i} style={{ height: 1, width: 6, backgroundColor: '#899C2D' }} />
          ))}
          <View style={[styles.notch, { left: -12 }]} />
          <View style={[styles.notch, { right: -12 }]} />
        </View>
        <View style={between}>
          <View>
            <T size={12} weight="bold">
              {isEstimate ? 'ESTIMATE' : 'DUE DATE'}
            </T>
            <T size={17} weight="bold">
              {p.day} Dec 2026
            </T>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <T size={12} weight="bold">
              STATUS
            </T>
            <T size={17} weight="bold">
              {isEstimate ? 'Predicted' : index === 1 ? 'Due' : 'Not debited'}
            </T>
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: 7, marginTop: 15 }}>
        <Pair label={index === 1 ? 'Card' : 'Payment method'} value={p.method} dark />
        {index === 0 ? (
          <Tap
            label="View mandate"
            onPress={() => nav.navigate('Autopay', { mandates: true })}
            style={[between, styles.mandate]}
          >
            <T weight="regular" color="#C2C2C2">
              Mandate
            </T>
            <View style={[row, { gap: 6 }]}>
              <T weight="bold" color={white}>
                {p.info}
              </T>
              <ArrowUpRight color={white} size={18} />
            </View>
          </Tap>
        ) : (
          <Pair label="Type" value={p.info} dark />
        )}
        <Pair label="Source" value={p.source} dark />
        {index === 0 && <Pair label="Received" value="15 Dec, 8:30 am" dark />}
        <T size={13} color="#C2C2C2" style={{ marginTop: 15 }}>
          Demo reminder · {p.day - 1} Dec at 6:00 pm
        </T>
      </View>
    </Page>
  );
}
export function Reminder({ route, navigation: nav }: ScreenProps<'Reminder'>) {
  const p = payments[route.params.index];
  const home = () => nav.reset({ index: 0, routes: [{ name: 'Home' }] });
  return (
    <Page bg={lime} footer={<Button label="Back to home" onPress={home} />}>
      <View style={between}>
        <Logo />
        <Circle icon={X} label="Close" dark onPress={() => nav.goBack()} />
      </View>
      <View style={{ flexGrow: 1, justifyContent: 'space-evenly', paddingVertical: 9, gap: 12 }}>
        <Image source={clock} resizeMode="contain" style={{ width: '100%', height: 266 }} />
        <View style={styles.confirmation}>
          <View style={{ backgroundColor: ink, padding: 13, borderRadius: 32 }}>
            <Check color={lime} size={30} />
          </View>
          <T size={31} weight="heavy">
            Reminder set
          </T>
          <T size={18} weight="bold">
            {p.merchant} · {money(p.amount)}
          </T>
          <T color={muted}>{p.day - 1 === today ? 'Today' : p.day - 1 + ' Dec'} at 6:00 pm</T>
          <T size={14} style={{ textAlign: 'center', marginTop: 8 }}>
            Demo only · No device alert will be sent.
          </T>
        </View>
      </View>
    </Page>
  );
}
const styles = StyleSheet.create({
  recurring: { marginTop: 18, paddingLeft: 20, paddingRight: 7, borderRadius: 30 },
  note: { padding: 17, marginTop: 21, gap: 12, backgroundColor: '#EDE9FF', borderRadius: 22 },
  calendar: { backgroundColor: lilac, borderRadius: 32, padding: 19 },
  day: {
    width: '13%',
    maxWidth: 44,
    height: 67,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 24,
  },
  dayDot: {
    position: 'absolute',
    bottom: 5,
    width: 5,
    height: 5,
    backgroundColor: ink,
    borderRadius: 5,
  },
  bill: {
    ...border,
    ...row,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 23,
    gap: 12,
    backgroundColor: white,
  },
  ticket: { backgroundColor: lime, padding: 23, borderRadius: 31, marginTop: 8 },
  perforation: { ...between, marginHorizontal: -23, paddingHorizontal: 17, marginVertical: 27 },
  notch: { position: 'absolute', height: 24, width: 24, borderRadius: 12, backgroundColor: ink },
  mandate: { height: 58, borderColor: '#393939', borderBottomWidth: 1 },
  confirmation: {
    borderRadius: 34,
    padding: 26,
    alignItems: 'center',
    backgroundColor: white,
    gap: 14,
  },
});
