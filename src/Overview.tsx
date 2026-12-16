import { View, Image, StyleSheet, useWindowDimensions } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Bell, Layers, Plus, Repeat2 } from './icons';
import Svg, { Path } from 'react-native-svg';
import {
  Amount,
  Button,
  Circle,
  Logo,
  Page,
  Section,
  T,
  Tap,
  Item,
  colors,
  between,
  row,
  grow,
} from './ui';
import { money, totals, recurring, payments, due } from './ledger';
import { useDemo } from './demo';
import { useNav } from './navigation';

const { ink, lime, lilac, peach, muted } = colors;
export const wallet = require('../assets/wallet.png');
export const clock = require('../assets/clock.png');
function Spark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={ink}
        d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0"
      />
    </Svg>
  );
}
export function Welcome() {
  const nav = useNav();
  const { width, height } = useWindowDimensions();
  const scale = Math.min(1, (width - 36) / 366, Math.max(0.75, (height - 190) / 640));
  return (
    <Page bg={lime} footer={<Button label="Get started" onPress={() => nav.replace('Home')} />}>
      <View style={[between, styles.brand]}>
        <Logo />
        <T size={12} weight="heavy" style={{ letterSpacing: 0.6 }}>
          DEMO · DEC 2026
        </T>
      </View>
      <View style={{ flex: 1, justifyContent: 'space-evenly', paddingVertical: 8 }}>
        <View style={{ paddingHorizontal: 5 }}>
          <View style={[between, { paddingRight: 16 }]}>
            <T size={67 * scale} style={{ lineHeight: 80 * scale }} weight="display">
              STAY
            </T>
            <View>
              <Spark size={51 * scale} />
              <View style={{ position: 'absolute', bottom: -6, left: -17 }}>
                <Spark size={21 * scale} />
              </View>
            </View>
          </View>
          <T size={72 * scale} weight="display" style={{ lineHeight: 83 * scale }}>
            AHEAD
          </T>
          <T size={31 * scale} weight="heavy" style={{ paddingLeft: 4 }}>
            OF AUTOPAY.
          </T>
        </View>
        <View style={[styles.welcomeArt, { height: 275 * scale, marginTop: 42 * scale }]}>
          <Image
            source={clock}
            resizeMode="contain"
            style={{ width: 325 * scale, height: 325 * scale, bottom: 4, position: 'absolute' }}
          />
        </View>
        <View style={{ paddingHorizontal: 5, marginTop: 15, gap: 6 }}>
          <T size={22} weight="heavy">
            See what’s due before it hits.
          </T>
          <T size={16} weight="regular">
            Track subscriptions, bills and everyday spending in one place.
          </T>
        </View>
      </View>
    </Page>
  );
}
export function Home() {
  const nav = useNav();
  const { state } = useDemo();
  const { spent, income } = totals(state.entries);
  const count = state.pending.length;
  return (
    <Page tab="Home">
      <View style={[between, { marginBottom: 17, paddingHorizontal: 3 }]}>
        <Logo />
        <View style={[row, { gap: 11 }]}>
          <Circle label="Add transaction" icon={Plus} onPress={() => nav.navigate('Add')} />
          <Circle
            label="Upcoming payments"
            icon={Bell}
            dot={state.reminders.length < payments.length}
            onPress={() => nav.navigate('Upcoming')}
          />
        </View>
      </View>
      <Tap label="Monthly spending" onPress={() => nav.navigate('Activity')} style={styles.hero}>
        <View style={[row, { minHeight: 144 }]}>
          <View style={{ width: '57%', gap: 6 }}>
            <T weight="bold">December 2026</T>
            <Amount value={money(spent)} />
            <T size={14}>Spent this month</T>
          </View>
          <Image source={wallet} resizeMode="contain" style={{ width: '43%', height: 138 }} />
        </View>
        <View style={[row, styles.summary]}>
          <View style={[grow, { gap: 4 }]}>
            <View style={[row, { gap: 4 }]}>
              <ArrowDownLeft size={16} color={ink} />
              <T size={13}>Income</T>
            </View>
            <Amount size={19} value={money(income)} />
          </View>
          <View style={[grow, styles.right]}>
            <View style={[row, { gap: 4 }]}>
              <ArrowUpRight color={ink} size={16} />
              <T style={{ flexShrink: 1 }} size={13}>
                Income less spend
              </T>
            </View>
            <Amount size={19} value={money(income - spent)} />
          </View>
        </View>
      </Tap>
      <View style={[row, { gap: 12, marginTop: 13 }]}>
        <Tap
          label="Monthly autopay"
          style={[styles.shortcut, { backgroundColor: lilac }]}
          onPress={() => nav.navigate('Autopay')}
        >
          <View style={between}>
            <Repeat2 size={20} color={ink} />
            <ArrowUpRight size={19} color={ink} />
          </View>
          <T size={25} weight="heavy">
            {money(recurring)}
          </T>
          <T size={14}>Monthly autopay</T>
        </Tap>
        <Tap
          label="Review queue"
          style={[styles.shortcut, { backgroundColor: peach }]}
          onPress={() => nav.navigate('Review')}
        >
          <View style={between}>
            <Layers color={ink} size={20} />
            <ArrowUpRight size={19} color={ink} />
          </View>
          <T size={25} weight="heavy">
            {count} {count === 1 ? 'item' : 'items'}
          </T>
          <T size={14}>
            {count === 0 ? 'All reviewed' : count === 1 ? 'Needs review' : 'Need review'}
          </T>
        </Tap>
      </View>
      <Section title="Next 7 days" action="See all" onPress={() => nav.navigate('Upcoming')} />
      <T size={14} color={muted} style={{ marginLeft: 4, marginBottom: 6 }}>
        {money(due)} across {payments.length} payments
      </T>
      {payments.map((p, index) => (
        <Item
          key={p.merchant}
          name={p.merchant}
          sub={(p.day === 16 ? 'Tomorrow' : p.day + ' Dec') + ' · ' + p.status}
          amount={money(p.amount)}
          last={index === payments.length - 1}
          onPress={() => nav.navigate('Payment', { index })}
        />
      ))}
    </Page>
  );
}
const styles = StyleSheet.create({
  brand: {
    paddingHorizontal: 4,
    paddingBottom: 16,
    paddingTop: 4,
    borderBottomWidth: 1,
    borderBottomColor: ink,
  },
  welcomeArt: { alignItems: 'center', borderRadius: 43, backgroundColor: lilac },
  hero: {
    backgroundColor: lime,
    borderRadius: 34,
    paddingHorizontal: 19,
    paddingBottom: 18,
    paddingTop: 4,
  },
  summary: { borderTopWidth: 1, borderTopColor: '#B4CB44', paddingTop: 14 },
  right: { gap: 4, borderLeftWidth: 1, borderColor: '#B4CB44', paddingLeft: 13 },
  shortcut: {
    flex: 1,
    borderRadius: 26,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 4,
    alignSelf: 'stretch',
  },
});
