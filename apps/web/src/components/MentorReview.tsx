import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import './MentorReview.css';

export interface WalkthroughChapter {
  id:
    | 'overview'
    | 'chain'
    | 'edge'
    | 'fmcg'
    | 'forecast-opt'
    | 'dispatch-finance'
    | 'rbac-audit'
    | 'ai-reporting'
    | 'sync-triangle';
  number: string;
  title: string;
  subtitle: string;
  durationSec: number;
  narration: string;
  highlights: readonly string[];
}

export const MENTOR_CHAPTERS: readonly WalkthroughChapter[] = [
  {
    id: 'overview',
    number: '01',
    title: 'What Is GridForge AI?',
    subtitle: 'Three-client industrial energy-intelligence platform',
    durationSec: 18,
    narration:
      'Welcome to GridForge AI, an edge-first industrial energy intelligence and flexibility platform. ' +
      'It connects three clients to one shared contract boundary: a local Desktop and Edge operational control plane, ' +
      'a read-only enterprise Web portal, and an Android and iOS field companion. ' +
      'Everything shown here runs strictly in Simulation mode, with zero physical equipment writes and zero fabricated savings.',
    highlights: [
      'Desktop / Edge: plant-local monitoring, constraints & authorized simulation',
      'Web Portal: read-only multi-facility evidence backed by PostgreSQL RLS',
      'Mobile Companion: offline-capable field observations & risk alerts',
      'Honest prototype boundary: SIMULATION mode only, never real OT control',
    ],
  },
  {
    id: 'chain',
    number: '02',
    title: 'The 14-Step Non-Negotiable Decision Chain',
    subtitle:
      'Deterministic safety gates — never ML or LLM directly to machines',
    durationSec: 19,
    narration:
      'Every decision in GridForge follows a strict fourteen-step chain: from telemetry ingestion, validation, and state, ' +
      'through forecasting, risk detection, hard constraints, optimization, and proposal, ' +
      'followed by explicit human authorization, simulated dispatch, acknowledgement, measured verification, simulated savings, and tamper-evident audit. ' +
      'Machine learning and AI models only advise. Hard engineering constraints and human operators remain authoritative.',
    highlights: [
      '14 traceable stages with correlation IDs and immutable outbox events',
      'Strict rule: NEVER ML/LLM directly to machines',
      'Stale or bad inputs fail closed instead of guessing',
      'Estimated savings and verified simulated savings are distinct states',
    ],
  },
  {
    id: 'edge',
    number: '03',
    title: 'Local-First Edge Architecture & Continuity',
    subtitle:
      'React 19 + Tauri Rust supervisor + Python modular monolith + SQLite WAL',
    durationSec: 20,
    narration:
      'At the factory floor, the React nineteen interface never touches databases or industrial protocols directly. ' +
      'A Rust Tauri supervisor launches the embedded Python three-point-twelve modular monolith and passes credentials only over a private standard-input pipe. ' +
      'Domain services persist telemetry, outboxes, and hash-chained audit logs into SQLite WAL with POSIX single-owner database locks, ' +
      'so the plant keeps running safely even when cloud connectivity drops.',
    highlights: [
      'UI talks only to fixed native Tauri IPC commands — never raw DB or OT',
      'Private stdin bootstrap credentials; zero hardcoded secrets or tenant IDs',
      'POSIX exclusive DB lease prevents split-brain duplicate runtimes',
      'Transactional outbox buffers events locally during cloud outages',
    ],
  },
  {
    id: 'fmcg',
    number: '04',
    title: 'BrightCrate FMCG Startup Plant (1.8 MW Simulation)',
    subtitle:
      '3 production lines, 8 machines & realistic food-safety interlocks',
    durationSec: 22,
    narration:
      'To demonstrate realistic industrial operations, GridForge includes the BrightCrate FMCG Labs startup factory profile: ' +
      'a one-point-eight megawatt beverage and dry-pack facility with three production lines and eight monitored machines. ' +
      'Five utility and buffer loads provide five hundred forty kilowatts of eligible curtailment. ' +
      'Meanwhile, the UHT Flash Pasteurizer and Aseptic Rotary Bottling Filler are locked as Critical food-safety equipment, ' +
      'and the Continuous Snack Baking Oven is blocked by runtime and downtime evidence gates.',
    highlights: [
      'Cold Chain & Utilities (670 kW): Cold Room, Glycol Chiller, Oil-Free Compressor',
      'Thermal Processing (815 kW): Homogenizer, Baking Oven (gated), UHT Pasteurizer (CRITICAL)',
      'High-Speed Packaging (315 kW): Flow-Wrap Cartoner, Aseptic Filler (CRITICAL)',
      'Food-safety critical machines can never be curtailed by optimization or dispatch',
    ],
  },
  {
    id: 'forecast-opt',
    number: '05',
    title: 'Quality-Gated Forecasting & Penalty-Ordered Optimization',
    subtitle:
      'Fail-closed telemetry quality + deterministic continuous curtailment',
    durationSec: 20,
    narration:
      'Forecasting uses a transparent five-minute rolling-mean baseline projecting demand thirty minutes ahead against the two-thousand-one-hundred-sixty kilowatt threshold. ' +
      'When bad or stale samples arrive, prediction immediately becomes Degraded and risk becomes Unknown. ' +
      'When valid demand spikes past the threshold, the constrained optimizer allocates reductions strictly by soft operational penalty: ' +
      'curtailing cold storage, glycol chilling, and compressed air before touching mixing or packaging.',
    highlights: [
      'BAD or STALE telemetry suppresses predictions and produces UNKNOWN risk',
      'Hard gates: NONCRITICAL, SIMULATED_CAPABILITY, LOAD_BOUNDS, RUNTIME_DOWNTIME_EVIDENCE',
      'Deterministic penalty ladder: Cold Room (10) -> Chiller (12) -> Air (14) -> Mixer (20) -> Cartoner (28)',
      'Every candidate evaluation and constraint reason is persisted and inspectable',
    ],
  },
  {
    id: 'dispatch-finance',
    number: '06',
    title: 'Human-Authorized Dispatch & Rebound Verification',
    subtitle:
      'Separate operator approval, 60s execution + 60s rebound & Decimal ledger',
    durationSec: 20,
    narration:
      'Optimization never dispatches automatically. A proposal expires quickly and requires a separate, role-authorized human approval. ' +
      'After approval, the simulator revalidates constraints, acknowledges the command, and executes the bounded load reduction. ' +
      'The finance engine then measures complete one-second telemetry across both the execution window and the post-dispatch rebound window using Decimal arithmetic, ' +
      'recording verified simulated energy value in INR or USD while honestly keeping demand-charge savings Incomplete.',
    highlights: [
      'State machine: PROPOSED -> AWAITING_APPROVAL -> APPROVED -> EXECUTING -> COMPLETED',
      'Execution window + rebound window must have 100% complete valid telemetry',
      'Decimal / NUMERIC financial math with explicit ESTIMATED vs VERIFIED separation',
      'Demand-charge savings stay INCOMPLETE without full utility billing-period rules',
    ],
  },
  {
    id: 'rbac-audit',
    number: '07',
    title: '8-Role RBAC, Separation of Duties & Hash-Chained Audit',
    subtitle: 'Server-enforced permissions across every plant persona',
    durationSec: 19,
    narration:
      'Security is enforced on the server, never by hiding UI buttons. ' +
      'BrightCrate FMCG Labs provisions all eight GridForge roles, from Org Admin, Facility Manager, and Energy Manager down to Shift Operator, OT Engineer, Analyst, and Viewer. ' +
      'Shift operators can request curtailment and investigate incidents, but are blocked from self-approving dispatch. ' +
      'OT engineers manage machine mappings and SOPs without tariff or dispatch approval rights, and every sensitive action is sealed in a SHA-256 hash-chained audit log.',
    highlights: [
      '8 server-enforced roles: ORG_ADMIN, FACILITY_MANAGER, ENERGY_MANAGER, OPERATOR, OT_ENGINEER, ANALYST, VIEWER, SUPER_ADMIN',
      'Separation of duties: shift.operator cannot self-approve dispatch',
      'controls.eng configures assets & SOPs without tariff or dispatch approval rights',
      'Append-only SHA-256 hash-chained audit trail with integrity verification',
    ],
  },
  {
    id: 'ai-reporting',
    number: '08',
    title: 'Grounded AI Copilot & Quality-Gated SEC Reports',
    subtitle:
      'Cited SOP retrieval, SELECT-only SQL analytics & local production SEC',
    durationSec: 18,
    narration:
      'The advisory AI Copilot answers operator questions strictly from ingested plant charters, curtailment SOPs, and decision evidence with exact chunk citations — and it holds zero dispatch authority. ' +
      'Analytics queries execute through a dedicated SELECT-only allowlisted view layer. ' +
      'Alongside AI, immutable local production reports calculate Specific Energy Consumption per good tonne and automatically withhold improvement claims whenever throughput or reject rates regress.',
    highlights: [
      '5 revisioned FMCG SOP & governance documents indexed with SHA-256 chunk digests',
      'SELECT-only allowlisted SQL analytics role prevents data mutation or OT writes',
      'Immutable LOCAL_ONLY production reports compute kWh per good tonne (SEC)',
      'PRODUCTION_REGRESSION gate blocks misleading efficiency claims',
    ],
  },
  {
    id: 'sync-triangle',
    number: '09',
    title: 'Edge-to-Cloud Sync, PostgreSQL RLS & Three-Client Triangle',
    subtitle:
      'One live simulation across Desktop, Web Portal, and Android Mobile',
    durationSec: 20,
    narration:
      'Finally, seven versioned domain outbox streams synchronize over authenticated HTTP to the central FastAPI receiver and PostgreSQL database. ' +
      'PostgreSQL Row-Level Security isolates every tenant and facility, while sequence and digest checks quarantine conflicts without overwriting evidence. ' +
      'The Web portal displays live synchronized history with explicit receipt freshness, and the Android and iOS mobile app stores offline field inspections in SQLite with idempotent UUID sync. ' +
      'Thank you for reviewing GridForge AI. You can replay any chapter or explore the live simulation now.',
    highlights: [
      '7 versioned streams: telemetry, registry, intelligence, optimization, dispatch, finance, AI',
      'PostgreSQL Row-Level Security (RLS) isolates web and mobile sessions per facility',
      'Edge enrollment credentials never authenticate browser or mobile users',
      'Android 10+ & iOS companion supports offline SQLite field notes with idempotent retry',
    ],
  },
];

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function selectPreferredVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (!english.length) return voices[0] ?? null;
  const preferredNames = [
    'Samantha',
    'Daniel',
    'Karen',
    'Google US English',
    'Natural',
    'Alex',
  ];
  for (const name of preferredNames) {
    const match = english.find((v) =>
      v.name.toLowerCase().includes(name.toLowerCase()),
    );
    if (match) return match;
  }
  return english[0] ?? null;
}

