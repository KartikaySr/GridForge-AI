import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSession } from '../session';
import { useTheme } from '../theme';

export type BadgeTone = 'neutral' | 'good' | 'warn' | 'bad' | 'accent';

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const { colors, metrics } = useTheme();
  const styleMap: Record<
    BadgeTone,
    { bg: string; fg: string; border: string }
  > = {
    neutral: {
      bg: colors.surfaceAlt,
      fg: colors.textMuted,
      border: colors.border,
    },
    good: { bg: colors.goodBg, fg: colors.good, border: colors.good },
    warn: { bg: colors.warnBg, fg: colors.warn, border: colors.warn },
    bad: { bg: colors.badBg, fg: colors.bad, border: colors.bad },
    accent: {
      bg: colors.surfaceAlt,
      fg: colors.accent,
      border: colors.accent,
    },
  };
  const palette = styleMap[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: palette.bg,
        borderWidth: 1,
        borderColor: palette.border,
      }}
    >
      <Text
        style={{
          color: palette.fg,
          fontSize: Math.max(10.5, metrics.smallSize - 1),
          fontWeight: '700',
          letterSpacing: 0.8,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const { colors, metrics } = useTheme();
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.badBg
        : colors.surfaceAlt;
  const fg =
    variant === 'primary'
      ? colors.primaryText
      : variant === 'danger'
        ? colors.bad
        : colors.text;
  const border =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.bad
        : colors.border;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderColor: border,
        borderWidth: 1,
        paddingVertical: metrics.cardPad - 2,
        paddingHorizontal: 16,
        borderRadius: metrics.radius - 2,
        minHeight: 46,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
      })}
    >
      <Text
        style={{
          color: fg,
          fontWeight: '700',
          fontSize: metrics.bodySize,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const { colors, metrics } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceAlt,
        borderRadius: metrics.radius - 2,
        padding: 4,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 4,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              paddingVertical: 9,
              paddingHorizontal: 8,
              borderRadius: metrics.radius - 5,
              backgroundColor: active ? colors.primary : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: active ? colors.primaryText : colors.textMuted,
                fontWeight: active ? '700' : '600',
                fontSize: metrics.smallSize,
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function KeyValueRow({
  label,
  value,
  selectable = true,
}: {
  label: string;
  value: string;
  selectable?: boolean;
}) {
  const { colors, metrics } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text
        style={{
          color: colors.textMuted,
          fontSize: metrics.smallSize,
          fontWeight: '600',
          flexShrink: 0,
        }}
      >
        {label}
      </Text>
      <Text
        selectable={selectable}
        style={{
          color: colors.text,
          fontSize: metrics.smallSize,
          fontWeight: '600',
          textAlign: 'right',
          flexShrink: 1,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

export function Card({
  children,
  accent,
}: {
  children: ReactNode;
  accent?: 'good' | 'warn' | 'bad' | 'accent';
}) {
  const { colors, metrics } = useTheme();
  const borderColor =
    accent === 'good'
      ? colors.good
      : accent === 'warn'
        ? colors.warn
        : accent === 'bad'
          ? colors.bad
          : accent === 'accent'
            ? colors.accent
            : colors.border;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: metrics.radius,
        padding: metrics.cardPad,
        gap: Math.max(8, metrics.gap - 4),
        borderWidth: 1,
        borderColor,
      }}
    >
      {children}
    </View>
  );
}

export function Page({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { notice } = useSession();
  const { colors, metrics, toggleDarkLight } = useTheme();
  const { width } = useWindowDimensions();
  const maxWidth = width > 640 ? 600 : undefined;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: metrics.pagePad,
          gap: metrics.gap,
          backgroundColor: colors.bg,
          flexGrow: 1,
          alignItems: maxWidth ? 'center' : 'stretch',
        }}
      >
        <View style={{ width: '100%', maxWidth, gap: metrics.gap }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Badge label="GRIDFORGE AI · SIMULATION" tone="good" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle light or dark mode"
              onPress={toggleDarkLight}
              style={{
                paddingHorizontal: 11,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: metrics.smallSize - 0.5,
                  fontWeight: '700',
                }}
              >
                {colors.mode === 'dark' ? '☀ Light' : '☾ Dark'}
              </Text>
            </Pressable>
          </View>

          <View style={{ gap: 4 }}>
            <Text
              accessibilityRole="header"
              style={{
                fontSize: metrics.titleSize,
                fontWeight: '800',
                color: colors.text,
                letterSpacing: -0.4,
              }}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: metrics.bodySize,
                  lineHeight: metrics.lineHeight,
                }}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>

          {notice ? (
            <View
              accessibilityRole="alert"
              style={{
                backgroundColor: colors.warnBg,
                borderColor: colors.warn,
                borderWidth: 1,
                borderRadius: metrics.radius - 2,
                padding: 12,
              }}
            >
              <Text
                style={{
                  color: colors.warn,
                  fontSize: metrics.smallSize,
                  fontWeight: '600',
                  lineHeight: metrics.lineHeight - 2,
                }}
              >
                {notice}
              </Text>
            </View>
          ) : null}

          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
