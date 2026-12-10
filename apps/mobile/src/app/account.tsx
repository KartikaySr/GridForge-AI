import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { currentOrigin } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import {
  Badge,
  Button,
  Card,
  KeyValueRow,
  Page,
  SegmentedControl,
} from '../components/ui';

function remainingLabel(expiresAt?: string): string {
  if (!expiresAt) return 'Unknown';
  const diff = Math.max(
    0,
    Math.floor((Date.parse(expiresAt) - Date.now()) / 1000),
  );
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s remaining`;
}

export default function Account() {
  const { session, edge, run, logout, busy } = useSession();
  const { colors, metrics, mode, setMode, density, setDensity } = useTheme();
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <Page
      title="Account & Settings"
      subtitle="Active session credentials, facility scope, and adjustable display preferences."
    >
      <Card accent="good">
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: metrics.bodySize + 1,
              fontWeight: '700',
            }}
          >
            Active Credentials &amp; Session
          </Text>
          <Badge label="AUTHENTICATED" tone="good" />
        </View>
        <KeyValueRow
          label="Username"
          value={session?.identity.username ?? 'Not signed in'}
        />
        <KeyValueRow label="Account ID" value={session?.identity.id ?? '—'} />
        <KeyValueRow
          label="Permission scope"
          value={`${session?.identity.permission ?? 'portfolio.read'} · mobile.reports`}
        />
        <KeyValueRow
          label="Portal origin"
          value={currentOrigin() || 'Not configured'}
        />
        <KeyValueRow label="Active edge ID" value={edge || 'None selected'} />
        <KeyValueRow
          label="Session expires"
          value={remainingLabel(session?.identity.expires_at)}
        />
        <KeyValueRow
          label="Bearer token"
          value="Stored encrypted in OS SecureStore (redacted)"
          selectable={false}
        />
      </Card>

      <Card>
        <Text
          style={{
            color: colors.text,
            fontSize: metrics.bodySize + 1,
            fontWeight: '700',
          }}
        >
          Appearance &amp; Adjustable UI
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: metrics.smallSize }}>
          Theme mode (saved on device)
        </Text>
        <SegmentedControl
          options={[
            { value: 'dark', label: 'Dark' },
            { value: 'light', label: 'Light' },
            { value: 'system', label: 'System' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <Text style={{ color: colors.textMuted, fontSize: metrics.smallSize }}>
          Text &amp; layout density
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

      <Card accent="warn">
        <Text
          style={{
            color: colors.textMuted,
            fontSize: metrics.smallSize,
            lineHeight: metrics.lineHeight - 2,
          }}
        >
          Sign-out confirms server-side token revocation and clears visible
          protected state. Pending offline reports remain isolated to this
          account and server origin on this device. No dispatch approval
          authority exists on mobile.
        </Text>
        <Button
          title="Sign out & revoke session"
          variant="danger"
          disabled={busy}
          onPress={() => void run(logout)}
        />
      </Card>
    </Page>
  );
}
