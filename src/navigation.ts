import { useNavigation } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { Account } from './ledger';

export type Tab = 'Home' | 'Activity' | 'Autopay' | 'Accounts' | 'More';
export type Routes = {
  Welcome: undefined;
  Home: undefined;
  Activity: { account?: Account } | undefined;
  Autopay: { mandates?: boolean } | undefined;
  Accounts: undefined;
  More: undefined;
  Upcoming: undefined;
  Payment: { index: number };
  Add: undefined;
  Review: { id?: string } | undefined;
  Reminder: { index: number };
};
export type ScreenProps<T extends keyof Routes> = NativeStackScreenProps<Routes, T>;
export function useNav() {
  return useNavigation<NativeStackNavigationProp<Routes>>();
}
