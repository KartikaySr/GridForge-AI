import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '../session';
import { ThemeProvider, useTheme } from '../theme';
import { NavIcon } from '../components/Icons';
import SignIn from '../components/SignIn';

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
            headerStyle: {
              backgroundColor: colors.headerBg,
              shadowColor: 'transparent',
              elevation: 0,
            },
            headerTintColor: colors.headerText,
            headerTitleStyle: {
              fontWeight: '800',
              fontSize: 17,
              letterSpacing: -0.2,
            },
            tabBarStyle: {
              backgroundColor: colors.tabBg,
              borderTopColor: colors.tabBorder,
              borderTopWidth: 1,
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.2,
            },
            tabBarActiveTintColor:
              colors.mode === 'dark' ? colors.primaryBright : colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Sites',
              tabBarIcon: ({ color, focused }) => (
                <NavIcon kind="sites" color={color} active={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="assets"
            options={{
              title: 'Assets',
              tabBarIcon: ({ color, focused }) => (
                <NavIcon kind="assets" color={color} active={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="alerts"
            options={{
              title: 'Risk',
              tabBarIcon: ({ color, focused }) => (
                <NavIcon kind="risk" color={color} active={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="reports"
            options={{
              title: 'Reports',
              tabBarIcon: ({ color, focused }) => (
                <NavIcon kind="reports" color={color} active={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="account"
            options={{
              title: 'Account',
              tabBarIcon: ({ color, focused }) => (
                <NavIcon kind="account" color={color} active={focused} />
              ),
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
