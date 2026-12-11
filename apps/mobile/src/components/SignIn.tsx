import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { currentOrigin, setOriginOverride } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import {
  Badge,
  Button,
  Card,
  Page,
  SectionTitle,
  SegmentedControl,
} from './ui';

const FMCG_ROLES = [
  {
    username: 'ProjectMemo',
    role: 'ORG_ADMIN',
    title: 'Unified Demo Admin',
    access: 'Desktop · Web · Mobile sync',
    tone: 'good' as const,
  },
  {
    username: 'founder.admin',
    role: 'ORG_ADMIN',
    title: 'Plant Director',
    access: 'Full governance · Web + Mobile',
    tone: 'good' as const,
  },
  {
    username: 'plant.manager',
    role: 'FACILITY_MANAGER',
    title: 'Operations Mgr',
    access: 'Site ops · Web + Mobile',
    tone: 'good' as const,
  },
  {
    username: 'energy.lead',
    role: 'ENERGY_MANAGER',
    title: 'Energy Lead',
    access: 'Tariffs & Flex · Web + Mobile',
    tone: 'accent' as const,
  },
  {
    username: 'shift.operator',
    role: 'OPERATOR',
    title: 'Shift Operator',
    access: 'Field notes · No self-approve',
    tone: 'warn' as const,
  },
  {
    username: 'controls.eng',
    role: 'OT_ENGINEER',
    title: 'Controls Eng',
    access: 'Assets & SOPs · Mobile notes',
    tone: 'accent' as const,
  },
] as const;

