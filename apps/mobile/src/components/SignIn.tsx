import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { currentOrigin, setOriginOverride } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { Badge, Button, Card, KeyValueRow, Page, SegmentedControl } from './ui';

const FMCG_ROLE_DIRECTORY = [
  {
    username: 'founder.admin',
    role: 'ORG_ADMIN',
    scope: 'Plant Director · Desktop + Web + Mobile',
  },
  {
    username: 'plant.manager',
    role: 'FACILITY_MANAGER',
    scope: 'Operations Manager · Desktop + Web + Mobile',
  },
  {
    username: 'energy.lead',
    role: 'ENERGY_MANAGER',
    scope: 'Energy Lead · Desktop + Web + Mobile',
  },
  {
    username: 'shift.operator',
    role: 'OPERATOR',
    scope: 'Shift Floor · Field reports (no self-approve)',
  },
  {
    username: 'controls.eng',
    role: 'OT_ENGINEER',
    scope: 'Controls Eng · Asset checks & field notes',
  },
] as const;

export default function SignIn() {
  const { ready, busy, run, login } = useSession();
  const { colors, metrics, mode, setMode, density, setDensity } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [originDraft, setOriginDraft] = useState(
    () => currentOrigin() || 'http://127.0.0.1:8082',
  );
  const [originStatus, setOriginStatus] = useState('');
  const [showRoles, setShowRoles] = useState(true);

  const inputStyle = {
    backgroundColor: colors.inputBg,
    color: colors.text,
    padding: 13,
    borderRadius: metrics.radius - 3,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    minHeight: 48,
    fontSize: metrics.bodySize,
  };

  function applyOrigin() {
    try {
      const saved = setOriginOverride(originDraft);
      setOriginDraft(saved);
      setOriginStatus(`Server set to ${saved}`);
    } catch {
      setOriginStatus(
        'Enter an HTTPS origin (https://...) or USB loopback http://127.0.0.1:8082',
      );
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <Page
        title="GridForge Field Companion"
        subtitle="Review synchronized plant evidence and record offline field inspections. Zero remote equipment control or dispatch approvals."
      >
        <Card accent="accent">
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
              Sign in with provisioned account
            </Text>
            <Badge label="BEARER AUTH" tone="accent" />
          </View>

          <Text
            style={{
              color: colors.textMuted,
              fontSize: metrics.smallSize,
              fontWeight: '600',
            }}
          >
            Portal Username
          </Text>
          <TextInput
            style={inputStyle}
            accessibilityLabel="Username"
            placeholder="e.g. demo-xxxxxxxxxxxx"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            maxLength={64}
            value={username}
            onChangeText={setUsername}
          />

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                fontSize: metrics.smallSize,
                fontWeight: '600',
              }}
            >
              Password (min 12 chars)
            </Text>
            <Pressable onPress={() => setShowPassword((v) => !v)}>
              <Text
                style={{
                  color: colors.accent,
                  fontSize: metrics.smallSize,
                  fontWeight: '700',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </Pressable>
          </View>
          <TextInput
            style={inputStyle}
            accessibilityLabel="Password"
            placeholder="Generated password from login.json"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            maxLength={128}
            value={password}
            onChangeText={setPassword}
          />

          <Button
            title={ready ? 'Sign in to workspace' : 'Restoring session…'}
            disabled={
              !ready || busy || username.length < 3 || password.length < 12
            }
            onPress={() =>
              void run(async () => {
                setOriginOverride(originDraft);
                await login(username.trim(), password);
                setPassword('');
              })
            }
          />
        </Card>

        <Card>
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
                fontSize: metrics.bodySize,
                fontWeight: '700',
              }}
            >
              Credentials &amp; Role Reference
            </Text>
            <Pressable onPress={() => setShowRoles((s) => !s)}>
              <Text
                style={{
                  color: colors.accent,
                  fontSize: metrics.smallSize,
                  fontWeight: '700',
                }}
              >
                {showRoles ? 'Collapse' : 'Expand'}
              </Text>
            </Pressable>
          </View>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: metrics.smallSize,
              lineHeight: metrics.lineHeight - 2,
            }}
          >
            BrightCrate FMCG Labs (SIMULATION) provisions unique credentials per
            rehearsal in `.local/triangle-&lt;UUID&gt;/login.json` (never
            hardcoded). Active mobile portal roles:
          </Text>
          {showRoles && (
            <View style={{ gap: 6 }}>
              {FMCG_ROLE_DIRECTORY.map((item) => (
                <KeyValueRow
                  key={item.username}
                  label={`${item.role}`}
                  value={`${item.username} · ${item.scope}`}
                />
              ))}
            </View>
          )}
        </Card>

        <Card>
          <Text
            style={{
              color: colors.text,
              fontSize: metrics.bodySize,
              fontWeight: '700',
            }}
          >
            Portal Server Connection
          </Text>
          <KeyValueRow
            label="Active origin"
            value={currentOrigin() || originDraft}
          />
          <TextInput
            style={inputStyle}
            accessibilityLabel="Portal API origin"
            placeholder="https://your-portal.example or http://127.0.0.1:8082"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            value={originDraft}
            onChangeText={setOriginDraft}
          />
          <Button
            title="Apply server origin"
            variant="secondary"
            onPress={applyOrigin}
          />
          {originStatus ? (
            <Text
              style={{
                color: colors.accent,
                fontSize: metrics.smallSize,
                fontWeight: '600',
              }}
            >
              {originStatus}
            </Text>
          ) : null}
        </Card>

        <Card>
          <Text
            style={{
              color: colors.text,
              fontSize: metrics.bodySize,
              fontWeight: '700',
            }}
          >
            Display &amp; Theme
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
      </Page>
    </SafeAreaView>
  );
}