function ChapterVisual({
  chapterId,
  progress,
}: {
  chapterId: WalkthroughChapter['id'];
  progress: number;
}) {
  const activeStep = Math.min(13, Math.floor(progress * 14));

  if (chapterId === 'overview') {
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="GridForge AI three-client platform architecture diagram"
      >
        <defs>
          <linearGradient id="mrBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0f2238" />
          </linearGradient>
          <linearGradient id="mrTeal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14493b" />
            <stop offset="100%" stopColor="#0c2b23" />
          </linearGradient>
        </defs>
        <rect
          x="30"
          y="46"
          width="245"
          height="210"
          rx="14"
          fill="url(#mrBlue)"
          stroke="#74b9ff"
          strokeWidth="2"
        />
        <text x="52" y="80" fill="#74b9ff" fontSize="12" fontWeight="700">
          CLIENT 1 · OPERATIONAL EDGE
        </text>
        <text x="52" y="108" fill="#eef5fc" fontSize="20" fontWeight="700">
          Desktop / Edge
        </text>
        <text x="52" y="136" fill="#b7c7d8" fontSize="13">
          • 1 Hz Telemetry &amp; Validation
        </text>
        <text x="52" y="160" fill="#b7c7d8" fontSize="13">
          • Forecast, Risk &amp; Constraints
        </text>
        <text x="52" y="184" fill="#b7c7d8" fontSize="13">
          • Human-Authorized Simulation
        </text>
        <text x="52" y="208" fill="#72d8b0" fontSize="13" fontWeight="600">
          • Local SQLite WAL Continuity
        </text>
        <text x="52" y="236" fill="#ebc77c" fontSize="11" fontWeight="700">
          CONTROL AUTHORITY STAYS HERE
        </text>

        <rect
          x="320"
          y="46"
          width="240"
          height="210"
          rx="14"
          fill="url(#mrTeal)"
          stroke="#72d8b0"
          strokeWidth="2"
        />
        <text x="342" y="80" fill="#72d8b0" fontSize="12" fontWeight="700">
          SHARED CENTRAL TRUTH
        </text>
        <text x="342" y="108" fill="#eef5fc" fontSize="20" fontWeight="700">
          Cloud + Web Portal
        </text>
        <text x="342" y="136" fill="#c7ddd5" fontSize="13">
          • FastAPI Receiver + Portal API
        </text>
        <text x="342" y="160" fill="#c7ddd5" fontSize="13">
          • PostgreSQL + Row-Level Security
        </text>
        <text x="342" y="184" fill="#c7ddd5" fontSize="13">
          • 7 Synchronized Evidence Streams
        </text>
        <text x="342" y="208" fill="#74b9ff" fontSize="13" fontWeight="600">
          • Read-Only Enterprise Visibility
        </text>
        <text x="342" y="236" fill="#ebc77c" fontSize="11" fontWeight="700">
          NO REMOTE OT DISPATCH
        </text>

        <rect
          x="605"
          y="46"
          width="245"
          height="210"
          rx="14"
          fill="#1a2433"
          stroke="#ebc77c"
          strokeWidth="2"
        />
        <text x="627" y="80" fill="#ebc77c" fontSize="12" fontWeight="700">
          CLIENT 3 · FIELD COMPANION
        </text>
        <text x="627" y="108" fill="#eef5fc" fontSize="20" fontWeight="700">
          Android &amp; iOS App
        </text>
        <text x="627" y="136" fill="#b7c7d8" fontSize="13">
          • Facility &amp; Risk Alerts View
        </text>
        <text x="627" y="160" fill="#b7c7d8" fontSize="13">
          • Offline SQLite Field Reports
        </text>
        <text x="627" y="184" fill="#b7c7d8" fontSize="13">
          • Idempotent UUID Replay Sync
        </text>
        <text x="627" y="208" fill="#72d8b0" fontSize="13" fontWeight="600">
          • SecureStore Bearer Sessions
        </text>
        <text x="627" y="236" fill="#ebc77c" fontSize="11" fontWeight="700">
          ANDROID 10+ (MIN SDK 24)
        </text>

        <line
          x1="275"
          y1="150"
          x2="320"
          y2="150"
          stroke="#72d8b0"
          strokeWidth="3"
          strokeDasharray="6 4"
          className="mrPulseFlow"
        />
        <line
          x1="560"
          y1="150"
          x2="605"
          y2="150"
          stroke="#ebc77c"
          strokeWidth="3"
          strokeDasharray="6 4"
          className="mrPulseFlow"
        />
        <rect
          x="170"
          y="282"
          width="540"
          height="38"
          rx="8"
          fill="#111d2b"
          stroke="#2f4358"
        />
        <text
          x="440"
          y="306"
          textAnchor="middle"
          fill="#d7e4f2"
          fontSize="13"
          fontWeight="600"
        >
          Shared Versioned Contracts (OpenAPI + Typed Event Schemas) · Default
          Mode: SIMULATION
        </text>
      </svg>
    );
  }

  if (chapterId === 'chain') {
    const stages = [
      '1. Telemetry',
      '2. Validation',
      '3. State',
      '4. Forecast',
      '5. Risk',
      '6. Constraints',
      '7. Optimization',
      '8. Proposal',
      '9. Authorization',
      '10. Dispatch',
      '11. Ack',
      '12. Verification',
      '13. Savings',
      '14. Audit',
    ];
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Fourteen-step non-negotiable GridForge decision chain"
      >
        <text
          x="440"
          y="34"
          textAnchor="middle"
          fill="#ebc77c"
          fontSize="13"
          fontWeight="700"
        >
          NON-NEGOTIABLE CONTROL CHAIN · MODELS ADVISE, CONSTRAINTS &amp; HUMANS
          DECIDE
        </text>
        {stages.map((label, idx) => {
          const row = Math.floor(idx / 7);
          const col = idx % 7;
          const x = 32 + col * 119;
          const y = 66 + row * 102;
          const isCurrent = idx === activeStep;
          const isDone = idx < activeStep;
          const isHumanGate = idx === 8;
          return (
            <g key={label}>
              <rect
                x={x}
                y={y}
                width="106"
                height="58"
                rx="9"
                fill={
                  isCurrent
                    ? '#1c4a75'
                    : isHumanGate
                      ? '#382a12'
                      : isDone
                        ? '#12362d'
                        : '#121f2e'
                }
                stroke={
                  isCurrent
                    ? '#74b9ff'
                    : isHumanGate
                      ? '#ebc77c'
                      : isDone
                        ? '#72d8b0'
                        : '#2c3d4f'
                }
                strokeWidth={isCurrent || isHumanGate ? 2.4 : 1.3}
              />
              <text
                x={x + 53}
                y={y + 34}
                textAnchor="middle"
                fill={isCurrent ? '#ffffff' : '#dbe8f5'}
                fontSize="12"
                fontWeight={isCurrent || isHumanGate ? '700' : '600'}
              >
                {label}
              </text>
              {col < 6 && (
                <line
                  x1={x + 106}
                  y1={y + 29}
                  x2={x + 119}
                  y2={y + 29}
                  stroke={isDone ? '#72d8b0' : '#41576e'}
                  strokeWidth="2"
                />
              )}
            </g>
          );
        })}
        <rect
          x="130"
          y="264"
          width="620"
          height="46"
          rx="10"
          fill="#2c171b"
          stroke="#ff9292"
          strokeWidth="1.8"
        />
        <text
          x="440"
          y="292"
          textAnchor="middle"
          fill="#ffd6d6"
          fontSize="14"
          fontWeight="700"
        >
          PROHIBITED: ML / LLM ✕→ MACHINE · Step 9 Human Approval &amp; Step 6
          Hard Constraints Are Mandatory
        </text>
      </svg>
    );
  }

  if (chapterId === 'edge') {
    const layers = [
      {
        y: 32,
        title: 'React 19 + TypeScript UI (Tauri WebView)',
        detail: 'Zero direct DB or OT access · Fixed IPC calls only',
        color: '#74b9ff',
      },
      {
        y: 102,
        title: 'Rust Tauri Supervisor (Native Security Boundary)',
        detail:
          'Owns lifecycle · Passes random 64-hex token over private stdin pipe',
        color: '#ebc77c',
      },
      {
        y: 172,
        title: 'Python 3.12 FastAPI Modular Monolith (Loopback Runtime)',
        detail:
          'Telemetry, Registry, Forecasting, Optimization, Dispatch, Finance, AI, Reporting, Alerting',
        color: '#72d8b0',
      },
      {
        y: 242,
        title:
          'SQLite WAL + POSIX Exclusive Owner Lease + Transactional Outbox',
        detail:
          'Single-runtime ownership · Atomic event outboxes · Full offline plant continuity',
        color: '#a991ff',
      },
    ];
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Local-first edge runtime security layers"
      >
        {layers.map((layer, index) => (
          <g key={layer.title}>
            <rect
              x="90"
              y={layer.y}
              width="700"
              height="54"
              rx="10"
              fill="#121f2e"
              stroke={layer.color}
              strokeWidth="2"
            />
            <text
              x="114"
              y={layer.y + 23}
              fill={layer.color}
              fontSize="15"
              fontWeight="700"
            >
              {layer.title}
            </text>
            <text x="114" y={layer.y + 43} fill="#c4d3e3" fontSize="12.5">
              {layer.detail}
            </text>
            {index < layers.length - 1 && (
              <line
                x1="440"
                y1={layer.y + 54}
                x2="440"
                y2={layer.y + 70}
                stroke="#74b9ff"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
            )}
          </g>
        ))}
      </svg>
    );
  }

  if (chapterId === 'fmcg') {
    const machines = [
      {
        id: 'FMCG-CLD-01',
        name: 'Cold Room Evap',
        kw: '210 kW',
        tag: 'ELIGIBLE · P10',
        color: '#72d8b0',
      },
      {
        id: 'FMCG-CHL-01',
        name: 'Glycol Chiller',
        kw: '270 kW',
        tag: 'ELIGIBLE · P12',
        color: '#72d8b0',
      },
      {
        id: 'FMCG-CMP-01',
        name: 'Air Compressor',
        kw: '190 kW',
        tag: 'ELIGIBLE · P14',
        color: '#72d8b0',
      },
      {
        id: 'FMCG-MIX-01',
        name: 'Homogenizer',
        kw: '220 kW',
        tag: 'ELIGIBLE · P20',
        color: '#74b9ff',
      },
      {
        id: 'FMCG-PCK-01',
        name: 'Flow-Wrap Pack',
        kw: '150 kW',
        tag: 'ELIGIBLE · P28',
        color: '#74b9ff',
      },
      {
        id: 'FMCG-OVN-01',
        name: 'Baking Oven',
        kw: '310 kW',
        tag: 'BLOCKED · MIN_RUN',
        color: '#ebc77c',
      },
      {
        id: 'FMCG-PAS-01',
        name: 'UHT Pasteurizer',
        kw: '285 kW',
        tag: 'CRITICAL · LOCKED',
        color: '#ff9292',
      },
      {
        id: 'FMCG-FIL-01',
        name: 'Aseptic Filler',
        kw: '165 kW',
        tag: 'CRITICAL · LOCKED',
        color: '#ff9292',
      },
    ];
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="BrightCrate FMCG startup plant 8-machine simulation floor"
      >
        <text
          x="440"
          y="30"
          textAnchor="middle"
          fill="#eef5fc"
          fontSize="15"
          fontWeight="700"
        >
          BrightCrate FMCG Labs (SIMULATION) · 1,800 kW Rated · 540 kW Eligible
          Flexibility
        </text>
        {machines.map((m, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const x = 34 + col * 208;
          const y = 56 + row * 124;
          return (
            <g key={m.id}>
              <rect
                x={x}
                y={y}
                width="192"
                height="104"
                rx="10"
                fill="#121f2e"
                stroke={m.color}
                strokeWidth="2"
              />
              <text
                x={x + 14}
                y={y + 26}
                fill={m.color}
                fontSize="11.5"
                fontWeight="700"
              >
                {m.id}
              </text>
              <text
                x={x + 14}
                y={y + 50}
                fill="#eef5fc"
                fontSize="15"
                fontWeight="700"
              >
                {m.name}
              </text>
              <text x={x + 14} y={y + 72} fill="#b7c7d8" fontSize="13">
                Rated: {m.kw}
              </text>
              <text
                x={x + 14}
                y={y + 92}
                fill={m.color}
                fontSize="11"
                fontWeight="700"
              >
                {m.tag}
              </text>
            </g>
          );
        })}
        <text
          x="440"
          y="322"
          textAnchor="middle"
          fill="#a9bdd0"
          fontSize="12.5"
        >
          3 Production Lines: Cold Chain &amp; Utilities · Thermal Processing
          &amp; Baking · High-Speed Bottling &amp; Cartoning
        </text>
      </svg>
    );
  }

  if (chapterId === 'forecast-opt') {
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Demand forecast threshold breach and penalty-ordered curtailment chart"
      >
        <rect
          x="40"
          y="30"
          width="480"
          height="270"
          rx="12"
          fill="#0f1b28"
          stroke="#2c3e50"
        />
        <text x="64" y="58" fill="#eef5fc" fontSize="14" fontWeight="700">
          Simulated Demand Forecast vs 2,160 kW Threshold
        </text>
        <line
          x1="70"
          y1="142"
          x2="495"
          y2="142"
          stroke="#ff9292"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text x="355" y="134" fill="#ff9292" fontSize="11.5" fontWeight="700">
          Threshold: 2,160 kW
        </text>
        <polyline
          fill="none"
          stroke="#74b9ff"
          strokeWidth="3.2"
          points="70,224 140,218 210,222 275,180 345,104 420,96 490,152"
        />
        <circle cx="345" cy="104" r="6" fill="#ff9292" />
        <text x="358" y="96" fill="#ffd2d2" fontSize="11.5" fontWeight="700">
          Spike ~2,520 kW (BREACH)
        </text>
        <text x="72" y="280" fill="#9fb3c7" fontSize="11.5">
          BAD / STALE sample → Forecast DEGRADED · Risk UNKNOWN (Fail Closed)
        </text>

        <rect
          x="544"
          y="30"
          width="296"
          height="270"
          rx="12"
          fill="#112131"
          stroke="#72d8b0"
        />
        <text x="564" y="58" fill="#72d8b0" fontSize="14" fontWeight="700">
          Penalty-Ordered Allocation
        </text>
        {[
          ['1. Cold Room (P10)', '115 kW', 100],
          ['2. Glycol Chiller (P12)', '135 kW', 100],
          ['3. Air Compressor (P14)', '100 kW', 90],
          ['4. Homogenizer (P20)', '115 kW', 45],
          ['5. Cartoner (P28)', '75 kW', 15],
        ].map(([name, cap, pct], idx) => (
          <g key={String(name)}>
            <text x="564" y={92 + idx * 40} fill="#dbe8f5" fontSize="12">
              {name} · {cap}
            </text>
            <rect
              x="564"
              y={100 + idx * 40}
              width="250"
              height="10"
              rx="5"
              fill="#1f3142"
            />
            <rect
              x="564"
              y={100 + idx * 40}
              width={Number(pct) * 2.5}
              height="10"
              rx="5"
              fill={idx < 3 ? '#72d8b0' : '#74b9ff'}
            />
          </g>
        ))}
      </svg>
    );
  }

  if (chapterId === 'dispatch-finance') {
    const states = [
      'PROPOSED',
      'AWAITING APPROVAL',
      'APPROVED',
      'EXECUTING (60s)',
      'REBOUND (60s)',
      'VERIFIED SIMULATED',
    ];
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Human-approved dispatch state machine and verified financial ledger"
      >
        {states.map((st, idx) => {
          const x = 34 + idx * 139;
          const highlight = idx === 1 || idx === 5;
          return (
            <g key={st}>
              <rect
                x={x}
                y="46"
                width="126"
                height="62"
                rx="9"
                fill={highlight ? '#16382f' : '#122030'}
                stroke={
                  idx === 1 ? '#ebc77c' : idx === 5 ? '#72d8b0' : '#74b9ff'
                }
                strokeWidth="2"
              />
              <text
                x={x + 63}
                y="82"
                textAnchor="middle"
                fill="#eef5fc"
                fontSize="10.5"
                fontWeight="700"
              >
                {st}
              </text>
              {idx < states.length - 1 && (
                <line
                  x1={x + 126}
                  y1="77"
                  x2={x + 139}
                  y2="77"
                  stroke="#74b9ff"
                  strokeWidth="2"
                />
              )}
            </g>
          );
        })}

        <rect
          x="50"
          y="148"
          width="370"
          height="148"
          rx="12"
          fill="#122130"
          stroke="#74b9ff"
        />
        <text x="74" y="180" fill="#74b9ff" fontSize="14" fontWeight="700">
          ESTIMATED (Pre-Dispatch)
        </text>
        <text x="74" y="210" fill="#cbd8e6" fontSize="13">
          • Gross avoided kWh × declared tariff rate
        </text>
        <text x="74" y="236" fill="#cbd8e6" fontSize="13">
          • Excludes rebound &amp; unmeasured losses
        </text>
        <text x="74" y="262" fill="#ebc77c" fontSize="12.5" fontWeight="600">
          • Never recorded as verified savings
        </text>

        <rect
          x="460"
          y="148"
          width="370"
          height="148"
          rx="12"
          fill="#112b24"
          stroke="#72d8b0"
        />
        <text x="484" y="180" fill="#72d8b0" fontSize="14" fontWeight="700">
          VERIFIED SIMULATED (Post-Rebound)
        </text>
        <text x="484" y="210" fill="#cbd8e6" fontSize="13">
          • 100% complete 1-second telemetry required
        </text>
        <text x="484" y="236" fill="#cbd8e6" fontSize="13">
          • Net = Gross Avoided − Rebound (Decimal INR/USD)
        </text>
        <text x="484" y="262" fill="#ebc77c" fontSize="12.5" fontWeight="600">
          • Demand-charge stays INCOMPLETE honestly
        </text>
      </svg>
    );
  }

  if (chapterId === 'rbac-audit') {
    const roles = [
      ['ORG_ADMIN', 'founder.admin', 'Full Governance + Users', '#72d8b0'],
      [
        'FACILITY_MANAGER',
        'plant.manager',
        'Full Plant Ops (No Users)',
        '#72d8b0',
      ],
      [
        'ENERGY_MANAGER',
        'energy.lead',
        'Approve Dispatch + Tariffs',
        '#72d8b0',
      ],
      ['OPERATOR', 'shift.operator', 'Request/Cancel (No Approve)', '#ebc77c'],
      ['OT_ENGINEER', 'controls.eng', 'Assets & SOPs (No Approve)', '#74b9ff'],
      ['ANALYST', 'ops.analyst', 'Read + AI SQL + Audit', '#74b9ff'],
      ['VIEWER', 'exec.viewer', 'Strictly Read-Only', '#a2b2c3'],
      ['SUPER_ADMIN', 'platform.super', 'Emergency Recovery Only', '#ff9292'],
    ];
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Eight-role RBAC separation of duties matrix"
      >
        {roles.map(([role, user, desc, color], idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const x = 32 + col * 208;
          const y = 38 + row * 116;
          return (
            <g key={role}>
              <rect
                x={x}
                y={y}
                width="194"
                height="98"
                rx="10"
                fill="#121f2e"
                stroke={color}
                strokeWidth="1.8"
              />
              <text
                x={x + 12}
                y={y + 26}
                fill={color}
                fontSize="11.5"
                fontWeight="700"
              >
                {role}
              </text>
              <text
                x={x + 12}
                y={y + 50}
                fill="#eef5fc"
                fontSize="14"
                fontWeight="700"
              >
                {user}
              </text>
              <text x={x + 12} y={y + 76} fill="#b7c7d8" fontSize="11.5">
                {desc}
              </text>
            </g>
          );
        })}
        <rect
          x="100"
          y="276"
          width="680"
          height="42"
          rx="8"
          fill="#112232"
          stroke="#74b9ff"
        />
        <text
          x="440"
          y="302"
          textAnchor="middle"
          fill="#dbe8f5"
          fontSize="13"
          fontWeight="600"
        >
          Every Login, Approval, Role Change &amp; Demo Step Sealed in SHA-256
          Hash-Chained Audit Log
        </text>
      </svg>
    );
  }

  if (chapterId === 'ai-reporting') {
    return (
      <svg
        className="mrStageSvg"
        viewBox="0 0 880 340"
        role="img"
        aria-label="Scoped AI Copilot and quality-gated SEC production reporting"
      >
        <rect
          x="42"
          y="42"
          width="380"
          height="252"
          rx="12"
          fill="#122133"
          stroke="#74b9ff"
          strokeWidth="2"
        />
        <text x="66" y="76" fill="#74b9ff" fontSize="13" fontWeight="700">
          ADVISORY AI COPILOT · ZERO CONTROL
        </text>
        <text x="66" y="106" fill="#eef5fc" fontSize="19" fontWeight="700">
          Cited SOP Retrieval + Safe SQL
        </text>
        <text x="66" y="140" fill="#c7d6e6" fontSize="13">
          • 5 FMCG SOP &amp; Governance documents indexed
        </text>
        <text x="66" y="168" fill="#c7d6e6" fontSize="13">
          • Exact chunk excerpts + SHA-256 digests cited
        </text>
        <text x="66" y="196" fill="#c7d6e6" fontSize="13">
          • Analytics uses dedicated SELECT-only views
        </text>
        <text x="66" y="224" fill="#ebc77c" fontSize="13" fontWeight="600">
          • Strictly advisory — cannot dispatch or mutate
        </text>
        <text x="66" y="264" fill="#72d8b0" fontSize="12" fontWeight="700">
          No prompts or doc bodies leaked in sync outbox
        </text>

        <rect
          x="458"
          y="42"
          width="380"
          height="252"
          rx="12"
          fill="#112a24"
          stroke="#72d8b0"
          strokeWidth="2"
        />
        <text x="482" y="76" fill="#72d8b0" fontSize="13" fontWeight="700">
          LOCAL_ONLY PRODUCTION REPORTS
        </text>
        <text x="482" y="106" fill="#eef5fc" fontSize="19" fontWeight="700">
          Quality-Gated SEC (kWh / tonne)
        </text>
        <text x="482" y="140" fill="#c7ddd5" fontSize="13">
          • Cold-Pressed Oat Beverage 250ml Batch A &amp; B
        </text>
        <text x="482" y="168" fill="#c7ddd5" fontSize="13">
          • Requires 100% complete 1-second meter coverage
        </text>
        <text x="482" y="196" fill="#c7ddd5" fontSize="13">
          • Operator-declared good vs rejected tonnes
        </text>
        <text x="482" y="224" fill="#ebc77c" fontSize="13" fontWeight="600">
          • Withholds claims on PRODUCTION_REGRESSION
        </text>
        <text x="482" y="264" fill="#74b9ff" fontSize="12" fontWeight="700">
          Never auto-converted into financial savings
        </text>
      </svg>
    );
  }

  return (
    <svg
      className="mrStageSvg"
      viewBox="0 0 880 340"
      role="img"
      aria-label="Edge-to-cloud synchronization and three-client triangle architecture"
    >
      <rect
        x="38"
        y="84"
        width="210"
        height="156"
        rx="12"
        fill="#132539"
        stroke="#74b9ff"
        strokeWidth="2"
      />
      <text x="58" y="116" fill="#74b9ff" fontSize="12" fontWeight="700">
        EDGE OUTBOX (SQLITE)
      </text>
      <text x="58" y="144" fill="#eef5fc" fontSize="17" fontWeight="700">
        7 Event Streams
      </text>
      <text x="58" y="174" fill="#b7c7d8" fontSize="12">
        Telemetry · Registry · Forecast
      </text>
      <text x="58" y="196" fill="#b7c7d8" fontSize="12">
        Optimization · Dispatch
      </text>
      <text x="58" y="218" fill="#b7c7d8" fontSize="12">
        Finance · Advisory AI Audit
      </text>

      <rect
        x="318"
        y="60"
        width="244"
        height="204"
        rx="12"
        fill="#112b24"
        stroke="#72d8b0"
        strokeWidth="2"
      />
      <text x="338" y="92" fill="#72d8b0" fontSize="12" fontWeight="700">
        CENTRAL POSTGRESQL + RLS
      </text>
      <text x="338" y="122" fill="#eef5fc" fontSize="18" fontWeight="700">
        Cloud Sync &amp; Portal
      </text>
      <text x="338" y="152" fill="#c7ddd5" fontSize="12.5">
        • Idempotent sequence &amp; digest checks
      </text>
      <text x="338" y="176" fill="#c7ddd5" fontSize="12.5">
        • Conflict quarantine without overwrite
      </text>
      <text x="338" y="200" fill="#c7ddd5" fontSize="12.5">
        • Tenant-isolated RLS policies
      </text>
      <text x="338" y="228" fill="#ebc77c" fontSize="12" fontWeight="700">
        • Separate edge vs user credentials
      </text>

      <rect
        x="632"
        y="36"
        width="210"
        height="112"
        rx="12"
        fill="#162535"
        stroke="#74b9ff"
        strokeWidth="2"
      />
      <text x="652" y="68" fill="#74b9ff" fontSize="12" fontWeight="700">
        WEB PORTAL
      </text>
      <text x="652" y="94" fill="#eef5fc" fontSize="15" fontWeight="700">
        Read-Only Evidence
      </text>
      <text x="652" y="120" fill="#b7c7d8" fontSize="12">
        Auto-refresh + freshness badge
      </text>

      <rect
        x="632"
        y="176"
        width="210"
        height="112"
        rx="12"
        fill="#1f2533"
        stroke="#ebc77c"
        strokeWidth="2"
      />
      <text x="652" y="208" fill="#ebc77c" fontSize="12" fontWeight="700">
        ANDROID / IOS MOBILE
      </text>
      <text x="652" y="234" fill="#eef5fc" fontSize="15" fontWeight="700">
        Offline Field Reports
      </text>
      <text x="652" y="260" fill="#b7c7d8" fontSize="12">
        SQLite queue + UUID retry
      </text>

      <line
        x1="248"
        y1="162"
        x2="318"
        y2="162"
        stroke="#72d8b0"
        strokeWidth="3"
        strokeDasharray="6 4"
        className="mrPulseFlow"
      />
      <line
        x1="562"
        y1="120"
        x2="632"
        y2="92"
        stroke="#74b9ff"
        strokeWidth="2.5"
        strokeDasharray="5 4"
      />
      <line
        x1="562"
        y1="204"
        x2="632"
        y2="232"
        stroke="#ebc77c"
        strokeWidth="2.5"
        strokeDasharray="5 4"
      />
    </svg>
  );
}

