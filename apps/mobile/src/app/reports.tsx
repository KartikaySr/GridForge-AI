import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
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
import { Badge, Button, Card, KeyValueRow, Page } from '../components/ui';

export default function Reports() {
  const { session, edge, run, busy } = useSession();
  const { colors, metrics } = useTheme();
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

  return (
    <Page
      title="Field reports"
      subtitle="Synthetic floor observations persist offline in SQLite and synchronize idempotently with UUID replay protection."
    >
      <Card accent="accent">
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
            New Field Observation
          </Text>
          <Badge
            label={`${pendingCount} PENDING`}
            tone={pendingCount > 0 ? 'warn' : 'good'}
          />
        </View>
        <KeyValueRow
          label="Selected edge"
          value={edge || 'Select a facility first'}
        />
        <TextInput
          accessibilityLabel="Field observation"
          placeholder="Describe machine status, cold-chain check, or inspection note…"
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={2000}
          style={{
            backgroundColor: colors.inputBg,
            color: colors.text,
            padding: 13,
            borderRadius: metrics.radius - 3,
            borderColor: colors.inputBorder,
            borderWidth: 1,
            minHeight: 110,
            textAlignVertical: 'top',
            fontSize: metrics.bodySize,
          }}
          value={text}
          onChangeText={setText}
        />
        <Button
          title="Save offline on this device"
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
        <Button
          title="Synchronize pending reports"
          variant="secondary"
          disabled={busy || pendingCount === 0}
          onPress={() => void run(sync)}
        />
        <Button
          title="Load cloud report history"
          variant="secondary"
          disabled={busy || !edge}
          onPress={() =>
            void run(async () => {
              if (session)
                setReceived(await client(session.token).reports(edge));
            })
          }
        />
        {reports.some((r) => r.state === 'SYNCED') && (
          <Button
            title="Clear synced local copies"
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
      </Card>

      {received?.edge_id === edge &&
        received.reports.map((report) => (
          <Card key={report.request_id} accent="good">
            <Badge label="RECEIVED IN CLOUD" tone="good" />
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
            <KeyValueRow label="Received at" value={report.received_at} />
          </Card>
        ))}

      {received?.edge_id === edge && received.reports.length === 0 && (
        <Card>
          <Text
            style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
          >
            No synchronized field reports yet for this facility.
          </Text>
        </Card>
      )}

      {!reports.length && (
        <Card>
          <Text
            style={{ color: colors.textMuted, fontSize: metrics.smallSize }}
          >
            No local offline reports queued for this account.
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
          <KeyValueRow label="Edge ID" value={r.facilityId} />
          <KeyValueRow label="Request UUID" value={r.requestId} />
          {r.state === 'CONFLICT' && (
            <Text style={{ color: colors.bad, fontSize: metrics.smallSize }}>
              Conflicting replay retained for administrator review; will not
              retry automatically.
            </Text>
          )}
        </Card>
      ))}
    </Page>
  );
}
