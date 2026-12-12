import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { currentOrigin } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import {
  Badge,
  Button,
  Card,
  KeyValueRow,
  Page,
  ProgressBar,
  SectionTitle,
  SegmentedControl,
} from '../components/ui';

function sessionSecondsLeft(expiresAt?: string): number {
  if (!expiresAt) return 0;
  return Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
}

function initialsOf(username?: string): string {
  if (!username) return 'GF';
  const parts = username.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

export default function Account() {
  const { session, edge, run, logout, updateOrigin, busy } = useSession();
  const { colors, metrics, mode, setMode, density, setDensity } = useTheme();
  const [, setTick] = useState(0);
  const [originDraft, setOriginDraft] = useState(() => currentOrigin());
  const [originMessage, setOriginMessage] = useState('');

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const leftSec = sessionSecondsLeft(session?.identity.expires_at);
  const mins = Math.floor(leftSec / 60);
  const secs = leftSec % 60;
  const ratio = Math.min(1, leftSec / 3600);

  return (
    <Page
      title="Account & Settings"
      subtitle="Signed-in credentials, session security, and adjustable display controls."
    >
      <Card elevated accent="good">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              backgroundColor: colors.primarySoft,
              borderWidth: 1.5,
              borderColor: colors.primaryBright,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: colors.primaryBright,
                fontSize: 20,
                fontWeight: '800',
              }}
            >
              {initialsOf(session?.identity.username)}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              selectable
              style={{
                color: colors.text,
                fontSize: metrics.sectionSize + 2,
                fontWeight: '800',
              }}
            >
              {session?.identity.username ?? 'Signed out'}
            </Text>
            <Badge label="BEARER SESSION · ACTIVE" tone="good" pulse />
          </View>
        </View>

        <View style={{ gap: 6, marginTop: 4 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text
              style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
            >
              Session time remaining
            </Text>
            <Text
              style={{
                color: leftSec < 300 ? colors.warn : colors.good,
                fontSize: metrics.smallSize,
                fontWeight: '700',
                fontVariant: ['tabular-nums'],
              }}
            >
              {mins}m {String(secs).padStart(2, '0')}s
            </Text>
          </View>
          <ProgressBar
            ratio={ratio}
            color={leftSec < 300 ? colors.warn : colors.good}
          />
        </View>
      </Card>

      <SectionTitle title="Credentials & Scope" />
      <Card>
        <KeyValueRow
          label="Username"
          value={session?.identity.username ?? '—'}
        />
        <KeyValueRow label="Account UUID" value={session?.identity.id ?? '—'} />
        <KeyValueRow
          label="Permission scope"
          value={`${session?.identity.permission ?? 'portfolio.read'} · mobile.reports`}
        />
        <KeyValueRow
          label="Portal origin"
          value={currentOrigin() || 'Not configured'}
        />
        <KeyValueRow label="Active edge" value={edge || 'None selected'} />
        <KeyValueRow
          label="Token storage"
          value="OS SecureStore (encrypted)"
          selectable={false}
          last
        />
      </Card>

      <SectionTitle title="Appearance & Adjustable UI" />
      <Card>
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: metrics.smallSize,
            fontWeight: '700',
          }}
        >
          Theme mode
        </Text>
        <SegmentedControl
          options={[
            { value: 'dark', label: 'Dark Obsidian' },
            { value: 'light', label: 'Light Ceramic' },
            { value: 'system', label: 'System' },
          ]}
          value={mode}
          onChange={setMode}
        />

        <Text
          style={{
            color: colors.textSecondary,
            fontSize: metrics.smallSize,
            fontWeight: '700',
            marginTop: 4,
          }}
        >
          Layout &amp; text scale
        </Text>
        <SegmentedControl
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'comfortable', label: 'Balanced' },
            { value: 'large', label: 'Large' },
          ]}
          value={density}
          onChange={setDensity}
        />
      </Card>

      <SectionTitle title="Portal Server Connection" />
      <Card accent="good">
        <Text
          style={{
            color: colors.textMuted,
            fontSize: metrics.smallSize,
            lineHeight: metrics.lineHeight - 2,
          }}
        >
          Login-less auto-sync is active. Paste your Vercel HTTPS URL (or use
          http://127.0.0.1:8082 over USB) to sync live Supabase data.
        </Text>
        <TextInput
          style={{
            backgroundColor: colors.inputBg,
            color: colors.text,
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: metrics.radius - 4,
            borderColor: colors.inputBorder,
            borderWidth: 1,
            fontSize: metrics.bodySize,
          }}
          value={originDraft}
          onChangeText={setOriginDraft}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://your-app.vercel.app"
          placeholderTextColor={colors.textMuted}
        />
        {originMessage ? (
          <Text style={{ color: colors.good, fontSize: metrics.smallSize }}>
            {originMessage}
          </Text>
        ) : null}
        <Button
          title={busy ? 'Connecting…' : 'Save server & sync now'}
          disabled={busy}
          onPress={() =>
            void run(async () => {
              await updateOrigin(originDraft);
              setOriginMessage(`Connected to ${currentOrigin()}`);
            })
          }
        />
        <Button
          title="Refresh session token"
          variant="secondary"
          disabled={busy}
          onPress={() => void run(logout)}
        />
      </Card>
    </Page>
  );
}
