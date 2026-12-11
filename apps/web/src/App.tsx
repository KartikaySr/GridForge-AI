import { FieldReports } from './components/FieldReports';
import { Evidence } from './components/Evidence';
import { MentorReviewModal } from './components/MentorReview';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Brain,
  Building2,
  ChevronDown,
  ClipboardList,
  Cpu,
  Database,
  DollarSign,
  Eye,
  EyeOff,
  Gauge,
  LogOut,
  Moon,
  PlayCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Zap,
} from 'lucide-react';
import type {
  PortalHistory,
  PortalIdentity,
  Portfolio,
} from '@gridforge/api-client';
import { api, ApiError } from './api';

const streams = [
  {
    id: 'telemetry',
    label: 'Telemetry',
    desc: 'Validated 1 Hz active-power measurements synchronized from plant edge outboxes.',
    icon: Gauge,
  },
  {
    id: 'registry',
    label: 'Assets & configuration',
    desc: 'Production lines, monitored machines, load limits, flexibility headroom, and food-safety locks.',
    icon: Cpu,
  },
  {
    id: 'intelligence',
    label: 'Forecasts & risk',
    desc: 'Rolling-mean demand projections, threshold breaches, and quality-gated UNKNOWN states.',
    icon: Activity,
  },
  {
    id: 'optimization',
    label: 'Proposals',
    desc: 'Constraint evaluations, soft penalty ordering, and bounded curtailment proposals.',
    icon: SlidersHorizontal,
  },
  {
    id: 'dispatch',
    label: 'Dispatch history',
    desc: 'Human-approved simulated command transitions, acknowledgements, and completions.',
    icon: Send,
  },
  {
    id: 'finance',
    label: 'Verification & savings',
    desc: 'Execution & rebound window measurements and Decimal-verified simulated energy value.',
    icon: DollarSign,
  },
  {
    id: 'ai',
    label: 'Advisory audit',
    desc: 'Metadata audit trail of Copilot SOP citations and SELECT-only analytics runs.',
    icon: Brain,
  },
  {
    id: 'reports',
    label: 'Field reports',
    desc: 'Offline-queued floor inspections synchronized from the Android & iOS companion.',
    icon: ClipboardList,
  },
] as const;

type StreamId = (typeof streams)[number]['id'];

function scalar(value: unknown): string {
  return ['string', 'number', 'boolean'].includes(typeof value)
    ? String(value)
    : '—';
}

function readTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem('gridforge.web.theme.v1') === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function App() {
  const [user, setUser] = useState<PortalIdentity | null>(null);
  const [checking, setChecking] = useState(true);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [history, setHistory] = useState<PortalHistory | null>(null);
  const [edge, setEdge] = useState('');
  const [stream, setStream] = useState<StreamId>('telemetry');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [clock, setClock] = useState(Date.now);
  const [reportRevision, setReportRevision] = useState(0);
  const [live, setLive] = useState(true);
  const [mentorReviewOpen, setMentorReviewOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);
  const [showPassword, setShowPassword] = useState(false);
  const [filterText, setFilterText] = useState('');
  const generation = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('gridforge.web.theme.v1', theme);
    } catch {
      // Ignore unavailable storage.
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const clear = useCallback(() => {
    generation.current++;
    setUser(null);
    setPortfolio(null);
    setHistory(null);
    setEdge('');
  }, []);

  const failure = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        clear();
        setNotice('Your session ended. Sign in again.');
      } else {
        if (error instanceof ApiError && [403, 404].includes(error.status)) {
          generation.current++;
          setHistory(null);
          setPortfolio(null);
          setEdge('');
        }
        setNotice(
          'Connection unavailable or access changed. Refresh to retry; displayed records are historical.',
        );
      }
    },
    [clear],
  );

  useEffect(() => {
    let active = true;
    void api
      .me()
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (user && Date.parse(user.expires_at) <= clock) {
      clear();
      setNotice('Your session ended. Sign in again.');
    }
  }, [user, clock, clear]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void api
      .portfolio()
      .then((p) => {
        if (active) {
          setPortfolio(p);
          setEdge(p.facilities[0]?.edge_id ?? '');
        }
      })
      .catch((error) => {
        if (active) failure(error);
      });
    return () => {
      active = false;
    };
  }, [user, failure]);

  useEffect(() => {
    const key = ++generation.current;
    setHistory(null);
    if (!user || !edge || stream === 'reports') return;
    let active = true;
    void api
      .history(edge, stream)
      .then((h) => {
        if (active && generation.current === key) setHistory(h);
      })
      .catch((e) => {
        if (active && generation.current === key) failure(e);
      });
    return () => {
      active = false;
    };
  }, [user, edge, stream, failure]);

  async function refresh(before: number | null = null) {
    const key = ++generation.current;
    setBusy(true);
    setNotice('');
    try {
      const p = await api.portfolio();
      const h =
        edge && stream !== 'reports'
          ? await api.history(edge, stream, before)
          : null;
      if (generation.current === key) {
        setPortfolio(p);
        setHistory(h);
        setReportRevision((value) => value + 1);
        if (!edge) setEdge(p.facilities[0]?.edge_id ?? '');
      }
    } catch (e) {
      if (generation.current === key) failure(e);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!live || !user) return;
    const timer = setInterval(() => {
      if (!busy && document.visibilityState === 'visible') void refresh();
    }, 2000);
    return () => clearInterval(timer);
    // Refresh closes over the current selection; restart when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, user, edge, stream, busy]);

  const selected = portfolio?.facilities.find((f) => f.edge_id === edge);
  const receiptAge = selected?.last_received_at
    ? clock - Date.parse(selected.last_received_at)
    : Infinity;
  const freshness =
    receiptAge >= 0 && receiptAge <= 30000
      ? 'Recent receipt'
      : selected?.last_received_at
        ? 'Stale receipt'
        : 'No received data';

  const activeStreamMeta = streams.find((s) => s.id === stream) ?? streams[0];

  const filteredEvents = useMemo(() => {
    const events = history?.events ?? [];
    const query = filterText.trim().toLowerCase();
    if (!query) return events;
    return events.filter(
      (ev) =>
        ev.event_type.toLowerCase().includes(query) ||
        JSON.stringify(ev.body).toLowerCase().includes(query),
    );
  }, [history, filterText]);

  if (!user)
    return (
      <div className="loginShell">
        <section className="loginStory">
          <div className="loginStoryTop">
            <div className="brand">
              <span className="brandMark" aria-hidden="true">
                <Zap size={18} />
              </span>
              <span>
                GRIDFORGE <b>AI</b>
              </span>
            </div>
            <button
              type="button"
              className="secondary"
              aria-label="Toggle color theme"
              onClick={toggleTheme}
              style={{
                background: 'rgba(255,255,255,0.08)',
                color: '#eef6fc',
                borderColor: 'rgba(255,255,255,0.18)',
                padding: '8px 13px',
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div>
            <p className="eyebrow">ENTERPRISE ENERGY INTELLIGENCE PORTAL</p>
            <h1>
              One view.
              <br />
              Every energy
              <br />
              <em>decision.</em>
            </h1>
            <p className="loginLead">
              Follow verifiable evidence from 1 Hz factory telemetry through
              hard-constrained curtailment proposals, human approval, and
              rebound-verified simulation outcomes — all tenant-isolated with
              PostgreSQL Row-Level Security.
            </p>

            <div className="pillarGrid">
              <div className="pillarCard">
                <strong>14-Step Safety Chain</strong>
                <span>
                  Models advise only; hard constraints &amp; human operators
                  remain authoritative.
                </span>
              </div>
              <div className="pillarCard">
                <strong>1.8 MW FMCG Plant</strong>
                <span>
                  8 machines across 3 lines with food-safety CRITICAL locks
                  &amp; 8-role RBAC.
                </span>
              </div>
              <div className="pillarCard">
                <strong>Three-Client Sync</strong>
                <span>
                  Desktop Edge, Read-Only Web Portal, and Android/iOS Offline
                  Companion.
                </span>
              </div>
            </div>

            <div className="mentorHeroCard">
              <div>
                <p className="eyebrow" style={{ marginBottom: 4 }}>
                  INTERACTIVE ARCHITECTURAL VIDEO · ~3 MIN
                </p>
                <h2>Mentor Mode Walkthrough</h2>
                <p>
                  Watch all 9 animated architecture chapters with automated
                  voice narration, live captions, and interactive chapter
                  scrubbing.
                </p>
              </div>
              <button
                type="button"
                className="mentorReviewBtn"
                onClick={() => setMentorReviewOpen(true)}
                style={{ padding: '12px 18px' }}
              >
                <PlayCircle size={18} />
                Start Mentor Mode
              </button>
            </div>
          </div>

          <div className="trust">
            <ShieldCheck size={17} /> Read-only enterprise access · PostgreSQL
            RLS · Simulation mode
          </div>
        </section>

        <div className="loginCardWrap">
          <main className="loginCard">
            <div className="loginCardHeader">
              <div>
                <p className="eyebrow">WELCOME BACK</p>
                <h2>Sign in to your workspace</h2>
              </div>
              <span className="pill liveDemoPill">
                <span className="liveDot" />
                LIVE DEMO
              </span>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>
              Use your provisioned web portal account. Desktop credentials are
              managed separately.
            </p>
            {checking ? (
              <p role="status">Checking session…</p>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const data = new FormData(form);
                  setBusy(true);
                  setNotice('');
                  try {
                    setUser(
                      await api.login(
                        String(data.get('username')).trim(),
                        String(data.get('password')),
                      ),
                    );
                    form.reset();
                  } catch {
                    setNotice(
                      'Sign-in unavailable. Check your credentials or try again shortly.',
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <div className="fieldGroup">
                  <label htmlFor="portal-username">Username</label>
                  <input
                    id="portal-username"
                    name="username"
                    type="text"
                    placeholder="e.g. ProjectMemo"
                    autoComplete="username"
                    required
                    maxLength={64}
                  />
                </div>
                <div className="fieldGroup">
                  <label htmlFor="portal-password">
                    <span>Password</span>
                    <button
                      type="button"
                      className="textLink"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </label>
                  <input
                    id="portal-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your account password"
                    autoComplete="current-password"
                    required
                    minLength={8}
                    maxLength={128}
                  />
                </div>
                <button disabled={busy}>
                  Enter workspace <ArrowRight size={17} />
                </button>
              </form>
            )}
            <p role="status" className="notice">
              {notice}
            </p>
            <small className="muted">
              No public registration. Ask your administrator for facility
              access.
            </small>

            <details className="roleHints">
              <summary className="roleHintsTitle">
                Demo workspace roles &amp; local credentials
              </summary>
              <div className="roleChipRow" style={{ marginTop: 8 }}>
                <span className="roleChip">ProjectMemo</span>
                <span className="roleChip">founder.admin</span>
                <span className="roleChip">plant.manager</span>
                <span className="roleChip">energy.lead</span>
                <span className="roleChip">ops.analyst</span>
                <span className="roleChip">exec.viewer</span>
              </div>
              <small className="muted">
                Unified credentials are loaded from your local{' '}
                <span className="mono">.env.local</span> or session{' '}
                <span className="mono">login.json</span>.
              </small>
            </details>
          </main>
        </div>

        <MentorReviewModal
          open={mentorReviewOpen}
          onClose={() => setMentorReviewOpen(false)}
        />
      </div>
    );

  return (
    <div className="portal">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <aside>
        <div className="brand">
          <span className="brandMark" aria-hidden="true">
            <Zap size={18} />
          </span>
          <span>
            GRIDFORGE <b>AI</b>
          </span>
        </div>
        <p className="eyebrow">ENTERPRISE EVIDENCE</p>
        <nav aria-label="Evidence streams">
          {streams.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={stream === item.id ? 'active' : ''}
                aria-current={stream === item.id ? 'page' : undefined}
                onClick={() => {
                  setStream(item.id);
                  setFilterText('');
                  setNotice('');
                }}
              >
                <span className="navBtnLeft">
                  <Icon size={16} />
                  {item.label}
                </span>
                <ArrowRight size={14} />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="mentorReviewBtn"
          onClick={() => setMentorReviewOpen(true)}
          style={{ width: '100%', padding: '11px 14px' }}
        >
          <PlayCircle size={17} />
          Mentor Mode Video
        </button>

        <div className="asideFoot">
          <ShieldCheck size={18} />
          <p>
            Simulation environment
            <br />
            <small>
              Read-only cloud visibility. Dispatch stays at the edge.
            </small>
          </p>
        </div>
      </aside>

      <div className="mainColumn">
        <header>
          <span style={{ fontWeight: 600, fontSize: 14 }}>
            Enterprise Portfolio{' '}
            <span className="muted">/ {activeStreamMeta.label}</span>
          </span>
          <div className="headerRight">
            <button
              type="button"
              className="mentorReviewBtn"
              onClick={() => setMentorReviewOpen(true)}
            >
              <PlayCircle size={16} />
              Mentor Mode
            </button>
            <button
              type="button"
              className="iconButton"
              aria-label="Toggle color theme"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <span className="pill liveDemoPill">
              <span className="liveDot" />
              LIVE DEMO
            </span>
            <span className="userBadge">{user.username}</span>
            <button
              className="iconButton"
              aria-label="Sign out"
              onClick={async () => {
                setBusy(true);
                try {
                  await api.logout();
                  clear();
                  setNotice('Signed out.');
                } catch {
                  setNotice(
                    'Sign-out could not be confirmed. Retry before leaving this device.',
                  );
                } finally {
                  setBusy(false);
                }
              }}
              disabled={busy}
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main id="content">
          <div className="pageTitle">
            <div>
              <p className="eyebrow">VISIBILITY WITH TRACEABILITY</p>
              <h1>{activeStreamMeta.label}</h1>
              <p>{activeStreamMeta.desc}</p>
            </div>
            <div className="pageTitleActions">
              <label className="liveToggle">
                <input
                  type="checkbox"
                  checked={live}
                  onChange={(event) => setLive(event.target.checked)}
                />
                Live Sync (2s)
              </label>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => void refresh()}
              >
                <RefreshCw size={15} /> Refresh newest
              </button>
            </div>
          </div>

          <div className="summaryGrid">
            <article>
              <div className="kpiTop">
                <span>Authorized Edges</span>
                <Building2 />
              </div>
              <strong>{portfolio?.facilities.length ?? '—'}</strong>
              <small>Up to {portfolio?.limit ?? 100} per portfolio</small>
            </article>
            <article>
              <div className="kpiTop">
                <span>Receipt Freshness</span>
                <Activity />
              </div>
              <strong>{freshness}</strong>
              <small>Cloud receipt age ≠ live plant health</small>
            </article>
            <article>
              <div className="kpiTop">
                <span>Visible Records</span>
                <Database />
              </div>
              <strong>
                {stream === 'reports' ? 'Mobile' : filteredEvents.length}
              </strong>
              <small>Bounded page · newest first</small>
            </article>
            <article>
              <div className="kpiTop">
                <span>Access Boundary</span>
                <ShieldCheck />
              </div>
              <strong>READ ONLY</strong>
              <small>PostgreSQL RLS · No remote OT write</small>
            </article>
          </div>

          <section className="evidence">
            <div className="evidenceHeader">
              <div className="evidenceControls">
                <div className="controlField">
                  <label htmlFor="facility">Facility / Edge Node</label>
                  <div className="selectWrap">
                    <select
                      id="facility"
                      value={edge}
                      onChange={(e) => setEdge(e.target.value)}
                    >
                      <option value="">Select an authorized facility</option>
                      {portfolio?.facilities.map((f) => (
                        <option key={f.edge_id} value={f.edge_id}>
                          {f.facility_id} · {f.edge_id.slice(0, 8)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </div>
                </div>
                {stream !== 'reports' && (
                  <div className="controlField">
                    <label htmlFor="event-filter">Filter stream records</label>
                    <input
                      id="event-filter"
                      type="search"
                      placeholder="Filter by asset ID, CRITICAL, BREACH, status…"
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <span
                className={`pill ${selected?.enabled === false ? 'bad' : 'muted'}`}
              >
                {selected?.enabled === false ? 'EDGE DISABLED' : 'READ ONLY'}
              </span>
            </div>

            {selected && (
              <div
                className="syncProofBar"
                aria-label="Cross-platform sync proof"
              >
                <div className="syncProofItem">
                  <span className="syncProofLabel">SYNCED FACILITY</span>
                  <strong className="mono">
                    #{selected.facility_id.slice(0, 8).toUpperCase()}
                  </strong>
                </div>
                <div className="syncProofItem">
                  <span className="syncProofLabel">EDGE NODE</span>
                  <strong className="mono">
                    #{selected.edge_id.slice(0, 8).toUpperCase()}
                  </strong>
                </div>
                <div className="syncProofItem">
                  <span className="syncProofLabel">CLOUD SEQUENCE</span>
                  <strong className="mono syncSeqValue">
                    Seq #{selected.last_sequence ?? 0}
                  </strong>
                </div>
                <div className="syncProofItem">
                  <span className="syncProofLabel">LAST RECEIPT</span>
                  <strong className="mono">
                    {selected.last_received_at
                      ? new Date(selected.last_received_at).toLocaleTimeString()
                      : 'Waiting…'}
                  </strong>
                </div>
                <span className="syncProofBadge">
                  <span className="liveDot" />
                  {live ? '3-PLATFORM SYNC ACTIVE' : 'MANUAL SNAPSHOT'}
                </span>
              </div>
            )}

            {selected && (
              <div className="scopeLine">
                <strong>Organization</strong>{' '}
                <span className="mono">{selected.org_id}</span> ·{' '}
                <strong>Last receipt</strong>{' '}
                <span className="mono">
                  {selected.last_received_at ?? 'none'}
                </span>
                <br />
                Portal snapshot{' '}
                <span className="mono">{portfolio?.observed_at}</span>. Source
                timestamps and quality flags are preserved in every record.
              </div>
            )}

            <p role="status" className="notice">
              {notice}
            </p>

            {portfolio?.facilities.length === 0 && (
              <div className="empty">
                <Building2 />
                <h2>No facilities assigned</h2>
                <p>
                  An administrator must grant membership to an enrolled
                  facility.
                </p>
              </div>
            )}

            {stream === 'reports' && (
              <FieldReports
                edge={edge}
                revision={reportRevision}
                onError={failure}
              />
            )}

            {stream !== 'reports' && edge && !history && !notice && (
              <p className="empty" role="status">
                Loading received history…
              </p>
            )}

            {history?.events.length === 0 && (
              <div className="empty">
                <Database />
                <h2>No synchronized records yet</h2>
                <p>
                  Start the desktop simulation (`npm run demo:triangle:fmcg`) to
                  populate this stream.
                </p>
              </div>
            )}

            {history &&
              history.events.length > 0 &&
              filteredEvents.length === 0 && (
                <div className="empty">
                  <p>No records match &ldquo;{filterText}&rdquo;.</p>
                </div>
              )}

            {filteredEvents.map((event) => {
              const raw = JSON.stringify(event.body);
              const severity =
                raw.includes('CRITICAL') ||
                raw.includes('BREACH') ||
                raw.includes('"BAD"') ||
                raw.includes('FAILED')
                  ? 'critical'
                  : raw.includes('UNKNOWN') || raw.includes('INFEASIBLE')
                    ? 'warn'
                    : '';
              return (
                <article
                  className={`eventCard ${severity}`}
                  key={event.event_id}
                >
                  <div className="eventHeading">
                    <h2>{event.event_type}</h2>
                    <span className="pill accent">#{event.sequence}</span>
                  </div>
                  <Evidence event={event} />
                  <p className="timestamps">
                    Source: {scalar(event.body.occurred_at)} · Received:{' '}
                    {event.received_at}
                  </p>
                  <details>
                    <summary>
                      Inspect raw event evidence &amp; identifiers
                    </summary>
                    <pre>{JSON.stringify(event.body, null, 2)}</pre>
                  </details>
                </article>
              );
            })}

            {history?.next_before && (
              <button
                className="secondary"
                disabled={busy}
                onClick={() => {
                  setLive(false);
                  void refresh(history.next_before);
                }}
              >
                Load older records
              </button>
            )}
          </section>

          <footer>
            Prototype visibility only. Local production reports and incident
            workflow records are not synchronized. Financial values remain
            synthetic; no physical control or utility settlement.
          </footer>
        </main>
      </div>

      <MentorReviewModal
        open={mentorReviewOpen}
        onClose={() => setMentorReviewOpen(false)}
      />
    </div>
  );
}
