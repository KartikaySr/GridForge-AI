import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { MobileSession, Portfolio } from '@gridforge/api-client';
import {
  ApiError,
  client,
  currentOrigin,
  setOriginOverride,
  storageOwner,
} from './api';
import { cachePortfolio, readPortfolio } from './reports/storage';

const SessionContext = createContext<ReturnType<typeof useSessionState> | null>(
  null,
);
const key = 'gridforge.mobile.session.v1';
const originKey = 'gridforge.mobile.origin.v1';
const AUTO_USERNAME = 'ProjectMemo';
const AUTO_PASSWORD = process.env.EXPO_PUBLIC_DEMO_PASSWORD || '12345678';

function createGuestSession(): MobileSession {
  return {
    token: '',
    identity: {
      id: '6814380c-2c57-4266-b6fb-4c1e0db5dfbe',
      username: AUTO_USERNAME,
      permission: 'portfolio.read',
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
  };
}

function useSessionState() {
  const [session, setSession] = useState<MobileSession>(createGuestSession);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [edge, setEdge] = useState('');
  const epoch = useRef(0);
  const pending = useRef(0);

  async function autoAuthenticate(): Promise<MobileSession> {
    const next = await client().login(AUTO_USERNAME, AUTO_PASSWORD);
    if (Platform.OS !== 'web') {
      await SecureStore.setItemAsync(
        key,
        JSON.stringify({
          owner: storageOwner(next.identity.id),
          session: next,
        }),
        { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
      ).catch(() => undefined);
    }
    epoch.current++;
    setSession(next);
    return next;
  }

  async function run(action: () => Promise<void>) {
    pending.current++;
    setBusy(true);
    setNotice('');
    try {
      await action();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        try {
          const renewed = await autoAuthenticate();
          await refresh(renewed);
          return;
        } catch {
          setNotice(
            'Portal server unreachable for auto-sync. Check Portal Server URL in Account.',
          );
        }
      } else {
        setNotice(
          error instanceof ApiError
            ? `Request rejected (${error.status}). Check your facility access.`
            : 'Portal server not reachable yet. Set your Vercel URL in Account or connect USB.',
        );
      }
    } finally {
      pending.current--;
      setBusy(pending.current > 0);
    }
  }

  async function refresh(current = session) {
    let active = current;
    if (!active.token) {
      active = await autoAuthenticate();
    }
    const version = epoch.current;
    const data = await client(active.token).portfolio();
    if (version !== epoch.current) return;
    await cachePortfolio(storageOwner(active.identity.id), data);
    if (version !== epoch.current) return;
    setPortfolio(data);
    setEdge((old) =>
      data.facilities.some((f) => f.edge_id === old)
        ? old
        : (data.facilities[0]?.edge_id ?? ''),
    );
  }

  async function updateOrigin(rawOrigin: string) {
    const saved = setOriginOverride(rawOrigin);
    if (Platform.OS !== 'web') {
      await SecureStore.setItemAsync(originKey, saved).catch(() => undefined);
    }
    const renewed = await autoAuthenticate();
    await refresh(renewed);
  }

  useEffect(() => {
    void (async () => {
      try {
        if (Platform.OS !== 'web') {
          const savedOrigin = await SecureStore.getItemAsync(originKey).catch(
            () => null,
          );
          if (savedOrigin) {
            try {
              setOriginOverride(savedOrigin);
            } catch {
              // Ignore malformed legacy override
            }
          }
          const stored = await SecureStore.getItemAsync(key).catch(() => null);
          if (stored) {
            try {
              const saved = JSON.parse(stored) as {
                owner: string;
                session: MobileSession;
              };
              const cached = await readPortfolio(saved.owner);
              if (cached) {
                setPortfolio(cached);
                setEdge(cached.facilities[0]?.edge_id ?? '');
              }
              if (
                saved.owner === storageOwner(saved.session.identity.id) &&
                Date.parse(saved.session.identity.expires_at) > Date.now()
              ) {
                setSession(saved.session);
                await refresh(saved.session);
                return;
              }
            } catch {
              // Fall through to silent auto-login
            }
          }
        }
        const live = await autoAuthenticate();
        await refresh(live);
      } catch {
        // Stay in login-less mode even if server isn't reachable yet
        try {
          const cached = await readPortfolio(
            storageOwner(createGuestSession().identity.id),
          );
          if (cached) {
            setPortfolio(cached);
            setEdge(cached.facilities[0]?.edge_id ?? '');
          }
        } catch {
          // Ignore cache miss
        }
      } finally {
        setReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const syncTimer = setInterval(() => {
      if (AppState.currentState === 'active' && pending.current === 0) {
        void refresh(session).catch(() => undefined);
      }
    }, 5000);
    return () => clearInterval(syncTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  async function login(username: string, password: string) {
    const next = await client().login(username, password);
    if (Platform.OS !== 'web') {
      await SecureStore.setItemAsync(
        key,
        JSON.stringify({
          owner: storageOwner(next.identity.id),
          session: next,
        }),
        { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
      ).catch(() => undefined);
    }
    epoch.current++;
    setSession(next);
    await refresh(next);
  }

  async function logout() {
    // Reconnect fresh login-less session instead of locking behind a login screen
    const renewed = await autoAuthenticate();
    await refresh(renewed);
    setNotice(`Session refreshed for ${currentOrigin()}.`);
  }

  return {
    session,
    ready,
    busy,
    notice,
    portfolio,
    edge,
    setEdge,
    run,
    refresh,
    login,
    logout,
    updateOrigin,
  };
}
export function SessionProvider({ children }: { children: ReactNode }) {
  return (
    <SessionContext.Provider value={useSessionState()}>
      {children}
    </SessionContext.Provider>
  );
}
export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('Session provider required');
  return value;
}
