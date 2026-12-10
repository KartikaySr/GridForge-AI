import { Text, View } from 'react-native';
import { useSession } from '../session';
import { useTheme } from '../theme';
import { Badge, Button, Card, KeyValueRow, Page } from '../components/ui';

export default function Facilities() {
  const { portfolio, edge, setEdge, busy, run, refresh } = useSession();
  const { colors, metrics } = useTheme();
  const count = portfolio?.facilities.length ?? 0;

  return (
    <Page
      title="Facilities"
      subtitle="Cloud receipt is historical evidence, not live plant health. Select a facility to inspect assets, risk alerts, and field reports."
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
              fontSize: metrics.bodySize,
              fontWeight: '700',
            }}
          >
            Authorized Portfolio
          </Text>
          <Badge
            label={`${count} ASSIGNED`}
            tone={count > 0 ? 'good' : 'warn'}
          />
        </View>
        {portfolio ? (
          <KeyValueRow
            label="Snapshot observed"
            value={portfolio.observed_at}
          />
        ) : (
          <Text
            style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
          >
            No portfolio loaded yet. Connect and refresh to fetch synchronized
            facilities.
          </Text>
        )}
        <Button
          title={busy ? 'Refreshing…' : 'Refresh facilities'}
          disabled={busy}
          onPress={() => void run(() => refresh())}
        />
      </Card>

      {portfolio?.facilities.length === 0 && (
        <Card accent="warn">
          <Text
            style={{
              color: colors.warn,
              fontSize: metrics.bodySize,
              fontWeight: '600',
            }}
          >
            No facilities assigned to this account. Ask your administrator for
            facility membership.
          </Text>
        </Card>
      )}

      {portfolio?.facilities.map((f) => {
        const isSelected = edge === f.edge_id;
        const tone =
          f.freshness === 'RECENT_RECEIPT'
            ? 'good'
            : f.freshness === 'STALE'
              ? 'warn'
              : 'neutral';
        return (
          <Card key={f.edge_id} accent={isSelected ? 'accent' : undefined}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Badge label={f.freshness.replaceAll('_', ' ')} tone={tone} />
              <Badge
                label={f.enabled ? 'ENABLED' : 'DISABLED'}
                tone={f.enabled ? 'good' : 'bad'}
              />
            </View>
            <KeyValueRow label="Facility ID" value={f.facility_id} />
            <KeyValueRow label="Edge ID" value={f.edge_id} />
            <KeyValueRow
              label="Last receipt"
              value={f.last_received_at ?? 'No events received yet'}
            />
            <Button
              title={isSelected ? 'Active facility' : 'Select facility'}
              variant={isSelected ? 'secondary' : 'primary'}
              disabled={isSelected}
              onPress={() => setEdge(f.edge_id)}
            />
          </Card>
        );
      })}
    </Page>
  );
}
