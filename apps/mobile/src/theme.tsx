import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform, useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'system' | 'dark' | 'light';
export type UiDensity = 'compact' | 'comfortable' | 'large';

export interface Palette {
  mode: 'dark' | 'light';
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceHighlight: string;
  surfaceAlt: string;
  border: string;
  borderSubtle: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryBright: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  good: string;
  goodBg: string;
  warn: string;
  warnBg: string;
  bad: string;
  badBg: string;
  headerBg: string;
  headerText: string;
  tabBg: string;
  tabBorder: string;
  inputBg: string;
  inputBorder: string;
  inputFocus: string;
  shadow: string;
}

const DARK_PALETTE: Palette = {
  mode: 'dark',
  bg: '#060B13',
  bgElevated: '#0B1320',
  surface: '#0F1928',
  surfaceHighlight: '#152336',
  surfaceAlt: '#162438',
  border: '#22344D',
  borderSubtle: '#19283C',
  text: '#F1F6FC',
  textSecondary: '#C4D4E6',
  textMuted: '#7F96B0',
  primary: '#10B981',
  primaryBright: '#34D399',
  primarySoft: 'rgba(16, 185, 129, 0.14)',
  primaryText: '#04140E',
  accent: '#38BDF8',
  accentSoft: 'rgba(56, 189, 248, 0.14)',
  good: '#34D399',
  goodBg: 'rgba(16, 185, 129, 0.14)',
  warn: '#FBBF24',
  warnBg: 'rgba(251, 191, 36, 0.14)',
  bad: '#FB7185',
  badBg: 'rgba(251, 113, 133, 0.15)',
  headerBg: '#09111E',
  headerText: '#F1F6FC',
  tabBg: '#0C1524',
  tabBorder: '#1E2F46',
  inputBg: '#0A121E',
  inputBorder: '#243750',
  inputFocus: '#38BDF8',
  shadow: '#000000',
};

const LIGHT_PALETTE: Palette = {
  mode: 'light',
  bg: '#F3F6F9',
  bgElevated: '#EAEFF4',
  surface: '#FFFFFF',
  surfaceHighlight: '#F8FAFC',
  surfaceAlt: '#EEF3F7',
  border: '#D6E0EA',
  borderSubtle: '#E6EDF3',
  text: '#0C1929',
  textSecondary: '#334960',
  textMuted: '#64798F',
  primary: '#0D9488',
  primaryBright: '#059669',
  primarySoft: 'rgba(13, 148, 136, 0.11)',
  primaryText: '#FFFFFF',
  accent: '#0284C7',
  accentSoft: 'rgba(2, 132, 199, 0.11)',
  good: '#059669',
  goodBg: '#E6F7F1',
  warn: '#B45309',
  warnBg: '#FEF3C7',
  bad: '#DC2626',
  badBg: '#FEE2E2',
  headerBg: '#FFFFFF',
  headerText: '#0C1929',
  tabBg: '#FFFFFF',
  tabBorder: '#DCE5EE',
  inputBg: '#F8FAFC',
  inputBorder: '#CBD5E1',
  inputFocus: '#0284C7',
  shadow: '#0F172A',
};

export interface Metrics {
  pagePad: number;
  cardPad: number;
  gap: number;
  titleSize: number;
  sectionSize: number;
  bodySize: number;
  smallSize: number;
  lineHeight: number;
  radius: number;
}

const DENSITY_METRICS: Record<UiDensity, Metrics> = {
  compact: {
    pagePad: 14,
    cardPad: 14,
    gap: 11,
    titleSize: 22,
    sectionSize: 14.5,
    bodySize: 13.5,
    smallSize: 11.5,
    lineHeight: 19,
    radius: 14,
  },
  comfortable: {
    pagePad: 18,
    cardPad: 18,
    gap: 14,
    titleSize: 26,
    sectionSize: 16,
    bodySize: 14.5,
    smallSize: 12,
    lineHeight: 21,
    radius: 16,
  },
  large: {
    pagePad: 20,
    cardPad: 20,
    gap: 17,
    titleSize: 30,
    sectionSize: 18,
    bodySize: 16.5,
    smallSize: 13.5,
    lineHeight: 24,
    radius: 18,
  },
};

const PREFS_KEY = 'gridforge.mobile.ui_prefs.v1';

interface ThemeContextValue {
  mode: ThemeMode;
  density: UiDensity;
  colors: Palette;
  metrics: Metrics;
  setMode: (next: ThemeMode) => void;
  setDensity: (next: UiDensity) => void;
  toggleDarkLight: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [density, setDensityState] = useState<UiDensity>('comfortable');

  useEffect(() => {
    if (Platform.OS === 'web') return;
    void SecureStore.getItemAsync(PREFS_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          mode?: ThemeMode;
          density?: UiDensity;
        };
        if (
          parsed.mode === 'system' ||
          parsed.mode === 'dark' ||
          parsed.mode === 'light'
        )
          setModeState(parsed.mode);
        if (
          parsed.density === 'compact' ||
          parsed.density === 'comfortable' ||
          parsed.density === 'large'
        )
          setDensityState(parsed.density);
      })
      .catch(() => undefined);
  }, []);

  function persist(nextMode: ThemeMode, nextDensity: UiDensity) {
    if (Platform.OS === 'web') return;
    void SecureStore.setItemAsync(
      PREFS_KEY,
      JSON.stringify({ mode: nextMode, density: nextDensity }),
    ).catch(() => undefined);
  }

  function setMode(next: ThemeMode) {
    setModeState(next);
    persist(next, density);
  }

  function setDensity(next: UiDensity) {
    setDensityState(next);
    persist(mode, next);
  }

  const resolved: 'dark' | 'light' =
    mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;

  function toggleDarkLight() {
    const next: ThemeMode = resolved === 'dark' ? 'light' : 'dark';
    setMode(next);
  }

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      density,
      colors: resolved === 'dark' ? DARK_PALETTE : LIGHT_PALETTE,
      metrics: DENSITY_METRICS[density],
      setMode,
      setDensity,
      toggleDarkLight,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, density, resolved],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('ThemeProvider required');
  return ctx;
}
