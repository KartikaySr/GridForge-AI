import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import type { PortalEvent, PortalHistory } from '@gridforge/api-client';
import { client } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { Button, Card, MetricTile, Page, SegmentedControl } from './ui';
import EventCard from './EventCard';

function entityOf(event: PortalEvent): Record<string, unknown> {
  const payload =
    event.body.payload && typeof event.body.payload === 'object'
      ? (event.body.payload as Record<string, unknown>)
      : {};
  const entity =
    payload.entity && typeof payload.entity === 'object'
      ? (payload.entity as Record<string, unknown>)
      : {};
  return { ...event.body, ...payload, ...entity };
}

export default function History({
  stream,
  title,
}: {
  stream: 'registry' | 'intelligence';
  title: string;
}) {
  const { session, edge, run, busy } = useSession();
  const { colors, metrics } = useTheme();
  const [history, setHistory] = useState<PortalHistory | null>(null);
  const [before, setBefore] = useState<number | undefined>();
  const [revision, setRevision] = useState(0);
  const [filter, setFilter] = useState<'all' | 'flexible' | 'critical'>('all');

  useEffect(() => {
    setBefore(undefined);
    setHistory(null);
  }, [edge]);

  useEffect(() => {
    let active = true;
    setHistory(null);
    if (edge && session)
      void run(async () => {
        const result = await client(session.token).history(
          edge,
          stream,
          before,
        );
        if (active) setHistory(result);
      });
    return () => {
      active = false;
    };
    // run only wraps errors/loading; it is intentionally not a request dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edge, session, stream, before, revision]);

  const events = useMemo(
    () => (history?.edge_id === edge ? history.events : []),
    [history, edge],
  );

  const summary = useMemo(() => {
    if (stream === 'registry') {
      const assets = events.map(entityOf).filter((e) => e.kind === 'asset');
      const flex = assets.filter((a) => a.flexible === true);
      const crit = assets.filter((a) => a.criticality === 'CRITICAL');
      return {
        total: events.length,
        primary: flex.length,
        secondary: crit.length,
      };
    }
    const breaches = events
      .map(entityOf)
      .filter(
        (e) =>
          e.status === 'BREACH' ||
          e.event_type === 'DemandThresholdBreachDetected',
      );
    return {
      total: events.length,
      primary: breaches.length,
      secondary: events.length - breaches.length,
    };
  }, [events, stream]);

  const visibleEvents = useMemo(() => {
    if (stream !== 'registry' || filter === 'all') return events;
    return events.filter((ev) => {
      const e = entityOf(ev);
      if (filter === 'flexible')
        return e.kind === 'asset' && e.flexible === true;
      return e.kind === 'asset' && e.criticality === 'CRITICAL';
    });
  }, [events, stream, filter]);

  return (
    <Page
      title={title}
      subtitle={
        stream === 'intelligence'
          ? 'Demand forecast projections and threshold-breach risk telemetry synchronized from the plant edge.'
          : 'Monitored machines, load envelopes, flexibility headroom, and hard food-safety / operational locks.'
      }
    >
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <MetricTile
          label={stream === 'registry' ? 'Flexible Events' : 'Breach Events'}
          value={String(summary.primary)}
          sub={stream === 'registry' ? 'Curtailment eligible' : 'Over limit'}
          tone={
            stream === 'registry'
              ? 'good'
              : summary.primary > 0
                ? 'bad'
                : 'good'
          }
        />
        <MetricTile
          label={stream === 'registry' ? 'Critical Locked' : 'Records Loaded'}
          value={String(
            stream === 'registry' ? summary.secondary : summary.total,
          )}
          sub={stream === 'registry' ? 'Hard-excluded' : 'Newest page'}
          tone={
            stream === 'registry' && summary.secondary > 0 ? 'bad' : 'accent'
          }
        />
      </View>

      {stream === 'registry' && (
        <SegmentedControl
          options={[
            { value: 'all', label: 'All Events' },
            { value: 'flexible', label: 'Flexible' },
            { value: 'critical', label: 'Critical' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      )}

      <Button
        title={busy ? 'Refreshing stream…' : 'Refresh newest evidence'}
        disabled={busy || !edge}
        onPress={() => {
          setBefore(undefined);
          setRevision((v) => v + 1);
        }}
      />

      {!edge && (
        <Card accent="warn">
          <Text
            style={{
              color: colors.warn,
              fontSize: metrics.bodySize,
              fontWeight: '600',
            }}
          >
            Select a facility on the Sites tab first.
          </Text>
        </Card>
      )}

      {edge && !busy && visibleEvents.length === 0 && (
        <Card>
          <Text style={{ color: colors.textMuted, fontSize: metrics.bodySize }}>
            No synchronized records match this filter yet.
          </Text>
        </Card>
      )}

      {visibleEvents.map((event) => (
        <EventCard key={event.event_id} event={event} />
      ))}

      {history?.next_before && (
        <Button
          title="Load older records"
          variant="secondary"
          disabled={busy}
          onPress={() => setBefore(history.next_before ?? undefined)}
        />
      )}
    </Page>
  );
}
