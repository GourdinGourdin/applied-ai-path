/*
 * Flat, geometric banner illustrations for ink (navy) backgrounds. Decorative only, so every one is aria-hidden.
 * Palette: blue accent, cream, soft blue, green. Strokes are hairlines; no gradients or glows.
 */
const A = "var(--accent)";
const CREAM = "#f3efe6";
const BLUE = "#8fb0ff";
const GREEN = "#4cc785";
const LINE = "rgba(255,255,255,.22)";

/** Stacked isometric layers: a career track. */
export function ArtLayers({ size = 168 }: { size?: number }) {
  const layer = (y: number, fill: string, op = 1) => (
    <g transform={`translate(0 ${y})`} opacity={op}>
      <path d="M84 20 L150 52 L84 84 L18 52 Z" fill={fill} />
      <path d="M18 52 L18 60 L84 92 L150 60 L150 52 L84 84 Z" fill="rgba(0,0,0,.25)" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      {layer(52, BLUE, 0.9)}
      {layer(30, CREAM)}
      {layer(8, A)}
      <path d="M84 28 L84 4" stroke={CREAM} strokeWidth="1.5" strokeDasharray="3 4" />
      <circle cx="84" cy="4" r="3.5" fill={CREAM} />
    </svg>
  );
}

/** Learn → practice → build → prove loop. */
export function ArtLoop({ size = 168 }: { size?: number }) {
  const node = (x: number, y: number, fill: string, ring = false) => (
    <g>
      <circle cx={x} cy={y} r="17" fill={fill} />
      {ring && <circle cx={x} cy={y} r="24" stroke={fill} strokeWidth="1.5" opacity=".5" />}
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      <circle cx="84" cy="84" r="54" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 6" />
      <path d="M120 44 a54 54 0 0 1 18 30" stroke={CREAM} strokeWidth="2" strokeLinecap="round" />
      <path d="M134 68 l4 7 l6 -6" stroke={CREAM} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {node(84, 30, "rgba(255,255,255,.14)")}
      {node(138, 84, A, true)}
      {node(84, 138, "rgba(255,255,255,.14)")}
      {node(30, 84, "rgba(255,255,255,.14)")}
      <text x="84" y="88" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2" fill={CREAM}>
        LEARN
      </text>
    </svg>
  );
}

/** Two flashcards, one flipped. */
export function ArtCards({ size = 168 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      <g transform="rotate(-10 70 90)">
        <rect x="22" y="44" width="92" height="64" rx="8" fill="rgba(255,255,255,.12)" stroke={LINE} />
        <rect x="34" y="60" width="50" height="6" rx="3" fill={LINE} />
        <rect x="34" y="74" width="66" height="6" rx="3" fill={LINE} />
      </g>
      <g transform="rotate(6 100 90)">
        <rect x="56" y="58" width="96" height="68" rx="8" fill={CREAM} />
        <rect x="70" y="74" width="40" height="6" rx="3" fill="#13233b" opacity=".75" />
        <rect x="70" y="88" width="64" height="6" rx="3" fill="#13233b" opacity=".25" />
        <rect x="70" y="100" width="52" height="6" rx="3" fill="#13233b" opacity=".25" />
        <circle cx="136" cy="76" r="9" fill={GREEN} />
        <path d="M132 76 l3 3 l5 -6" stroke="#0c1726" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx="40" cy="132" r="7" fill={A} />
    </svg>
  );
}

/** Boxes and arrows: a system diagram. */
export function ArtBlueprint({ size = 168 }: { size?: number }) {
  const box = (x: number, y: number, w: number, fill: string) => <rect x={x} y={y} width={w} height="30" rx="6" fill={fill} />;
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      <path d="M0 40 H168 M0 84 H168 M0 128 H168 M40 0 V168 M84 0 V168 M128 0 V168" stroke="rgba(255,255,255,.06)" />
      {box(14, 26, 48, "rgba(255,255,255,.14)")}
      {box(106, 26, 48, "rgba(255,255,255,.14)")}
      {box(52, 70, 64, A)}
      {box(14, 116, 48, BLUE)}
      {box(106, 116, 48, CREAM)}
      <path d="M38 56 L68 70 M130 56 L100 70 M70 100 L38 116 M98 100 L130 116" stroke={CREAM} strokeWidth="1.5" />
    </svg>
  );
}

/** Stacked blocks: portfolio projects. */
export function ArtBlocks({ size = 168 }: { size?: number }) {
  const cube = (x: number, y: number, top: string) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 14 L28 0 L56 14 L28 28 Z" fill={top} />
      <path d="M0 14 L28 28 L28 60 L0 46 Z" fill="rgba(255,255,255,.14)" />
      <path d="M56 14 L28 28 L28 60 L56 46 Z" fill="rgba(255,255,255,.07)" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      {cube(20, 92, BLUE)}
      {cube(76, 92, CREAM)}
      {cube(48, 50, A)}
      {cube(104, 50, "rgba(255,255,255,.2)")}
      <circle cx="132" cy="28" r="10" fill={GREEN} />
    </svg>
  );
}

/** Book spines on a shelf: resources. */
export function ArtShelf({ size = 168 }: { size?: number }) {
  const spines: [number, number, string][] = [
    [22, 70, CREAM],
    [40, 56, A],
    [58, 80, BLUE],
    [76, 62, "rgba(255,255,255,.2)"],
    [94, 74, GREEN],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      {spines.map(([x, h, c]) => (
        <rect key={x} x={x} y={130 - h} width="15" height={h} rx="2" fill={c} />
      ))}
      <rect x="112" y="64" width="15" height="66" rx="2" fill={CREAM} transform="rotate(14 120 130)" />
      <rect x="14" y="130" width="140" height="4" rx="2" fill={LINE} />
    </svg>
  );
}

/** Path up a summit with a flag: the whole journey (dashboard, landing). */
export function ArtSummit({ size = 168 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 168 168" fill="none" aria-hidden>
      <path d="M8 146 L70 48 L104 100 L120 78 L160 146 Z" fill="rgba(255,255,255,.12)" />
      <path d="M70 48 L84 70 L74 66 L64 74 L58 67 Z" fill={CREAM} />
      <path d="M24 140 C60 132 52 112 80 104 C104 98 92 80 70 60" stroke={A} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 7" />
      <path d="M70 48 V18" stroke={CREAM} strokeWidth="2" />
      <path d="M70 18 H94 L88 26 L94 34 H70 Z" fill={A} />
      <circle cx="24" cy="140" r="5" fill={GREEN} />
    </svg>
  );
}
