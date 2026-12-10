import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, type ColorValue } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '../session';
import { ThemeProvider, useTheme } from '../theme';
import SignIn from '../components/SignIn';

function TabGlyph({ symbol, color }: { symbol: string; color: ColorValue }) {
  return (
    <Text style={{ color, fontSize: 16, fontWeight: '700' }}>{symbol}</Text>
  );
}

function Navigation() {
  const { session } = useSession();
  const { colors } = useTheme();
  return (
    <>
      <StatusBar style={colors.mode === 'dark' ? 'light' : 'dark'} />
      {!session ? (
        <SignIn />
      ) : (
        <Tabs
          screenOptions={{
            headerStyle: { backgroundColor: colors.headerBg },
            headerTintColor: colors.headerText,
            headerTitleStyle: { fontWeight: '700' },
            tabBarStyle: {
              backgroundColor: colors.tabBg,
              borderTopColor: colors.border,
              borderTopWidth: 1,
            },
            tabBarActiveTintColor:
              colors.mode === 'dark' ? colors.good : colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Facilities',
              tabBarIcon: ({ color }) => <TabGlyph symbol="◫" color={color} />,
            }}
          />
          <Tabs.Screen
            name="assets"
            options={{
              title: 'Assets',
              tabBarIcon: ({ color }) => <TabGlyph symbol="⚙" color={color} />,
            }}
          />
          <Tabs.Screen
            name="alerts"
            options={{
              title: 'Risk',
              tabBarIcon: ({ color }) => <TabGlyph symbol="⚡" color={color} />,
            }}
          />
          <Tabs.Screen
            name="reports"
            options={{
              title: 'Reports',
              tabBarIcon: ({ color }) => <TabGlyph symbol="✎" color={color} />,
            }}
          />
          <Tabs.Screen
            name="account"
            options={{
              title: 'Account',
              tabBarIcon: ({ color }) => <TabGlyph symbol="◉" color={color} />,
            }}
          />
        </Tabs>
      )}
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SessionProvider>
          <Navigation />
        </SessionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
