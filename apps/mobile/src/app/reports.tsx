import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { FieldReportHistory } from '@gridforge/api-client';
import { randomUUID } from 'expo-crypto';
import { client, storageOwner } from '../api';
import { useSession } from '../session';
import { useTheme } from '../theme';
import type { PendingReport } from '../reports/outbox';
import { synchronizeReports } from '../reports/sync';
import {
  clearSynced,
  listReports,
  markReport,
  saveReport,
} from '../reports/storage';
import {
  Badge,
  Button,
  Card,
  KeyValueRow,
  MetricTile,
  Page,
  SectionTitle,
  SegmentedControl,
} from '../components/ui';

const QUICK_TEMPLATES = [
  'SIMULATED check: Glycol chiller header temp nominal at 4.2 C.',
  'SIMULATED check: Oil-free compressor tank pressure ready for peak trim.',
  'SIMULATED check: UHT pasteurizer & aseptic filler confirmed locked CRITICAL.',
  'SIMULATED check: Cold-room door seals inspected before shift peak.',
] as const;

export default function Reports() {
  const { session, edge, run, busy } = useSession();
  const { colors, metrics } = useTheme();
  const [tab, setTab] = useState<'local' | 'cloud'>('local');
  const [received, setReceived] = useState<FieldReportHistory | null>(null);
  const [reports, setReports] = useState<PendingReport[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    setReceived(null);
  }, [edge]);

  const owner = session ? storageOwner(session.identity.id) : '';
  async function reload() {
    setReports(await listReports(owner));
  }
  useEffect(() => {
    void run(reload);
  }, [owner]); // eslint-disable-line react-hooks/exhaustive-deps

  async function sync() {
    if (!session) return;
    try {
      await synchronizeReports(
        await listReports(owner),
        owner,
        client(session.token).report,
        markReport,
      );
    } finally {
      await reload();
    }
  }

  const pendingCount = reports.filter((r) => r.state === 'PENDING').length;
  const syncedCount = reports.filter((r) => r.state === 'SYNCED').length;
  const conflictCount = reports.filter((r) => r.state === 'CONFLICT').length;

  return (
    <Page
      title="Field Reports"
      subtitle="Record offline floor observations in device SQLite and synchronize idempotently to the cloud portal."
    >
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <MetricTile
          label="Pending"
          value={String(pendingCount)}
          sub="Offline queue"
          tone={pendingCount > 0 ? 'warn' : 'good'}
        />
        <MetricTile
          label="Synced"
          value={String(syncedCount)}
          sub="Acknowledged"
          tone="good"
        />
        <MetricTile
          label="Conflicts"
          value={String(conflictCount)}
          sub="Review needed"
          tone={conflictCount > 0 ? 'bad' : 'neutral'}
        />
      </View>

      <SegmentedControl
        options={[
          { value: 'local', label: `Compose & Queue (${reports.length})` },
          { value: 'cloud', label: 'Cloud History' },
        ]}
        value={tab}
        onChange={(next) => {
          setTab(next);
          if (next === 'cloud' && edge && session && !received) {
            void run(async () => {
              setReceived(await client(session.token).reports(edge));
            });
          }
        }}
      />

      {tab === 'local' ? (
        <>
          <Card elevated accent="accent">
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
                  fontSize: metrics.sectionSize,
                  fontWeight: '800',
                }}
              >
                New Floor Observation
              </Text>
              <Badge
                label={
                  edge ? `EDGE ${edge.slice(0, 6).toUpperCase()}` : 'NO SITE'
                }
                tone={edge ? 'accent' : 'warn'}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {QUICK_TEMPLATES.map((tpl, idx) => (
                <Pressable
                  key={tpl}
                  onPress={() => setText(tpl)}
                  style={({ pressed }) => ({
                    paddingHorizontal: 11,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: colors.surfaceAlt,
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: metrics.smallSize - 0.5,
                      fontWeight: '600',
                    }}
                  >
                    {
                      [
                        'Chiller check',
                        'Compressor check',
                        'Critical locks',
                        'Cold-room seals',
                      ][idx]
                    }
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <TextInput
              accessibilityLabel="Field observation"
              placeholder="Write a plant floor inspection or equipment note…"
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={2000}
              style={{
                backgroundColor: colors.inputBg,
                color: colors.text,
                padding: 13,
                borderRadius: metrics.radius - 4,
                borderColor: colors.inputBorder,
                borderWidth: 1,
                minHeight: 104,
                textAlignVertical: 'top',
                fontSize: metrics.bodySize,
              }}
              value={text}
              onChangeText={setText}
            />

            <Button
              title="Save Offline to Device Queue"
              disabled={busy || !edge || !text.trim()}
              onPress={() =>
                void run(async () => {
                  await saveReport({
                    requestId: randomUUID(),
                    userId: owner,
                    facilityId: edge,
                    text: text.trim(),
                    state: 'PENDING',
                  });
                  setText('');
                  await reload();
                })
              }
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title={`Sync Pending (${pendingCount})`}
                  variant="secondary"
                  disabled={busy || pendingCount === 0}
                  onPress={() => void run(sync)}
                />
              </View>
              {syncedCount > 0 && (
                <Button
                  title="Clear Synced"
                  variant="secondary"
                  disabled={busy}
                  onPress={() =>
                    void run(async () => {
                      await clearSynced(owner);
                      await reload();
                    })
                  }
                />
              )}
            </View>
          </Card>

          <SectionTitle title="Device Queue (SQLite)" />

          {!reports.length && (
            <Card>
              <Text
                style={{ color: colors.textMuted, fontSize: metrics.bodySize }}
              >
                No offline reports queued for this account yet.
              </Text>
            </Card>
          )}

          {reports.map((r) => (
            <Card
              key={r.requestId}
              accent={
                r.state === 'CONFLICT'
                  ? 'bad'
                  : r.state === 'SYNCED'
                    ? 'good'
                    : 'warn'
              }
            >
              <Badge
                label={r.state}
                tone={
                  r.state === 'CONFLICT'
                    ? 'bad'
                    : r.state === 'SYNCED'
                      ? 'good'
                      : 'warn'
                }
              />
              <Text
                selectable
                style={{
                  color: colors.text,
                  fontSize: metrics.bodySize,
                  lineHeight: metrics.lineHeight,
                }}
              >
                {r.text}
              </Text>
              <KeyValueRow label="Request UUID" value={r.requestId} last />
              {r.state === 'CONFLICT' && (
                <Text
                  style={{ color: colors.bad, fontSize: metrics.smallSize }}
                >
                  Conflicting replay retained for review; will not auto-retry.
                </Text>
              )}
            </Card>
          ))}
        </>
      ) : (
        <>
          <Button
            title={
              busy ? 'Fetching cloud reports…' : 'Refresh cloud report history'
            }
            disabled={busy || !edge}
            onPress={() =>
              void run(async () => {
                if (session && edge)
                  setReceived(await client(session.token).reports(edge));
              })
            }
          />

          {received?.edge_id === edge &&
            received.reports.map((report) => (
              <Card key={report.request_id} accent="good">
                <Badge label="SYNCHRONIZED IN CLOUD" tone="good" />
                <Text
                  selectable
                  style={{
                    color: colors.text,
                    fontSize: metrics.bodySize,
                    lineHeight: metrics.lineHeight,
                  }}
                >
                  {report.text}
                </Text>
                <KeyValueRow
                  label="Cloud receipt"
                  value={report.received_at}
                  last
                />
              </Card>
            ))}

          {received?.edge_id === edge && received.reports.length === 0 && (
            <Card>
              <Text
                style={{ color: colors.textMuted, fontSize: metrics.bodySize }}
              >
                No synchronized field reports recorded yet for this site.
              </Text>
            </Card>
          )}
        </>
      )}
    </Page>
  );
}
