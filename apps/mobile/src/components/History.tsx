import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import type { PortalHistory } from '@gridforge/api-client';
import { client } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { Button, Card, Page } from './ui';
import EventCard from './EventCard';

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

  return (
    <Page
      title={title}
      subtitle={
        stream === 'intelligence'
          ? 'Received forecast and demand-risk evidence. Read-only view; incident closure and dispatch stay on Desktop.'
          : 'Received plant asset, machine constraint, and configuration history. Values reflect cloud receipt time.'
      }
    >
      <Button
        title={busy ? 'Loading evidence…' : 'Refresh newest'}
        disabled={busy || !edge}
        onPress={() => {
          setBefore(undefined);
          setRevision((v) => v + 1);
        }}
      />
      {!edge && (
        <Card accent="warn">
          <Text style={{ color: colors.warn, fontSize: metrics.bodySize }}>
            Select a facility on the Facilities tab first.
          </Text>
        </Card>
      )}
      {history?.events.length === 0 && (
        <Card>
          <Text style={{ color: colors.textMuted, fontSize: metrics.bodySize }}>
            No synchronized records received yet for this stream.
          </Text>
        </Card>
      )}
      {history?.edge_id === edge &&
        history.events.map((event) => (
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