export default function SignIn() {
  const { ready, busy, run, login } = useSession();
  const { colors, metrics, mode, setMode, density, setDensity } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [originDraft, setOriginDraft] = useState(
    () => currentOrigin() || 'http://127.0.0.1:8082',
  );
  const [originOpen, setOriginOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [originStatus, setOriginStatus] = useState('');

  const inputStyle = (field: string) => ({
    backgroundColor: colors.inputBg,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: metrics.radius - 4,
    borderColor:
      focusedField === field ? colors.inputFocus : colors.inputBorder,
    borderWidth: focusedField === field ? 1.6 : 1,
    minHeight: 50,
    fontSize: metrics.bodySize,
  });

  function applyOrigin() {
    try {
      const saved = setOriginOverride(originDraft);
      setOriginDraft(saved);
      setOriginStatus(`Connected target: ${saved}`);
    } catch {
      setOriginStatus(
        'Use an HTTPS origin (https://...) or USB loopback http://127.0.0.1:8082',
      );
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <Page
        showBrand
        title="GridForge AI"
        subtitle="Enterprise industrial energy intelligence & field companion. Scoped read evidence and offline inspection reports."
      >
        <Card elevated accent="good">
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: colors.text,
                  fontSize: metrics.sectionSize + 2,
                  fontWeight: '800',
                  letterSpacing: -0.3,
                }}
              >
                Command Portal Sign-In
              </Text>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: metrics.smallSize,
                  marginTop: 2,
                }}
              >
                Provisioned credentials · Encrypted SecureStore session
              </Text>
            </View>
            <Badge label="TLS / USB" tone="accent" />
          </View>

          <View style={{ gap: 6, marginTop: 4 }}>
            <Text
              style={{
                color: colors.textSecondary,
                fontSize: metrics.smallSize,
                fontWeight: '700',
              }}
            >
              Portal Username
            </Text>
            <TextInput
              style={inputStyle('user')}
              accessibilityLabel="Username"
              placeholder="demo-xxxxxxxxxxxx"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              maxLength={64}
              value={username}
              onFocus={() => setFocusedField('user')}
              onBlur={() => setFocusedField(null)}
              onChangeText={setUsername}
            />
          </View>

          <View style={{ gap: 6 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: metrics.smallSize,
                  fontWeight: '700',
                }}
              >
                Password
              </Text>
              <Pressable onPress={() => setShowPassword((v) => !v)}>
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: metrics.smallSize,
                    fontWeight: '700',
                  }}
                >
                  {showPassword ? 'Hide password' : 'Show password'}
                </Text>
              </Pressable>
            </View>
            <TextInput
              style={inputStyle('pass')}
              accessibilityLabel="Password"
              placeholder="Enter your account password"
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              maxLength={128}
              value={password}
              onFocus={() => setFocusedField('pass')}
              onBlur={() => setFocusedField(null)}
              onChangeText={setPassword}
            />
          </View>

          <Button
            title={ready ? 'Sign in to Command Portal' : 'Restoring session…'}
            disabled={
              !ready || busy || username.length < 3 || password.length < 8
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

        <SectionTitle
          title="BrightCrate FMCG Roles (Simulation)"
          right={
            <Text style={{ color: colors.textMuted, fontSize: 11 }}>
              Tap to fill prefix
            </Text>
          }
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
        >
          {FMCG_ROLES.map((item) => (
            <Pressable
              key={item.username}
              onPress={() => setUsername(item.username)}
              style={({ pressed }) => ({
                width: 192,
                backgroundColor: colors.surface,
                borderRadius: metrics.radius - 2,
                padding: 13,
                gap: 6,
                borderWidth: 1,
                borderColor: username.startsWith(item.username)
                  ? colors.primaryBright
                  : colors.border,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Badge label={item.role} tone={item.tone} />
              <Text
                style={{
                  color: colors.text,
                  fontWeight: '800',
                  fontSize: metrics.bodySize,
                }}
              >
                {item.title}
              </Text>
              <Text
                selectable
                style={{
                  color: colors.accent,
                  fontSize: metrics.smallSize,
                  fontWeight: '700',
                }}
              >
                {item.username}
              </Text>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: metrics.smallSize - 1,
                  lineHeight: 16,
                }}
              >
                {item.access}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text
          style={{
            color: colors.textMuted,
            fontSize: metrics.smallSize - 0.5,
            lineHeight: 18,
          }}
        >
          Unique rehearsal passwords are generated per run in{' '}
          <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>
            .local/triangle-&lt;UUID&gt;/login.json
          </Text>
          . No credentials are hardcoded in the application.
        </Text>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable
            onPress={() => setOriginOpen((v) => !v)}
            style={{
              flex: 1,
              backgroundColor: colors.surface,
              borderRadius: metrics.radius - 3,
              padding: 12,
              borderWidth: 1,
              borderColor: originOpen ? colors.accent : colors.border,
              gap: 2,
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                fontSize: 10.5,
                fontWeight: '700',
                letterSpacing: 0.6,
              }}
            >
              PORTAL SERVER
            </Text>
            <Text
              numberOfLines={1}
              style={{
                color: colors.text,
                fontSize: metrics.smallSize,
                fontWeight: '700',
              }}
            >
              {(currentOrigin() || originDraft).replace(/^https?:\/\//, '')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setDisplayOpen((v) => !v)}
            style={{
              backgroundColor: colors.surface,
              borderRadius: metrics.radius - 3,
              padding: 12,
              borderWidth: 1,
              borderColor: displayOpen ? colors.accent : colors.border,
              justifyContent: 'center',
              minWidth: 112,
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                fontSize: 10.5,
                fontWeight: '700',
                letterSpacing: 0.6,
              }}
            >
              DISPLAY
            </Text>
            <Text
              style={{
                color: colors.text,
                fontSize: metrics.smallSize,
                fontWeight: '700',
                textTransform: 'capitalize',
              }}
            >
              {mode} · {density}
            </Text>
          </Pressable>
        </View>

        {originOpen && (
          <Card accent="accent">
            <Text
              style={{
                color: colors.text,
                fontSize: metrics.bodySize,
                fontWeight: '700',
              }}
            >
              Configure Portal API Origin
            </Text>
            <TextInput
              style={inputStyle('origin')}
              accessibilityLabel="Portal API origin"
              placeholder="https://portal.example or http://127.0.0.1:8082"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              value={originDraft}
              onFocus={() => setFocusedField('origin')}
              onBlur={() => setFocusedField(null)}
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
        )}

        {displayOpen && (
          <Card>
            <Text
              style={{
                color: colors.text,
                fontSize: metrics.bodySize,
                fontWeight: '700',
              }}
            >
              Theme &amp; Scale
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
        )}
      </Page>
    </SafeAreaView>
  );
}
