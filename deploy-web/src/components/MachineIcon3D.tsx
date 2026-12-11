type MachineKind =
  | 'coldroom'
  | 'chiller'
  | 'compressor'
  | 'mixer'
  | 'packaging'
  | 'oven'
  | 'pasteurizer'
  | 'filler'
  | 'pump';

function detectKind(idOrName: string): MachineKind {
  const s = idOrName.toLowerCase();
  if (s.includes('cld') || s.includes('cold') || s.includes('evap'))
    return 'coldroom';
  if (s.includes('chl') || s.includes('chiller') || s.includes('glycol'))
    return 'chiller';
  if (s.includes('cmp') || s.includes('compress') || s.includes('air'))
    return 'compressor';
  if (s.includes('mix') || s.includes('homog')) return 'mixer';
  if (
    s.includes('pck') ||
    s.includes('pack') ||
    s.includes('carton') ||
    s.includes('wrap')
  )
    return 'packaging';
  if (
    s.includes('ovn') ||
    s.includes('oven') ||
    s.includes('bak') ||
    s.includes('extrud')
  )
    return 'oven';
  if (s.includes('pas') || s.includes('pasteur') || s.includes('uht'))
    return 'pasteurizer';
  if (
    s.includes('fil') ||
    s.includes('fill') ||
    s.includes('bottl') ||
    s.includes('aseptic')
  )
    return 'filler';
  return 'pump';
}

