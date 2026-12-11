import { useEffect, useRef, type ReactNode } from 'react';
import {
  Animated,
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
import { BrandMark } from './Icons';

export type BadgeTone = 'neutral' | 'good' | 'warn' | 'bad' | 'accent';

export function PulseDot({ color }: { color: string }) {
  const anim = useRef(new Animated.Value(0.35)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0.35,
          duration: 950,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  return (
    <View
      style={{
        width: 10,
        height: 10,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: color,
          opacity: anim,
        }}
      />
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function Badge({
  label,
  tone = 'neutral',
  pulse = false,
}: {
  label: string;
  tone?: BadgeTone;
  pulse?: boolean;
}) {
  const { colors, metrics } = useTheme();
  const map: Record<BadgeTone, { bg: string; fg: string; border: string }> = {
    neutral: {
      bg: colors.surfaceAlt,
      fg: colors.textMuted,
      border: colors.border,
    },
    good: { bg: colors.goodBg, fg: colors.good, border: 'transparent' },
    warn: { bg: colors.warnBg, fg: colors.warn, border: 'transparent' },
    bad: { bg: colors.badBg, fg: colors.bad, border: 'transparent' },
    accent: { bg: colors.accentSoft, fg: colors.accent, border: 'transparent' },
  };
  const palette = map[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: palette.bg,
        borderWidth: 1,
        borderColor: palette.border,
      }}
    >
      {pulse ? <PulseDot color={palette.fg} /> : null}
      <Text
        style={{
          color: palette.fg,
          fontSize: Math.max(10, metrics.smallSize - 1.2),
          fontWeight: '700',
          letterSpacing: 0.75,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function ProgressBar({
  ratio,
  color,
  height = 7,
}: {
  ratio: number;
  color: string;
  height?: number;
}) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  return (
    <View
      style={{
        width: '100%',
        height,
        borderRadius: height,
        backgroundColor: colors.surfaceAlt,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${Math.round(clamped * 100)}%`,
          height: '100%',
          borderRadius: height,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function MetricTile({
  label,
  value,
  sub,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: BadgeTone;
}) {
  const { colors, metrics } = useTheme();
  const valueColor =
    tone === 'good'
      ? colors.good
      : tone === 'warn'
        ? colors.warn
        : tone === 'bad'
          ? colors.bad
          : tone === 'accent'
            ? colors.accent
            : colors.text;

  return (
    <View
      style={{
        flex: 1,
        minWidth: 132,
        backgroundColor: colors.surfaceAlt,
        borderRadius: metrics.radius - 3,
        padding: metrics.cardPad - 4,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
        gap: 3,
      }}
    >
      <Text
        style={{
          color: colors.textMuted,
          fontSize: Math.max(10, metrics.smallSize - 1.2),
          fontWeight: '700',
          letterSpacing: 0.6,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          color: valueColor,
          fontSize: metrics.sectionSize + 4,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
      {sub ? (
        <Text
          numberOfLines={1}
          style={{
            color: colors.textMuted,
            fontSize: Math.max(10.5, metrics.smallSize - 1),
          }}
        >
          {sub}
        </Text>
      ) : null}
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
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}) {
  const { colors, metrics } = useTheme();
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.badBg
        : variant === 'ghost'
          ? 'transparent'
          : colors.surfaceAlt;
  const fg =
    variant === 'primary'
      ? colors.primaryText
      : variant === 'danger'
        ? colors.bad
        : variant === 'ghost'
          ? colors.accent
          : colors.text;
  const border =
    variant === 'primary'
      ? colors.primaryBright
      : variant === 'danger'
        ? colors.bad
        : variant === 'ghost'
          ? 'transparent'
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
        borderWidth: variant === 'ghost' ? 0 : 1,
        paddingVertical: variant === 'ghost' ? 8 : metrics.cardPad - 4,
        paddingHorizontal: variant === 'ghost' ? 8 : 16,
        borderRadius: metrics.radius - 3,
        minHeight: variant === 'ghost' ? 36 : 48,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.42 : pressed ? 0.84 : 1,
        transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
      })}
    >
      <Text
        style={{
          color: fg,
          fontWeight: '700',
          fontSize: metrics.bodySize,
          textAlign: 'center',
          letterSpacing: 0.2,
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
        backgroundColor: colors.bgElevated,
        borderRadius: metrics.radius - 2,
        padding: 4,
        borderWidth: 1,
        borderColor: colors.borderSubtle,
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
              backgroundColor: active ? colors.surface : 'transparent',
              borderWidth: active ? 1 : 0,
              borderColor: active ? colors.border : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: active ? colors.text : colors.textMuted,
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
  last = false,
}: {
  label: string;
  value: string;
  selectable?: boolean;
  last?: boolean;
}) {
  const { colors, metrics } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.borderSubtle,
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
          fontVariant: ['tabular-nums'],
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
  elevated = false,
}: {
  children: ReactNode;
  accent?: 'good' | 'warn' | 'bad' | 'accent';
  elevated?: boolean;
}) {
  const { colors, metrics } = useTheme();
  const stripeColor =
    accent === 'good'
      ? colors.good
      : accent === 'warn'
        ? colors.warn
        : accent === 'bad'
          ? colors.bad
          : accent === 'accent'
            ? colors.accent
            : null;

  return (
    <View
      style={{
        backgroundColor: elevated ? colors.surfaceHighlight : colors.surface,
        borderRadius: metrics.radius,
        padding: metrics.cardPad,
        gap: Math.max(9, metrics.gap - 3),
        borderWidth: 1,
        borderColor: colors.border,
        borderLeftWidth: stripeColor ? 4 : 1,
        borderLeftColor: stripeColor ?? colors.border,
        shadowColor: colors.shadow,
        shadowOpacity: colors.mode === 'dark' ? 0.28 : 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: colors.mode === 'dark' ? 4 : 2,
      }}
    >
      {children}
    </View>
  );
}

export function SectionTitle({
  title,
  right,
}: {
  title: string;
  right?: ReactNode;
}) {
  const { colors, metrics } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
      }}
    >
      <Text
        style={{
          color: colors.textMuted,
          fontSize: Math.max(11, metrics.smallSize - 0.5),
          fontWeight: '800',
          letterSpacing: 1.1,
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Text>
      {right}
    </View>
  );
}

export function Page({
  title,
  subtitle,
  showBrand = false,
  headerRight,
  children,
}: {
  title: string;
  subtitle?: string;
  showBrand?: boolean;
  headerRight?: ReactNode;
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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: metrics.pagePad,
          paddingBottom: metrics.pagePad + 28,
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
              gap: 10,
            }}
          >
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
            >
              {showBrand ? (
                <BrandMark
                  size={36}
                  bg={colors.surface}
                  fg={colors.primaryBright}
                  accent={colors.accent}
                />
              ) : null}
              <Badge label="SIMULATION · EDGE-SYNCED" tone="good" pulse />
            </View>

            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              {headerRight}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Toggle light or dark mode"
                onPress={toggleDarkLight}
                style={({ pressed }) => ({
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontSize: metrics.smallSize - 0.5,
                    fontWeight: '700',
                  }}
                >
                  {colors.mode === 'dark' ? 'Light' : 'Dark'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 4 }}>
            <Text
              accessibilityRole="header"
              style={{
                fontSize: metrics.titleSize,
                fontWeight: '800',
                color: colors.text,
                letterSpacing: -0.6,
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
                borderRadius: metrics.radius - 3,
                padding: 13,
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
