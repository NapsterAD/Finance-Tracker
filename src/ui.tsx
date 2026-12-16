import { useState, type ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
  type ViewStyle,
  type TextProps,
  type StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  ChevronRight,
  Cloud,
  Ellipsis,
  House,
  Landmark,
  Music,
  Package,
  Play,
  Repeat2,
  ShoppingBasket,
  Ticket,
  Utensils,
  Wallet,
  Wifi,
  X,
  Zap,
  type LucideIcon,
} from './icons';
import Svg, { Path, Rect } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useNav, type Tab } from './navigation';

export const colors = {
  ink: '#171717',
  paper: '#FAFAF7',
  white: '#FFFFFF',
  lime: '#DDFB43',
  lilac: '#C5B6FF',
  orange: '#FFAA73',
  peach: '#FFBE94',
  muted: '#656566',
  line: '#E4E4DF',
  green: '#08764B',
};
const { ink, white, lime, paper, muted, line } = colors;
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center' };
export const between: ViewStyle = { ...row, justifyContent: 'space-between' };
export const grow: ViewStyle = { flex: 1, minWidth: 0 };
export const border: ViewStyle = { borderWidth: 1, borderColor: line };
export const fonts = {
  regular: 'InterRegular',
  medium: 'InterMedium',
  bold: 'InterSemiBold',
  heavy: 'InterBold',
  display: 'DynaPuff',
};
export function T({
  size = 15,
  weight = 'medium',
  color = ink,
  style,
  ...props
}: TextProps & { size?: number; weight?: keyof typeof fonts; color?: string }) {
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: size,
          color,
          lineHeight: Math.round(size * 1.29),
          letterSpacing: -size * (size >= 30 ? 0.054 : size >= 17 ? 0.034 : 0.015),
        },
        style,
      ]}
    />
  );
}
// React Native Web ignores adjustsFontSizeToFit. Reserve space for fractional
// amounts and Indian grouping separators on narrow screens.
export function Amount({ value, size = 36 }: { value: string; size?: number }) {
  const [width, setWidth] = useState(0);
  const units = Array.from(value).reduce((total, c) => total + ('.,'.includes(c) ? 0.3 : 0.65), 0);
  const fit = width ? Math.min(size, Math.floor(width / units)) : size;
  return (
    <T
      weight={size > 20 ? 'heavy' : 'bold'}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      numberOfLines={1}
      adjustsFontSizeToFit
      size={fit}
    >
      {value}
    </T>
  );
}
type ButtonProps = {
  onPress: () => void;
  label: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
};
export function Tap({ onPress, label, children, style, selected }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && { opacity: 0.67 }]}
    >
      {children}
    </Pressable>
  );
}
export function Circle({
  icon: Icon,
  label,
  onPress,
  dark = false,
  dot = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  dark?: boolean;
  dot?: boolean;
}) {
  return (
    <Tap
      label={label}
      onPress={onPress}
      style={[styles.circle, dark ? { backgroundColor: '#303030' } : border]}
    >
      <Icon size={21} color={dark ? white : ink} strokeWidth={1.85} />
      {dot && <View style={styles.dot} />}
    </Tap>
  );
}
export function Logo() {
  return (
    <View style={[row, { gap: 7 }]}>
      <Svg width={34} height={34} viewBox="0 0 24 24" style={{ transform: [{ rotate: '26deg' }] }}>
        {[3, 11].map((x) => (
          <Rect
            key={x}
            x={x}
            y={3}
            width={10}
            height={18}
            rx={5}
            stroke={ink}
            strokeWidth={3.25}
            fill="none"
          />
        ))}
      </Svg>
      <T size={29} weight="heavy">
        Loop
      </T>
    </View>
  );
}
export function Header({
  title,
  back = false,
  right,
  dark = false,
}: {
  title: string;
  back?: boolean;
  right?: ReactNode;
  dark?: boolean;
}) {
  const nav = useNav();
  return (
    <View style={[row, { gap: 12, minHeight: 48, marginBottom: 17 }]}>
      {back && <Circle label="Back" icon={ArrowLeft} onPress={() => nav.goBack()} dark={dark} />}
      <T style={grow} size={back ? 23 : 32} color={dark ? white : ink} weight="heavy">
        {title}
      </T>
      {right}
    </View>
  );
}
export function Section({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={[between, { minHeight: 44, marginTop: 12, paddingHorizontal: 4 }]}>
      <T size={21} weight="heavy">
        {title}
      </T>
      {action && onPress && (
        <Tap label={action} onPress={onPress} style={[row, { gap: 4, minHeight: 44 }]}>
          <T size={13} weight="bold">
            {action}
          </T>
          <ArrowUpRight size={17} color={ink} />
        </Tap>
      )}
    </View>
  );
}
export function Tag({ text, bg }: { text: string; bg: string }) {
  return (
    <View
      style={{
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 5,
        backgroundColor: bg,
        alignSelf: 'flex-start',
      }}
    >
      <T size={12} weight="bold">
        {text}
      </T>
    </View>
  );
}
export function Button({
  label,
  onPress,
  icon: Icon = ArrowRight,
  bg = ink,
}: {
  label: string;
  onPress: () => void;
  icon?: LucideIcon | null;
  bg?: string;
}) {
  const c = bg === ink ? white : ink;
  return (
    <Tap
      onPress={onPress}
      label={label}
      style={[styles.button, { backgroundColor: bg }, bg === white && border]}
    >
      <T size={17} weight="bold" color={c}>
        {label}
      </T>
      {Icon && <Icon style={{ position: 'absolute', right: 23 }} color={c} size={22} />}
    </Tap>
  );
}
export function Segments({
  items,
  selected,
  onChange,
}: {
  items: readonly string[];
  selected: string;
  onChange: (label: string) => void;
}) {
  return (
    <View style={styles.segments}>
      {items.map((label) => {
        const on = selected === label;
        return (
          <Tap
            key={label}
            label={label}
            selected={on}
            onPress={() => onChange(label)}
            style={[grow, styles.segment, on && { backgroundColor: ink }]}
          >
            <T color={on ? white : ink} weight="bold" size={14}>
              {label}
            </T>
          </Tap>
        );
      })}
    </View>
  );
}
const tabs: [Tab, LucideIcon][] = [
  ['Home', House],
  ['Activity', ArrowLeftRight],
  ['Autopay', Repeat2],
  ['Accounts', Wallet],
  ['More', Ellipsis],
];
function NavBar({ active }: { active: Tab }) {
  const nav = useNav();
  return (
    <View style={styles.tabs}>
      {tabs.map(([label, Icon]) => {
        const on = active === label;
        return (
          <Tap
            label={label}
            key={label}
            selected={on}
            onPress={() => {
              if (label === 'Home') nav.popToTop();
              else if (!on) nav.navigate({ name: label, params: undefined, pop: true });
            }}
            style={[styles.tab, on && { backgroundColor: lime, flex: 2.25 }]}
          >
            <Icon size={21} color={on ? ink : white} strokeWidth={1.9} />
            {on && (
              <T weight="bold" size={13}>
                {label}
              </T>
            )}
          </Tap>
        );
      })}
    </View>
  );
}
export function Page({
  children,
  tab,
  bg = paper,
  footer,
}: {
  children: ReactNode;
  tab?: Tab;
  bg?: string;
  footer?: ReactNode;
}) {
  const focused = useIsFocused();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      {focused && <StatusBar style={bg === ink ? 'light' : 'dark'} />}
      <KeyboardAvoidingView style={grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.page}
        >
          {children}
        </ScrollView>
        {tab && <NavBar active={tab} />}
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const marks: Record<string, [string, LucideIcon, string?]> = {
  'Airtel Fiber': ['#EF2335', Wifi],
  Swiggy: ['#FF7728', Utensils],
  'Auto ride': ['#FFE790', CarFront, ink],
  BigBasket: ['#DAF3B3', ShoppingBasket, ink],
  Amazon: ['#292F38', Package],
  'Card repayment': ['#E6DFFF', ArrowLeftRight, ink],
  BookMyShow: ['#F34862', Ticket],
  'State Bank of India': ['#0789CD', Landmark],
  'Google One': ['#EEF2FF', Cloud, '#345BDD'],
  Electricity: ['#FFF0AC', Zap, ink],
  'Music lessons': ['#EFDAFF', Music, ink],
  'YouTube Premium': ['#F11F29', Play],
  'Prime Video': ['#087BE2', Play],
  Rent: ['#FFDEBB', House, ink],
};
export function Brand({ name, size = 44 }: { name: string; size?: number }) {
  const [bg, Icon, fg] = marks[name] || [colors.lilac, Wallet, ink];
  let backgroundColor = bg;
  let mark = <Icon color={fg || white} size={size * 0.52} strokeWidth={2} />;
  if (name === 'Netflix') {
    backgroundColor = '#101010';
    mark = (
      <Svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24">
        <Path fill="#BC0B18" d="M6 2h4v20H6zM14 2h4v20h-4z" />
        <Path fill="#FF1327" d="M6 2h4l8 20h-4z" />
      </Svg>
    );
  } else if (name === 'Axis Bank') {
    backgroundColor = '#991544';
    mark = (
      <Svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        <Path fill="white" d="M0 21L12 1l8 14H9l3-5h1l-1-2-7 13zM8 21l3-4h10l3 4z" />
      </Svg>
    );
  } else if (name === 'Spotify') {
    backgroundColor = '#28DD77';
    mark = (
      <Svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        <Path
          stroke={ink}
          fill="none"
          strokeWidth={2.3}
          strokeLinecap="round"
          d="M3 7Q13 4 21 9M4 12Q12 9 19 13M5 16Q12 14 18 17"
        />
      </Svg>
    );
  } else if (name === 'HDFC Bank') {
    backgroundColor = '#064889';
    mark = (
      <View style={{ borderWidth: 4, borderColor: white, padding: 5, backgroundColor: '#E92032' }}>
        <View style={{ width: 6, height: 6, backgroundColor: white }} />
      </View>
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.36,
        backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {mark}
    </View>
  );
}
export function Item({
  name,
  sub,
  amount,
  onPress,
  last = false,
}: {
  name: string;
  sub: string;
  amount?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Tap
      label={[name, sub, amount].filter(Boolean).join(', ')}
      onPress={onPress}
      style={[row, { gap: 12, paddingHorizontal: 4 }]}
    >
      <Brand name={name} />
      <View
        style={[
          row,
          grow,
          {
            gap: 6,
            minHeight: 71,
            borderBottomWidth: last ? 0 : 1,
            borderBottomColor: line,
            paddingVertical: 11,
          },
        ]}
      >
        <View style={[grow, { gap: 2 }]}>
          <T weight="bold" size={16} numberOfLines={2}>
            {name}
          </T>
          <T size={13} color={muted} weight="regular">
            {sub}
          </T>
        </View>
        {amount ? (
          <T
            style={{ maxWidth: '54%' }}
            numberOfLines={1}
            adjustsFontSizeToFit
            size={16}
            weight="bold"
            color={amount.startsWith('+') ? colors.green : ink}
          >
            {amount}
          </T>
        ) : (
          <ChevronRight size={19} color={ink} />
        )}
      </View>
    </Tap>
  );
}
export function Pair({
  label,
  value,
  dark = false,
}: {
  label: string;
  value: string;
  dark?: boolean;
}) {
  return (
    <View
      style={[
        between,
        {
          minHeight: 58,
          gap: 14,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: dark ? '#393939' : line,
        },
      ]}
    >
      <T weight="regular" color={dark ? '#C2C2C2' : muted}>
        {label}
      </T>
      <T weight="bold" color={dark ? white : ink} style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </T>
    </View>
  );
}
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.sheet}>
          <View style={[between, { marginBottom: 10 }]}>
            <T size={22} weight="heavy" style={grow}>
              {title}
            </T>
            <Circle label="Close" icon={X} onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  page: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 14, flexGrow: 1 },
  footer: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 16, gap: 12 },
  circle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: white,
    borderRadius: 24,
  },
  dot: {
    position: 'absolute',
    top: 2,
    right: 3,
    height: 10,
    width: 10,
    borderRadius: 6,
    backgroundColor: '#FF7838',
  },
  button: {
    borderRadius: 32,
    minHeight: 59,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 43,
  },
  tabs: {
    backgroundColor: ink,
    marginHorizontal: 18,
    marginBottom: 12,
    marginTop: 5,
    padding: 8,
    borderRadius: 38,
    ...row,
  },
  tab: { flex: 1, ...row, justifyContent: 'center', minHeight: 50, gap: 5, borderRadius: 30 },
  segments: { ...row, borderRadius: 28, padding: 4, backgroundColor: '#EDEDE9' },
  segment: { minHeight: 41, alignItems: 'center', justifyContent: 'center', borderRadius: 25 },
  overlay: {
    flex: 1,
    backgroundColor: '#17171766',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    backgroundColor: paper,
    maxWidth: 492,
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },
});