export function MachineIcon3D({
  assetId,
  label = '',
  critical = false,
  size = 56,
}: {
  assetId: string;
  label?: string;
  critical?: boolean;
  size?: number;
}) {
  const kind = detectKind(`${assetId} ${label}`);
  const accent = critical
    ? '#fb7185'
    : kind === 'coldroom' || kind === 'chiller'
      ? '#38bdf8'
      : kind === 'oven'
        ? '#fbbf24'
        : '#34d399';
  const topFace = critical
    ? '#4c1d2b'
    : kind === 'coldroom' || kind === 'chiller'
      ? '#1e3f5c'
      : kind === 'oven'
        ? '#4a3217'
        : '#183f37';
  const leftFace = critical
    ? '#33121d'
    : kind === 'coldroom' || kind === 'chiller'
      ? '#132a40'
      : kind === 'oven'
        ? '#31200f'
        : '#102b26';
  const rightFace = critical
    ? '#240c14'
    : kind === 'coldroom' || kind === 'chiller'
      ? '#0d1d2e'
      : kind === 'oven'
        ? '#23160a'
        : '#0b1e1b';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`3D ${kind} machine icon`}
      style={{ flexShrink: 0, display: 'block' }}
    >
      {/* Isometric floor shadow */}
      <polygon points="32,59 8,47 32,35 56,47" fill="rgba(0,0,0,0.28)" />
      {/* Base plinth */}
      <polygon points="32,54 10,43 10,39 32,50" fill="#1e293b" />
      <polygon points="32,54 54,43 54,39 32,50" fill="#0f172a" />
      <polygon points="32,50 10,39 32,28 54,39" fill="#334155" />

      {kind === 'coldroom' && (
        <g>
          {/* Insulated cold room chamber */}
          <polygon
            points="32,12 12,22 32,32 52,22"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon
            points="12,22 32,32 32,48 12,38"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1"
          />
          <polygon
            points="52,22 32,32 32,48 52,38"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1"
          />
          {/* Dual evaporator fan coils */}
          <ellipse
            cx="22"
            cy="22"
            rx="4.5"
            ry="2.6"
            fill="#0b1724"
            stroke={accent}
            strokeWidth="1.2"
          />
          <ellipse
            cx="38"
            cy="22"
            rx="4.5"
            ry="2.6"
            fill="#0b1724"
            stroke={accent}
            strokeWidth="1.2"
          />
          {/* Frost door & seal */}
          <polygon
            points="37,33 47,28 47,41 37,46"
            fill="#173854"
            stroke="#7dd3fc"
            strokeWidth="1"
          />
          <circle cx="39" cy="39" r="1.4" fill="#e0f2fe" />
        </g>
      )}

      {kind === 'chiller' && (
        <g>
          {/* Main glycol chiller cabinet */}
          <polygon
            points="32,14 13,24 32,33 51,24"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon
            points="13,24 32,33 32,47 13,38"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1"
          />
          <polygon
            points="51,24 32,33 32,47 51,38"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1"
          />
          {/* Top cooling fan grilles */}
          <ellipse
            cx="26"
            cy="23"
            rx="4.8"
            ry="2.7"
            fill="#081421"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          <ellipse
            cx="38"
            cy="23"
            rx="4.8"
            ry="2.7"
            fill="#081421"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          {/* Heat exchanger louvers */}
          <line
            x1="16"
            y1="31"
            x2="28"
            y2="37"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          <line
            x1="16"
            y1="35"
            x2="28"
            y2="41"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          {/* Glycol header pipe */}
          <path
            d="M46,37 L53,34 L53,41"
            fill="none"
            stroke="#34d399"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {kind === 'compressor' && (
        <g>
          {/* Horizontal air receiver tank (3D cylinder) */}
          <ellipse
            cx="44"
            cy="34"
            rx="5.5"
            ry="8.5"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon points="20,25 44,25.5 44,42.5 20,42" fill={topFace} />
          <ellipse
            cx="20"
            cy="33.5"
            rx="5.5"
            ry="8.5"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          {/* Rotary screw motor block on top */}
          <polygon
            points="31,14 21,19 31,24 41,19"
            fill="#1e3a4c"
            stroke={accent}
            strokeWidth="1.1"
          />
          <polygon points="21,19 31,24 31,30 21,25" fill="#132635" />
          <polygon points="41,19 31,24 31,30 41,25" fill="#0c1924" />
          {/* Pressure gauge */}
          <circle
            cx="32"
            cy="18"
            r="3"
            fill="#0b1420"
            stroke="#fbbf24"
            strokeWidth="1.2"
          />
          <line
            x1="32"
            y1="18"
            x2="34"
            y2="16.5"
            stroke="#fbbf24"
            strokeWidth="1.2"
          />
        </g>
      )}

      {kind === 'mixer' && (
        <g>
          {/* Vertical stainless homogenizer silo */}
          <polygon
            points="20,22 44,22 40,44 24,44"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <ellipse
            cx="32"
            cy="22"
            rx="12"
            ry="5.5"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <ellipse
            cx="32"
            cy="44"
            rx="8"
            ry="3.5"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1"
          />
          {/* Top high-shear drive motor */}
          <rect
            x="28"
            y="9"
            width="8"
            height="11"
            rx="2"
            fill="#234e46"
            stroke={accent}
            strokeWidth="1.2"
          />
          {/* Liquid sight glass */}
          <rect
            x="29.5"
            y="29"
            width="5"
            height="10"
            rx="2"
            fill="#0c1b29"
            stroke="#38bdf8"
            strokeWidth="1.1"
          />
          <rect x="30.5" y="33" width="3" height="5" rx="1" fill="#34d399" />
        </g>
      )}

      {kind === 'packaging' && (
        <g>
          {/* Isometric conveyor bed */}
          <polygon
            points="10,33 36,20 54,29 28,42"
            fill="#1e2f42"
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon points="10,33 28,42 28,46 10,37" fill="#111d2b" />
          <polygon points="54,29 28,42 28,46 54,33" fill="#0a121c" />
          {/* Flow-wrap gantry arch */}
          <polygon
            points="32,14 23,19 32,24 41,19"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon
            points="23,19 32,24 32,35 23,30"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1"
          />
          {/* Sealed FMCG carton box */}
          <polygon points="22,30 16,33 22,36 28,33" fill="#fcd34d" />
          <polygon points="16,33 22,36 22,41 16,38" fill="#d97706" />
          <polygon points="28,33 22,36 22,41 28,38" fill="#b45309" />
        </g>
      )}

      {kind === 'oven' && (
        <g>
          {/* Multi-zone baking tunnel oven */}
          <polygon
            points="32,16 10,27 32,38 54,27"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon
            points="10,27 32,38 32,48 10,37"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1"
          />
          <polygon
            points="54,27 32,38 32,48 54,37"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1"
          />
          {/* Exhaust chimneys */}
          <rect
            x="21"
            y="10"
            width="4.5"
            height="10"
            rx="1"
            fill="#475569"
            stroke={accent}
            strokeWidth="0.9"
          />
          <rect
            x="38"
            y="10"
            width="4.5"
            height="10"
            rx="1"
            fill="#475569"
            stroke={accent}
            strokeWidth="0.9"
          />
          {/* Thermal zone glow windows */}
          <polygon points="15,32 21,35 21,39 15,36" fill="#f59e0b" />
          <polygon points="24,36.5 30,39.5 30,43.5 24,40.5" fill="#fbbf24" />
        </g>
      )}

      {kind === 'pasteurizer' && (
        <g>
          {/* UHT Plate Heat Exchanger Stack */}
          <polygon
            points="32,13 14,22 32,31 50,22"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.3"
          />
          <polygon
            points="14,22 32,31 32,47 14,38"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1.1"
          />
          <polygon
            points="50,22 32,31 32,47 50,38"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1.1"
          />
          {/* Thermal plate fins */}
          <line
            x1="18"
            y1="26"
            x2="18"
            y2="39"
            stroke={accent}
            strokeWidth="1.3"
          />
          <line
            x1="23"
            y1="29"
            x2="23"
            y2="42"
            stroke={accent}
            strokeWidth="1.3"
          />
          <line
            x1="28"
            y1="31"
            x2="28"
            y2="44"
            stroke={accent}
            strokeWidth="1.3"
          />
          {/* CRITICAL food-safety lock beacon */}
          <circle cx="42" cy="34" r="4.5" fill="#fb7185" />
          <rect
            x="40.6"
            y="32.5"
            width="2.8"
            height="3"
            rx="0.6"
            fill="#1f0a11"
          />
        </g>
      )}

      {kind === 'filler' && (
        <g>
          {/* Aseptic Rotary Carousel Turret */}
          <polygon
            points="19,21 45,21 45,42 19,42"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <ellipse
            cx="32"
            cy="21"
            rx="13"
            ry="6"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.3"
          />
          <ellipse
            cx="32"
            cy="42"
            rx="13"
            ry="5.5"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1.1"
          />
          {/* Filling nozzles */}
          <line
            x1="25"
            y1="25"
            x2="25"
            y2="36"
            stroke="#fda4af"
            strokeWidth="1.6"
          />
          <line
            x1="32"
            y1="26"
            x2="32"
            y2="37"
            stroke="#fda4af"
            strokeWidth="1.6"
          />
          <line
            x1="39"
            y1="25"
            x2="39"
            y2="36"
            stroke="#fda4af"
            strokeWidth="1.6"
          />
          {/* Top sterile positive-pressure dome */}
          <ellipse
            cx="32"
            cy="14"
            rx="7"
            ry="3.5"
            fill="#881337"
            stroke="#fb7185"
            strokeWidth="1.2"
          />
        </g>
      )}

      {kind === 'pump' && (
        <g>
          {/* Industrial Motor + Pump Skid */}
          <polygon
            points="32,16 14,25 32,34 50,25"
            fill={topFace}
            stroke={accent}
            strokeWidth="1.2"
          />
          <polygon
            points="14,25 32,34 32,47 14,38"
            fill={leftFace}
            stroke={accent}
            strokeWidth="1"
          />
          <polygon
            points="50,25 32,34 32,47 50,38"
            fill={rightFace}
            stroke={accent}
            strokeWidth="1"
          />
          <circle
            cx="41"
            cy="36"
            r="5"
            fill="#0d1e2b"
            stroke={accent}
            strokeWidth="1.4"
          />
          <circle cx="41" cy="36" r="2" fill={accent} />
        </g>
      )}

      {/* Status LED */}
      <circle cx="51" cy="15" r="3.4" fill={accent} />
    </svg>
  );
}