export function MentorReviewModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [rate, setRate] = useState(1);
  const [elapsedInChapter, setElapsedInChapter] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');

  const chapter = MENTOR_CHAPTERS[chapterIndex]!;
  const totalDuration = useMemo(
    () => MENTOR_CHAPTERS.reduce((sum, item) => sum + item.durationSec, 0),
    [],
  );
  const priorDuration = useMemo(
    () =>
      MENTOR_CHAPTERS.slice(0, chapterIndex).reduce(
        (sum, item) => sum + item.durationSec,
        0,
      ),
    [chapterIndex],
  );
  const currentTotalSec = Math.min(
    totalDuration,
    priorDuration + Math.min(elapsedInChapter, chapter.durationSec),
  );
  const chapterProgress = Math.min(1, elapsedInChapter / chapter.durationSec);

  const [cinema, setCinema] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechActiveRef = useRef(false);

  const cancelSpeech = useCallback(() => {
    speechActiveRef.current = false;
    utteranceRef.current = null;
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.speechSynthesis?.cancel === 'function'
    ) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancellation errors.
      }
    }
  }, []);

  const goToChapter = useCallback(
    (nextIndex: number, autoPlay = true) => {
      cancelSpeech();
      const bounded = Math.max(
        0,
        Math.min(MENTOR_CHAPTERS.length - 1, nextIndex),
      );
      setChapterIndex(bounded);
      setElapsedInChapter(0);
      setCompleted(false);
      setPlaying(autoPlay);
    },
    [cancelSpeech],
  );

  // Reset to chapter 1 and start playing each time the modal opens.
  useEffect(() => {
    if (!open) {
      cancelSpeech();
      return;
    }
    const supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';
    setSpeechSupported(supported);
    if (supported && typeof window.speechSynthesis.getVoices === 'function') {
      const loadVoices = () => {
        const available = window.speechSynthesis.getVoices();
        if (available.length) setVoices(available);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    setChapterIndex(0);
    setElapsedInChapter(0);
    setCompleted(false);
    setPlaying(true);
    return () => cancelSpeech();
  }, [open, cancelSpeech]);

  // Trigger automated voice narration for the active chapter when playing and unmuted.
  useEffect(() => {
    if (!open || !playing || completed) {
      cancelSpeech();
      return;
    }
    if (
      muted ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      cancelSpeech();
      return;
    }

    cancelSpeech();
    let active = true;
    const utterance = new SpeechSynthesisUtterance(chapter.narration);
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';
    const availableVoices =
      voices.length > 0
        ? voices
        : typeof window.speechSynthesis.getVoices === 'function'
          ? window.speechSynthesis.getVoices()
          : [];
    const chosen =
      (selectedVoiceURI
        ? availableVoices.find((v) => v.voiceURI === selectedVoiceURI)
        : null) ?? selectPreferredVoice(availableVoices);
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => {
      if (active) speechActiveRef.current = true;
    };
    utterance.onend = () => {
      if (!active) return;
      speechActiveRef.current = false;
      if (chapterIndex < MENTOR_CHAPTERS.length - 1) {
        setChapterIndex((prev) => prev + 1);
        setElapsedInChapter(0);
      } else {
        setElapsedInChapter(chapter.durationSec);
        setCompleted(true);
        setPlaying(false);
      }
    };
    utterance.onerror = () => {
      if (active) speechActiveRef.current = false;
    };

    utteranceRef.current = utterance;
    try {
      window.speechSynthesis.speak(utterance);
      speechActiveRef.current = true;
    } catch {
      speechActiveRef.current = false;
    }

    return () => {
      active = false;
      cancelSpeech();
    };
  }, [
    open,
    playing,
    muted,
    rate,
    chapter,
    chapterIndex,
    completed,
    cancelSpeech,
    voices,
    selectedVoiceURI,
  ]);

  // Smooth timeline ticker + automatic fallback progression when muted or speech unavailable.
  useEffect(() => {
    if (!open || !playing || completed) return;
    const interval = window.setInterval(() => {
      setElapsedInChapter((prev) => {
        const next = prev + 0.25 * rate;
        if (next >= chapter.durationSec) {
          if (!speechActiveRef.current || muted) {
            if (chapterIndex < MENTOR_CHAPTERS.length - 1) {
              setChapterIndex((idx) => idx + 1);
              return 0;
            }
            setCompleted(true);
            setPlaying(false);
            return chapter.durationSec;
          }
          return chapter.durationSec - 0.1;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [
    open,
    playing,
    completed,
    rate,
    chapter.durationSec,
    chapterIndex,
    muted,
  ]);

  // Keyboard shortcuts for presenter convenience.
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        cancelSpeech();
        onClose();
      } else if (event.key === ' ') {
        event.preventDefault();
        if (completed) goToChapter(0, true);
        else setPlaying((p) => !p);
      } else if (event.key === 'ArrowRight') {
        goToChapter(chapterIndex + 1, true);
      } else if (event.key === 'ArrowLeft') {
        goToChapter(chapterIndex - 1, true);
      } else if (event.key.toLowerCase() === 'm') {
        setMuted((m) => !m);
      } else if (event.key.toLowerCase() === 'c') {
        setCaptions((c) => !c);
      } else if (event.key.toLowerCase() === 'f') {
        setCinema((v) => !v);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, cancelSpeech, completed, goToChapter, chapterIndex]);

  if (!open) return null;

  return (
    <div
      className="mrBackdrop"
      role="dialog"
      aria-modal="true"
      aria-label="GridForge AI Mentor Review Architecture Walkthrough"
    >
      <div className={`mrPlayerShell ${cinema ? 'cinema' : ''}`}>
        <header className="mrTopBar">
          <div>
            <span className="mrBadge">
              MENTOR MODE · ARCHITECTURAL VIDEO WALKTHROUGH
            </span>
            <h2>
              Chapter {chapter.number}: {chapter.title}
            </h2>
          </div>
          <div className="mrTopActions">
            <span className="mrVoiceStatus" role="status">
              {!muted && speechSupported && playing && (
                <span className="mrWave" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
              {muted
                ? 'Voice muted'
                : speechSupported
                  ? playing
                    ? 'Automated voice presenting'
                    : 'Voice paused'
                  : 'Caption-only mode'}
            </span>
            <button
              type="button"
              className="mrSecondaryBtn"
              aria-label={cinema ? 'Exit cinema mode' : 'Enter cinema mode'}
              onClick={() => setCinema((v) => !v)}
            >
              {cinema ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              {cinema ? 'Standard' : 'Cinema'}
            </button>
            <button
              type="button"
              className="mrCloseBtn"
              aria-label="Close Mentor Review"
              onClick={() => {
                cancelSpeech();
                onClose();
              }}
            >
              <X size={18} />
              Close
            </button>
          </div>
        </header>

        <div className="mrBody">
          <div className="mrVideoFrame">
            <div className="mrStageHeader">
              <span>{chapter.subtitle}</span>
              <span>
                {chapterIndex + 1} / {MENTOR_CHAPTERS.length} · SIMULATION
              </span>
            </div>

            <ChapterVisual chapterId={chapter.id} progress={chapterProgress} />

            <ul className="mrHighlights">
              {chapter.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {captions && (
              <div className="mrCaptions" aria-live="polite">
                {chapter.narration}
              </div>
            )}

            {completed && (
              <div className="mrEndOverlay">
                <h3>Architecture Walkthrough Complete</h3>
                <p>
                  All 9 chapters finished. Replay the narrated presentation or
                  close to explore the live GridForge simulation.
                </p>
                <div className="mrEndButtons">
                  <button type="button" onClick={() => goToChapter(0, true)}>
                    <RotateCcw size={16} />
                    Replay walkthrough
                  </button>
                  <button
                    type="button"
                    className="mrSecondaryBtn"
                    onClick={() => {
                      cancelSpeech();
                      onClose();
                    }}
                  >
                    Explore live app
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="mrChapterRail" aria-label="Walkthrough chapters">
            <h3>Chapters</h3>
            {MENTOR_CHAPTERS.map((item, idx) => (
              <button
                type="button"
                key={item.id}
                className={`mrChapterBtn ${idx === chapterIndex ? 'active' : ''}`}
                aria-current={idx === chapterIndex ? 'step' : undefined}
                onClick={() => goToChapter(idx, true)}
              >
                <span className="mrChapterNum">{item.number}</span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.durationSec}s</small>
                </span>
              </button>
            ))}
          </aside>
        </div>

        <footer className="mrControls">
          <div className="mrChapterDots" aria-label="Chapter timeline markers">
            {MENTOR_CHAPTERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`mrDot ${idx === chapterIndex ? 'active' : idx < chapterIndex ? 'done' : ''}`}
                title={`Chapter ${item.number}: ${item.title}`}
                aria-label={`Jump to Chapter ${item.number}: ${item.title}`}
                onClick={() => goToChapter(idx, true)}
              />
            ))}
          </div>
          <div
            className="mrTimeline"
            role="progressbar"
            aria-label="Walkthrough progress"
            aria-valuemin={0}
            aria-valuemax={totalDuration}
            aria-valuenow={Math.round(currentTotalSec)}
          >
            <div
              className="mrTimelineFill"
              style={{
                width: `${Math.min(100, (currentTotalSec / totalDuration) * 100)}%`,
              }}
            />
          </div>

          <div className="mrControlBar">
            <div className="mrControlGroup">
              <button
                type="button"
                aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
                onClick={() => {
                  if (completed) goToChapter(0, true);
                  else setPlaying((p) => !p);
                }}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {playing ? 'Pause' : completed ? 'Replay' : 'Play'}
              </button>
              <button
                type="button"
                className="mrSecondaryBtn"
                aria-label="Previous chapter"
                disabled={chapterIndex === 0}
                onClick={() => goToChapter(chapterIndex - 1, true)}
              >
                <ChevronLeft size={16} />
                Prev
              </button>
              <button
                type="button"
                className="mrSecondaryBtn"
                aria-label="Next chapter"
                disabled={chapterIndex === MENTOR_CHAPTERS.length - 1}
                onClick={() => goToChapter(chapterIndex + 1, true)}
              >
                Next
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                className="mrSecondaryBtn"
                aria-label="Restart walkthrough"
                onClick={() => goToChapter(0, true)}
              >
                <RotateCcw size={15} />
              </button>
              <span className="mrTimer">
                {formatClock(currentTotalSec)} / {formatClock(totalDuration)}
              </span>
            </div>

            <div className="mrControlGroup">
              {voices.length > 0 && (
                <label className="mrSpeedLabel">
                  <span>Voice</span>
                  <select
                    aria-label="Narrator voice"
                    value={selectedVoiceURI}
                    onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  >
                    <option value="">Auto (Best English)</option>
                    {voices
                      .filter((v) => v.lang.toLowerCase().startsWith('en'))
                      .slice(0, 10)
                      .map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              <label className="mrSpeedLabel">
                <span>Speed</span>
                <select
                  aria-label="Narration speed"
                  value={String(rate)}
                  onChange={(e) => setRate(Number(e.target.value))}
                >
                  <option value="0.9">0.9x</option>
                  <option value="1">1.0x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                </select>
              </label>
              <button
                type="button"
                className="mrSecondaryBtn"
                aria-label={
                  muted ? 'Unmute automated voice' : 'Mute automated voice'
                }
                onClick={() => setMuted((m) => !m)}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {muted ? 'Muted' : 'Voice On'}
              </button>
              <button
                type="button"
                className="mrSecondaryBtn"
                aria-label={captions ? 'Hide subtitles' : 'Show subtitles'}
                onClick={() => setCaptions((c) => !c)}
              >
                <Captions size={16} />
                {captions ? 'CC On' : 'CC Off'}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
