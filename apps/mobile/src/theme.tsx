import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'system' | 'dark' | 'light';
export type UiDensity = 'compact' | 'comfortable' | 'large';

export interface Palette {
  mode: 'dark' | 'light';
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  good: string;
  goodBg: string;
  warn: string;
  warnBg: string;
  bad: string;
  badBg: string;
  headerBg: string;
  headerText: string;
  tabBg: string;
  inputBg: string;
  inputBorder: string;
}

const DARK_PALETTE: Palette = {
  mode: 'dark',
  bg: '#081019',
  surface: '#111c29',
  surfaceAlt: '#172638',
  border: '#263a4f',
  text: '#eaf2fa',
  textMuted: '#99aec4',
  primary: '#249b76',
  primaryText: '#ffffff',
  accent: '#74b9ff',
  good: '#72d8b0',
  goodBg: '#103128',
  warn: '#ebc77c',
  warnBg: '#332710',
  bad: '#ff9292',
  badBg: '#36161b',
  headerBg: '#0d1723',
  headerText: '#eef6ff',
  tabBg: '#0d1723',
  inputBg: '#0d1722',
  inputBorder: '#314962',
};

const LIGHT_PALETTE: Palette = {
  mode: 'light',
  bg: '#eef4f1',
  surface: '#ffffff',
  surfaceAlt: '#e4eee9',
  border: '#c7d8cf',
  text: '#102920',
  textMuted: '#4e685d',
  primary: '#145f48',
  primaryText: '#ffffff',
  accent: '#155ca1',
  good: '#11684a',
  goodBg: '#dcf4ea',
  warn: '#85560e',
  warnBg: '#f9ecd2',
  bad: '#b42e35',
  badBg: '#fbe1e3',
  headerBg: '#123d2e',
  headerText: '#ffffff',
  tabBg: '#ffffff',
  inputBg: '#ffffff',
  inputBorder: '#7c9c8d',
};

export interface Metrics {
  pagePad: number;
  cardPad: number;
  gap: number;
  titleSize: number;
  bodySize: number;
  smallSize: number;
  lineHeight: number;
  radius: number;
}

const DENSITY_METRICS: Record<UiDensity, Metrics> = {
  compact: {
    pagePad: 14,
    cardPad: 13,
    gap: 10,
    titleSize: 22,
    bodySize: 13.5,
    smallSize: 11.5,
    lineHeight: 19,
    radius: 10,
  },
  comfortable: {
    pagePad: 18,
    cardPad: 16,
    gap: 14,
    titleSize: 26,
    bodySize: 15,
    smallSize: 12.5,
    lineHeight: 22,
    radius: 14,
  },
  large: {
    pagePad: 22,
    cardPad: 20,
    gap: 18,
    titleSize: 30,
    bodySize: 17,
    smallSize: 14,
    lineHeight: 25,
    radius: 16,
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
