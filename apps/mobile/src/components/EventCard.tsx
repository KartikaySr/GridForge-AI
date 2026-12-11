import { useState } from 'react';
import { Text, View } from 'react-native';
import type { PortalEvent } from '@gridforge/api-client';
import { useTheme } from '../theme';
import { Badge, Button, Card, KeyValueRow, ProgressBar } from './ui';

function asObject(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export default function EventCard({ event }: { event: PortalEvent }) {
  const [expanded, setExpanded] = useState(false);
  const { colors, metrics } = useTheme();
  const payload = asObject(event.body.payload);
  const entity = asObject(payload.entity);
  const data = { ...event.body, ...payload, ...entity };

  const isAsset = data.kind === 'asset';
  const isCritical = data.criticality === 'CRITICAL';
  const isFlexible = data.flexible === true;
  const ratedKw = num(data.rated_kw);
  const minKw = num(data.min_load_kw);
  const maxKw = num(data.max_load_kw);
  const flexKw = num(data.max_reduction_kw);
  const predictedPeak = num(data.predicted_peak_kw);
  const thresholdKw = num(data.threshold_kw);
  const statusStr = typeof data.status === 'string' ? data.status : null;
  const isBreach =
    statusStr === 'BREACH' ||
    (predictedPeak !== null &&
      thresholdKw !== null &&
      predictedPeak > thresholdKw);
  const isBad =
    data.quality === 'BAD' ||
    statusStr === 'DEGRADED' ||
    statusStr === 'UNKNOWN';

  const cardAccent =
    isCritical || isBreach || isBad ? 'bad' : isFlexible ? 'good' : 'accent';

  return (
    <Card accent={cardAccent}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 8,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            accessibilityRole="header"
            style={{
              color: colors.text,
              fontSize: metrics.sectionSize,
              fontWeight: '800',
            }}
          >
            {typeof data.name === 'string' ? data.name : event.event_type}
          </Text>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: metrics.smallSize - 0.5,
              fontWeight: '600',
            }}
          >
            {typeof data.id === 'string' && isAsset
              ? `${data.id} · ${String(data.line_id ?? 'production-line')}`
              : `${event.event_type} · Seq #${event.sequence}`}
          </Text>
        </View>
        {isAsset ? (
          <Badge
            label={
              isCritical
                ? 'CRITICAL · LOCKED'
                : isFlexible
                  ? 'FLEXIBLE'
                  : 'FIXED LOAD'
            }
            tone={isCritical ? 'bad' : isFlexible ? 'good' : 'neutral'}
          />
        ) : (
          <Badge
            label={statusStr ?? `#${event.sequence}`}
            tone={isBreach || isBad ? 'bad' : 'accent'}
          />
        )}
      </View>

      {isAsset && ratedKw !== null && (
        <View style={{ gap: 8, marginTop: 2 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: metrics.sectionSize + 4,
                fontWeight: '800',
                fontVariant: ['tabular-nums'],
              }}
            >
              {ratedKw.toFixed(0)} kW
            </Text>
            <Text
              style={{
                color: isFlexible ? colors.good : colors.textMuted,
                fontSize: metrics.smallSize,
                fontWeight: '700',
                fontVariant: ['tabular-nums'],
              }}
            >
              {isFlexible && flexKw !== null
                ? `Up to −${flexKw.toFixed(0)} kW flex`
                : '0 kW curtailment'}
            </Text>
          </View>
          <ProgressBar
            ratio={
              maxKw && maxKw > 0
                ? isFlexible && flexKw !== null
                  ? flexKw / ratedKw
                  : ratedKw / maxKw
                : 0.5
            }
            color={
              isCritical ? colors.bad : isFlexible ? colors.good : colors.accent
            }
          />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              backgroundColor: colors.surfaceAlt,
              borderRadius: metrics.radius - 5,
              padding: 10,
            }}
          >
            <View>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: 10,
                  fontWeight: '700',
                }}
              >
                MIN LOAD
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontWeight: '700',
                  fontSize: metrics.smallSize,
                }}
              >
                {minKw !== null ? `${minKw} kW` : '—'}
              </Text>
            </View>
            <View>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: 10,
                  fontWeight: '700',
                }}
              >
                MAX LOAD
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontWeight: '700',
                  fontSize: metrics.smallSize,
                }}
              >
                {maxKw !== null ? `${maxKw} kW` : '—'}
              </Text>
            </View>
            <View>
              <Text
                style={{
                  color: colors.textMuted,
                  fontSize: 10,
                  fontWeight: '700',
                }}
              >
                MIN RUN / OFF
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontWeight: '700',
                  fontSize: metrics.smallSize,
                }}
              >
                {num(data.min_run_seconds) ?? 0}s /{' '}
                {num(data.min_off_seconds) ?? 0}s
              </Text>
            </View>
          </View>
        </View>
      )}

      {!isAsset && (predictedPeak !== null || thresholdKw !== null) && (
        <View style={{ gap: 8 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text
              style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
            >
              Peak Forecast:{' '}
              <Text
                style={{
                  color: isBreach ? colors.bad : colors.text,
                  fontWeight: '800',
                }}
              >
                {predictedPeak !== null
                  ? `${predictedPeak.toFixed(1)} kW`
                  : '—'}
              </Text>
            </Text>
            <Text
              style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
            >
              Limit:{' '}
              <Text style={{ color: colors.text, fontWeight: '800' }}>
                {thresholdKw !== null ? `${thresholdKw.toFixed(0)} kW` : '—'}
              </Text>
            </Text>
          </View>
          {predictedPeak !== null &&
            thresholdKw !== null &&
            thresholdKw > 0 && (
              <ProgressBar
                ratio={predictedPeak / (thresholdKw * 1.25)}
                color={isBreach ? colors.bad : colors.good}
                height={8}
              />
            )}
        </View>
      )}

      {typeof data.reason === 'string' && (
        <Text
          style={{
            color: colors.textSecondary,
            fontSize: metrics.smallSize,
            lineHeight: metrics.lineHeight - 2,
          }}
        >
          {data.reason}
        </Text>
      )}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 4,
          borderTopWidth: 1,
          borderTopColor: colors.borderSubtle,
        }}
      >
        <Text style={{ color: colors.textMuted, fontSize: 11 }}>
          Received {event.received_at.replace('T', ' ').slice(0, 19)}Z
        </Text>
        <Button
          title={expanded ? 'Hide JSON' : 'Audit JSON'}
          variant="ghost"
          onPress={() => setExpanded(!expanded)}
        />
      </View>

      {expanded && (
        <View
          style={{
            backgroundColor: colors.bgElevated,
            borderRadius: metrics.radius - 4,
            padding: 12,
            borderWidth: 1,
            borderColor: colors.borderSubtle,
          }}
        >
          <KeyValueRow
            label="Source timestamp"
            value={String(event.body.occurred_at ?? 'Unavailable')}
          />
          <Text
            selectable
            style={{
              color: colors.textSecondary,
              fontSize: 11,
              fontFamily: 'monospace',
              marginTop: 8,
            }}
          >
            {JSON.stringify(event.body, null, 2)}
          </Text>
        </View>
      )}
    </Card>
  );
}
