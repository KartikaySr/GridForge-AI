import { useState } from 'react';
import { Text, View } from 'react-native';
import type { PortalEvent } from '@gridforge/api-client';
import { useTheme } from '../theme';
import { Badge, Button, Card, KeyValueRow } from './ui';

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export default function EventCard({ event }: { event: PortalEvent }) {
  const [expanded, setExpanded] = useState(false);
  const { colors, metrics } = useTheme();
  const payload = object(event.body.payload);
  const data = { ...event.body, ...payload, ...object(payload.entity) };
  const fields = [
    'name',
    'kind',
    'asset_id',
    'enabled',
    'criticality',
    'flexible',
    'min_load_kw',
    'max_load_kw',
    'max_reduction_kw',
    'status',
    'quality',
    'threshold_kw',
    'predicted_peak_kw',
    'model_version',
    'reason',
  ];
  const isCritical =
    data.criticality === 'CRITICAL' ||
    data.status === 'BREACH' ||
    data.quality === 'BAD';

  return (
    <Card accent={isCritical ? 'bad' : undefined}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{
            color: colors.text,
            fontSize: metrics.bodySize,
            fontWeight: '700',
            flexShrink: 1,
          }}
        >
          {event.event_type}
        </Text>
        <Badge
          label={`#${event.sequence}`}
          tone={isCritical ? 'bad' : 'accent'}
        />
      </View>

      {fields
        .filter((key) =>
          ['string', 'number', 'boolean'].includes(typeof data[key]),
        )
        .map((key) => (
          <KeyValueRow
            key={key}
            label={key.replaceAll('_', ' ')}
            value={String(data[key])}
          />
        ))}
      <KeyValueRow
        label="Source time"
        value={String(event.body.occurred_at ?? 'Unavailable')}
      />
      <KeyValueRow label="Cloud received" value={event.received_at} />

      <Button
        title={
          expanded ? 'Hide raw JSON evidence' : 'Inspect raw JSON evidence'
        }
        variant="secondary"
        onPress={() => setExpanded(!expanded)}
      />
      {expanded && (
        <View
          style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: metrics.radius - 4,
            padding: 10,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            selectable
            style={{
              color: colors.text,
              fontSize: Math.max(11, metrics.smallSize - 1),
              fontFamily: 'monospace',
            }}
          >
            {JSON.stringify(event.body, null, 2)}
          </Text>
        </View>
      )}
    </Card>
  );
}
