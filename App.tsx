import { useReducer } from 'react';
import { ActivityIndicator, Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { DynaPuff_700Bold } from '@expo-google-fonts/dynapuff/700Bold';
import type { Routes } from './src/navigation';
import { DemoContext } from './src/demo';
import { initial, reducer } from './src/ledger';
import { Home, Welcome } from './src/Overview';
import { Autopay, Upcoming, Payment, Reminder } from './src/Autopay';
import { Activity, Add, Review } from './src/Transactions';
import { Accounts, More } from './src/Accounts';

const Stack = createNativeStackNavigator<Routes>();
export default function App() {
  const [ready, error] = useFonts({
    InterRegular: Inter_400Regular,
    InterMedium: Inter_500Medium,
    InterSemiBold: Inter_600SemiBold,
    InterBold: Inter_700Bold,
    DynaPuff: DynaPuff_700Bold,
  });
  const [state, dispatch] = useReducer(reducer, initial);
  const { width, height } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 620;
  if (!ready && !error) return <ActivityIndicator style={{ flex: 1 }} color="#171717" />;
  return (
    <SafeAreaProvider>
      <DemoContext.Provider value={{ state, dispatch }}>
        <View style={styles.canvas}>
          <View
            style={[
              styles.app,
              desktop && styles.desktop,
              desktop && { maxHeight: Math.min(874, height - 32) },
            ]}
          >
            <NavigationContainer>
              <Stack.Navigator
                screenOptions={{
                  headerShown: false,
                  animation: 'fade_from_bottom',
                  contentStyle: { backgroundColor: '#FAFAF7' },
                }}
              >
                <Stack.Screen name="Welcome" component={Welcome} />
                <Stack.Screen name="Home" component={Home} />
                <Stack.Screen name="Activity" component={Activity} />
                <Stack.Screen name="Autopay" component={Autopay} />
                <Stack.Screen name="Accounts" component={Accounts} />
                <Stack.Screen name="More" component={More} />
                <Stack.Screen name="Upcoming" component={Upcoming} />
                <Stack.Screen name="Payment" component={Payment} />
                <Stack.Screen name="Reminder" component={Reminder} />
                <Stack.Screen name="Review" component={Review} />
                <Stack.Screen name="Add" component={Add} />
              </Stack.Navigator>
            </NavigationContainer>
          </View>
        </View>
      </DemoContext.Provider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  canvas: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E6E5E0' },
  app: { width: '100%', flex: 1 },
  desktop: {
    maxWidth: 418,
    borderRadius: 40,
    overflow: 'hidden',
    boxShadow: '0 12px 36px #312E241C',
  },
});
