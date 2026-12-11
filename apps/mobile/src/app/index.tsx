import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSession } from '../session';
import { useTheme } from '../theme';
import {
  Badge,
  Button,
  Card,
  KeyValueRow,
  MetricTile,
  Page,
  SectionTitle,
} from '../components/ui';

function shortId(uuid: string): string {
  return uuid.slice(0, 8).toUpperCase();
}

function relativeTime(iso: string | null): string {
  if (!iso) return 'No receipt yet';
  const diff = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export default function Facilities() {
  const { portfolio, edge, setEdge, busy, run, refresh } = useSession();
  const { colors, metrics } = useTheme();
  const [expandedIds, setExpandedIds] = useState<string | null>(null);

  const facilities = portfolio?.facilities ?? [];
  const activeSite =
    facilities.find((f) => f.edge_id === edge) ?? facilities[0];
  const freshTone =
    activeSite?.freshness === 'RECENT_RECEIPT'
      ? 'good'
      : activeSite?.freshness === 'STALE'
        ? 'warn'
        : 'neutral';

  return (
    <Page
      title="Plant Portfolio"
      subtitle="Authorized facilities synchronized from edge outboxes. Cloud receipt reflects historical sync freshness, not live OT control."
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <MetricTile
          label="Authorized Sites"
          value={String(facilities.length)}
          sub="RLS-isolated scope"
          tone={facilities.length > 0 ? 'good' : 'warn'}
        />
        <MetricTile
          label="Sync Freshness"
          value={
            activeSite
              ? activeSite.freshness === 'RECENT_RECEIPT'
                ? 'RECENT'
                : activeSite.freshness
              : 'NONE'
          }
          sub={
            activeSite ? relativeTime(activeSite.last_received_at) : 'Waiting'
          }
          tone={freshTone}
        />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <MetricTile
          label="Cloud Sequence"
          value={`#${activeSite?.last_sequence ?? 0}`}
          sub={
            activeSite ? `Edge #${shortId(activeSite.edge_id)}` : 'Waiting sync'
          }
          tone="accent"
        />
        <MetricTile
          label="Operating Mode"
          value="LIVE DEMO"
          sub="Simulation · Zero OT write"
          tone="neutral"
        />
      </View>

      <Button
        title={busy ? 'Syncing portfolio…' : 'Refresh portfolio snapshot'}
        disabled={busy}
        onPress={() => void run(() => refresh())}
      />

      <SectionTitle
        title="Enrolled Facilities"
        right={
          portfolio ? (
            <Text style={{ color: colors.textMuted, fontSize: 11 }}>
              {relativeTime(portfolio.observed_at)}
            </Text>
          ) : null
        }
      />

      {!portfolio && (
        <Card accent="warn">
          <Text
            style={{
              color: colors.warn,
              fontSize: metrics.bodySize,
              fontWeight: '600',
            }}
          >
            Portfolio not loaded yet. Tap Refresh above once connected.
          </Text>
        </Card>
      )}

      {portfolio && facilities.length === 0 && (
        <Card accent="warn">
          <Text
            style={{
              color: colors.warn,
              fontSize: metrics.bodySize,
              fontWeight: '600',
            }}
          >
            No facilities assigned to this account. Contact your organization
            administrator for facility membership.
          </Text>
        </Card>
      )}

      {facilities.map((f) => {
        const isSelected = edge === f.edge_id;
        const tone =
          f.freshness === 'RECENT_RECEIPT'
            ? 'good'
            : f.freshness === 'STALE'
              ? 'warn'
              : 'neutral';
        const showFull = expandedIds === f.edge_id;

        return (
          <Card
            key={f.edge_id}
            elevated={isSelected}
            accent={isSelected ? 'good' : tone === 'warn' ? 'warn' : undefined}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: metrics.sectionSize + 1,
                    fontWeight: '800',
                  }}
                >
                  Facility #{shortId(f.facility_id)}
                </Text>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontSize: metrics.smallSize,
                  }}
                >
                  Edge #{shortId(f.edge_id)} · Seq #{f.last_sequence ?? 0} ·{' '}
                  {relativeTime(f.last_received_at)}
                </Text>
              </View>
              <Badge
                label={f.freshness === 'RECENT_RECEIPT' ? 'FRESH' : f.freshness}
                tone={tone}
                pulse={f.freshness === 'RECENT_RECEIPT'}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Badge
                label={f.enabled ? 'ENROLLED' : 'DISABLED'}
                tone={f.enabled ? 'good' : 'bad'}
              />
              {isSelected && <Badge label="ACTIVE SITE" tone="accent" />}
            </View>

            {showFull && (
              <View style={{ marginTop: 2 }}>
                <KeyValueRow label="Facility UUID" value={f.facility_id} />
                <KeyValueRow label="Edge UUID" value={f.edge_id} />
                <KeyValueRow
                  label="Last cloud receipt"
                  value={f.last_received_at ?? 'None'}
                  last
                />
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title={isSelected ? 'Active Site' : 'Select Site'}
                  variant={isSelected ? 'secondary' : 'primary'}
                  disabled={isSelected}
                  onPress={() => setEdge(f.edge_id)}
                />
              </View>
              <Button
                title={showFull ? 'Hide IDs' : 'IDs'}
                variant="secondary"
                onPress={() => setExpandedIds(showFull ? null : f.edge_id)}
              />
            </View>
          </Card>
        );
      })}
    </Page>
  );
}
