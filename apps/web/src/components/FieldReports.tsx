import { useEffect, useState } from 'react';
import type { FieldReportHistory } from '@gridforge/api-client';
import { api } from '../api';

export function FieldReports({
  edge,
  revision,
  onError,
}: {
  edge: string;
  revision: number;
  onError: (error: unknown) => void;
}) {
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<FieldReportHistory | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setFailed(false);
    if (edge)
      void api
        .reports(edge)
        .then((value) => {
          if (active) setData(value);
        })
        .catch((error) => {
          if (active) {
            setFailed(true);
            onError(error);
          }
        });
    return () => {
      active = false;
    };
  }, [edge, revision, onError]);

  if (!edge)
    return (
      <div className="empty">
        <p>Select a facility to see your synchronized field reports.</p>
      </div>
    );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p className="muted">
        Your latest 100 field observations across mobile sessions. These are
        operator notes synchronized idempotently via UUID.
      </p>
      {!data && !failed && (
        <p className="empty" role="status">
          Loading reports…
        </p>
      )}
      {data?.reports.length === 0 && (
        <div className="empty">
          <p>No synchronized field reports yet.</p>
        </div>
      )}
      {data?.reports.map((report) => (
        <article className="eventCard" key={report.request_id}>
          <div className="eventHeading">
            <h2>Field observation</h2>
            <span className="pill">SYNCHRONIZED</span>
          </div>
          <p style={{ margin: 0 }}>{report.text}</p>
          <p className="timestamps">
            Received {report.received_at} · Request {report.request_id}
          </p>
        </article>
      ))}
    </div>
  );
}
