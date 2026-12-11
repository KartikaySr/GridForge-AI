import type { PortalHistory } from '@gridforge/api-client';
import { MachineIcon3D } from './MachineIcon3D';

type Event = PortalHistory['events'][number];

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asNum(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function Evidence({ event }: { event: Event }) {
  const payload = object(event.body.payload);
  const entity = object(payload.entity);
  const data = {
    ...event.body,
    ...payload,
    ...entity,
    ...object(payload.proposal),
  };

  const fields = [
    'amount',
    'currency',
    'net_energy_value',
    'net_energy_kwh',
    'rebound_kwh',
    'measured_reduction_kw',
    'expected_reduction_kw',
    'forecast_peak_kw',
    'required_reduction_kw',
    'name',
    'kind',
    'asset_id',
    'enabled',
    'criticality',
    'flexible',
    'rated_kw',
    'min_load_kw',
    'max_load_kw',
    'max_reduction_kw',
    'status',
    'quality',
    'value',
    'unit',
    'model_version',
    'threshold_kw',
    'predicted_peak_kw',
    'from_state',
    'to_state',
    'revision',
    'command_id',
    'resource_id',
    'correlation_id',
    'actor',
  ];

  const values = Array.isArray(payload.values)
    ? payload.values.map(object)
    : [];

  const isAsset = data.kind === 'asset';
  const ratedKw = asNum(data.rated_kw);
  const flexKw = asNum(data.max_reduction_kw);
  const predictedPeak =
    asNum(data.predicted_peak_kw) ?? asNum(data.forecast_peak_kw);
  const thresholdKw = asNum(data.threshold_kw);
  const hasTransition =
    typeof data.from_state === 'string' && typeof data.to_state === 'string';
  const hasVerifiedMoney =
    data.net_energy_value !== undefined &&
    data.net_energy_value !== null &&
    typeof data.currency === 'string';

  return (
    <>
      {isAsset && ratedKw !== null && (
        <div className="evidenceBanner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <MachineIcon3D
              assetId={String(data.id ?? '')}
              label={String(data.name ?? '')}
              critical={data.criticality === 'CRITICAL'}
              size={58}
            />
            <div>
              <div className="evidenceBigVal">{ratedKw.toFixed(0)} kW</div>
              <small className="muted">
                {String(data.name ?? data.id ?? 'Asset')} ·{' '}
                {data.criticality === 'CRITICAL'
                  ? 'Food-safety / CRITICAL lock (0 kW curtailment)'
                  : data.flexible
                    ? `Eligible flexibility: up to ${flexKw ?? 0} kW`
                    : 'Fixed load'}
              </small>
            </div>
          </div>
          <span
            className={`pill ${data.criticality === 'CRITICAL' ? 'bad' : data.flexible ? '' : 'muted'}`}
          >
            {data.criticality === 'CRITICAL'
              ? 'CRITICAL · LOCKED'
              : data.flexible
                ? 'FLEXIBLE'
                : 'FIXED'}
          </span>
        </div>
      )}

      {!isAsset &&
        event.stream === 'telemetry' &&
        typeof data.asset_id === 'string' &&
        asNum(data.value) !== null && (
          <div className="evidenceBanner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <MachineIcon3D
                assetId={data.asset_id}
                label={String(data.name ?? '')}
                critical={
                  data.asset_id.includes('PAS') || data.asset_id.includes('FIL')
                }
                size={52}
              />
              <div>
                <div className="evidenceBigVal">
                  {asNum(data.value)!.toFixed(1)}{' '}
                  <span style={{ fontSize: 15, fontWeight: 600 }}>
                    {String(data.unit ?? 'kW')}
                  </span>
                </div>
                <small className="muted mono">
                  {data.asset_id} · {String(data.line_id ?? 'factory-line')}
                </small>
              </div>
            </div>
            <span className={`pill ${data.quality === 'BAD' ? 'bad' : ''}`}>
              {String(data.quality ?? 'GOOD')}
            </span>
          </div>
        )}

      {!isAsset && predictedPeak !== null && thresholdKw !== null && (
        <div
          className="evidenceBanner"
          style={{ flexDirection: 'column', alignItems: 'stretch' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div className="evidenceBigVal">
                {predictedPeak.toFixed(1)} kW{' '}
                <span
                  className="muted"
                  style={{ fontSize: 14, fontWeight: 600 }}
                >
                  / {thresholdKw.toFixed(0)} kW threshold
                </span>
              </div>
            </div>
            <span
              className={`pill ${predictedPeak > thresholdKw ? 'bad' : ''}`}
            >
              {predictedPeak > thresholdKw
                ? 'THRESHOLD BREACH'
                : 'WITHIN LIMIT'}
            </span>
          </div>
          <div className="evidenceBarTrack">
            <div
              className={`evidenceBarFill ${predictedPeak > thresholdKw ? 'bad' : ''}`}
              style={{
                width: `${Math.min(100, (predictedPeak / (thresholdKw * 1.25)) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {hasTransition && (
        <div className="evidenceBanner">
          <div>
            <small className="muted">State transition</small>
            <div className="evidenceBigVal" style={{ fontSize: 18 }}>
              {String(data.from_state)} → {String(data.to_state)}
            </div>
          </div>
          <span
            className={`pill ${data.to_state === 'FAILED' ? 'bad' : data.to_state === 'COMPLETED' ? '' : 'accent'}`}
          >
            {String(data.to_state)}
          </span>
        </div>
      )}

      {hasVerifiedMoney && (
        <div className="evidenceBanner">
          <div>
            <small className="muted">Verified simulated net energy value</small>
            <div className="evidenceBigVal">
              {String(data.net_energy_value)} {String(data.currency)}
            </div>
          </div>
          <span className="pill">SIMULATED · DECIMAL</span>
        </div>
      )}

      <div className="facts">
        {fields
          .filter((key) =>
            ['string', 'number', 'boolean'].includes(typeof data[key]),
          )
          .map((key) => (
            <div key={key}>
              <span>{key.replaceAll('_', ' ')}</span>
              <b>{String(data[key])}</b>
            </div>
          ))}
      </div>

      {typeof data.reason === 'string' && <p>{data.reason}</p>}

      {values.length > 0 && (
        <details>
          <summary>Forecast intervals ({values.length})</summary>
          <ul>
            {values.map((value, index) => (
              <li key={index} className="mono">
                {String(value.starts_at ?? 'Unknown time')} —{' '}
                {String(value.value_kw ?? 'Unavailable')} kW
              </li>
            ))}
          </ul>
        </details>
      )}

      {['finance', 'optimization'].includes(event.stream) &&
        Object.keys(payload).length === 0 && (
          <p role="note" className="evidenceNote">
            This synchronized event contains references only. Detailed{' '}
            {event.stream === 'finance'
              ? 'verification measurements and monetary values'
              : 'constraints and proposed adjustments'}{' '}
            are not available in this record. Inspect the linked resource in the
            desktop; no value is inferred here.
          </p>
        )}
    </>
  );
}
