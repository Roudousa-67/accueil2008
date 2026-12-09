import { useEffect, useRef, useState } from 'preact/hooks';
import { settings } from '../lib/store';
import { accentHex } from '../lib/theme';
import { animFor, cycle, lerpPose, solve, type Anim, type Joints, type Pose, type Prop, type Seg } from '../domain/figure';

const C = {
  near: '#b8bfc9',
  nearDark: '#8d95a0',
  far: '#3b424c',
  get lime() {
    return accentHex(settings.value);
  },
  steel: '#59616c',
  plate: '#1d2127',
  plateEdge: '#6f7782'
};

type P = [number, number];
const W_LIMB = { ua: 9, fa: 8, th: 13, sh: 10 };

function segColor(seg: Seg, hl: Seg[], fault: boolean): string {
  if (fault && (seg === 'torso' || seg === 'th')) return '#ff5d5d';
  return hl.includes(seg) ? C.lime : C.near;
}

function Limb({ a, b, w, color, glow }: { a: P; b: P; w: number; color: string; glow?: boolean }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} stroke-width={w} stroke-linecap="round" filter={glow ? 'url(#glow)' : undefined} />;
}

function Torso({ j, bend, color, glow }: { j: Joints; bend: number; color: string; glow: boolean }) {
  const [hx, hy] = j.hip;
  const [sx, sy] = j.shoulder;
  const mx = (hx + sx) / 2;
  const my = (hy + sy) / 2;
  const len = Math.hypot(sx - hx, sy - hy) || 1;
  // normale « dos » : côté gauche du vecteur hanche→épaule quand le corps regarde à droite
  const nx = -(sy - hy) / len;
  const ny = (sx - hx) / len;
  const k = -(bend || 0);
  const cx = mx + nx * k;
  const cy = my + ny * k;
  return (
    <g filter={glow ? 'url(#glow)' : undefined}>
      <path d={`M${hx},${hy} Q${cx},${cy} ${sx},${sy}`} stroke={color} stroke-width={19} stroke-linecap="round" fill="none" />
      <path d={`M${hx},${hy} Q${cx},${cy} ${sx},${sy}`} stroke="rgba(255,255,255,.18)" stroke-width={3} stroke-linecap="round" fill="none" transform="translate(-2,-2)" />
    </g>
  );
}

function Barbell({ at }: { at: P }) {
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r={15} fill={C.plate} stroke={C.plateEdge} stroke-width={2} />
      <circle cx={at[0]} cy={at[1]} r={9} fill="none" stroke="#2c3138" stroke-width={2} />
      <circle cx={at[0]} cy={at[1]} r={3} fill={C.plateEdge} />
    </g>
  );
}
function Dumbbell({ at }: { at: P }) {
  return (
    <g>
      <rect x={at[0] - 10} y={at[1] - 2.5} width={20} height={5} rx={2} fill={C.steel} />
      <rect x={at[0] - 12} y={at[1] - 7} width={6} height={14} rx={2} fill={C.plate} stroke={C.plateEdge} />
      <rect x={at[0] + 6} y={at[1] - 7} width={6} height={14} rx={2} fill={C.plate} stroke={C.plateEdge} />
    </g>
  );
}

function StaticProp({ p }: { p: Prop }) {
  switch (p.k) {
    case 'bench':
      return (
        <g transform={p.ang ? `rotate(${p.ang} ${p.x + p.w} ${p.y})` : undefined}>
          <rect x={p.x} y={p.y} width={p.w} height={8} rx={3} fill="#2a3038" stroke="#3d444e" />
          {p.legs && !p.ang && (
            <>
              <rect x={p.x + 8} y={p.y + 8} width={5} height={180 - p.y - 8} fill="#20252b" />
              <rect x={p.x + p.w - 13} y={p.y + 8} width={5} height={180 - p.y - 8} fill="#20252b" />
            </>
          )}
        </g>
      );
    case 'seat':
      return (
        <g>
          <rect x={p.x - 26} y={p.y + 6} width={44} height={8} rx={3} fill="#2a3038" stroke="#3d444e" />
          {p.back != null && <rect x={p.x - 30} y={p.y - 56} width={8} height={62} rx={3} fill="#2a3038" stroke="#3d444e" transform={`rotate(${p.back} ${p.x - 26} ${p.y + 6})`} />}
          <rect x={p.x - 6} y={p.y + 14} width={5} height={180 - p.y - 14} fill="#20252b" />
        </g>
      );
    case 'pullbar':
      return (
        <g>
          <line x1={p.x1} y1={p.y} x2={p.x2} y2={p.y} stroke={C.steel} stroke-width={4} stroke-linecap="round" />
          <line x1={p.x1} y1={p.y} x2={p.x1} y2={0} stroke="#2a3038" stroke-width={4} />
          <line x1={p.x2} y1={p.y} x2={p.x2} y2={0} stroke="#2a3038" stroke-width={4} />
        </g>
      );
    case 'parallel':
      return (
        <g>
          <line x1={p.x - 18} y1={p.y + 3} x2={p.x + 28} y2={p.y + 3} stroke={C.steel} stroke-width={5} stroke-linecap="round" />
          <line x1={p.x + 20} y1={p.y + 3} x2={p.x + 20} y2={180} stroke="#2a3038" stroke-width={4} />
        </g>
      );
    case 'step':
      return <rect x={p.x} y={p.y} width={p.w} height={180 - p.y} rx={2} fill="#2a3038" stroke="#3d444e" />;
    default:
      return null;
  }
}

function DynamicProps({ props, j, anim }: { props: Prop[]; j: Joints; anim: Anim }) {
  return (
    <>
      {props.map((p) => {
        if (p.k === 'barbell') {
          const at = p.at === 'hand' ? j.hand : p.at === 'hip' ? ([j.hip[0] + 4, j.hip[1] - 12] as P) : ([j.shoulder[0] - 4, j.shoulder[1] - 4] as P);
          return <Barbell at={at} />;
        }
        if (p.k === 'dumbbell') {
          if (p.at === 'chest') return <Dumbbell at={[j.hand[0] + 4, j.hand[1]]} />;
          return (
            <>
              {anim.view !== 'front' && <Dumbbell at={j.hand} />}
            </>
          );
        }
        if (p.k === 'cable') {
          const to = p.to === 'ankle' ? j.ankle : p.to === 'head' ? j.head : j.hand;
          return (
            <g>
              <line x1={p.x} y1={p.y} x2={to[0]} y2={to[1]} stroke="#7d848e" stroke-width={1.4} stroke-dasharray="3 3" />
              <circle cx={p.x} cy={p.y} r={5} fill="#2a3038" stroke={C.steel} />
            </g>
          );
        }
        if (p.k === 'platform') {
          const a = j.ankle;
          const t = j.toe;
          const ang = (Math.atan2(t[1] - a[1], t[0] - a[0]) * 180) / Math.PI;
          return <rect x={a[0] - 4} y={a[1] - 24} width={6} height={44} rx={2} fill="#2a3038" stroke="#3d444e" transform={`rotate(${ang - 90 + 90} ${a[0]} ${a[1]})`} />;
        }
        if (p.k === 'pad') {
          const at = p.at === 'ankle' ? j.ankle : j.knee;
          return <circle cx={at[0]} cy={at[1] - (p.at === 'knee' ? 8 : 0)} r={6} fill="#2a3038" stroke={C.steel} />;
        }
        return null;
      })}
    </>
  );
}

function SideFigure({ j, pose, anim, fault }: { j: Joints; pose: Pose; anim: Anim; fault: boolean }) {
  const hl = anim.hl;
  return (
    <g>
      {/* membres éloignés */}
      <Limb a={j.hip} b={j.knee2} w={W_LIMB.th} color={C.far} />
      <Limb a={j.knee2} b={j.ankle2} w={W_LIMB.sh} color={C.far} />
      <Limb a={j.ankle2} b={j.toe2} w={6} color={C.far} />
      <Limb a={j.shoulder} b={j.elbow2} w={W_LIMB.ua} color={C.far} />
      <Limb a={j.elbow2} b={j.hand2} w={W_LIMB.fa} color={C.far} />
      {/* tronc + tête */}
      <Torso j={j} bend={pose.bend ?? 0} color={segColor('torso', hl, fault)} glow={hl.includes('torso')} />
      <line x1={j.shoulder[0]} y1={j.shoulder[1]} x2={j.neck[0]} y2={j.neck[1]} stroke={C.nearDark} stroke-width={8} stroke-linecap="round" />
      <circle cx={j.head[0]} cy={j.head[1]} r={9.5} fill={C.near} />
      {/* membres proches */}
      <Limb a={j.hip} b={j.knee} w={W_LIMB.th} color={segColor('th', hl, fault)} glow={hl.includes('th')} />
      <Limb a={j.knee} b={j.ankle} w={W_LIMB.sh} color={segColor('sh', hl, fault)} glow={hl.includes('sh')} />
      <Limb a={j.ankle} b={j.toe} w={6} color={C.nearDark} />
      <Limb a={j.shoulder} b={j.elbow} w={W_LIMB.ua} color={segColor('ua', hl, fault)} glow={hl.includes('ua')} />
      <Limb a={j.elbow} b={j.hand} w={W_LIMB.fa} color={segColor('fa', hl, fault)} glow={hl.includes('fa')} />
      <circle cx={j.hand[0]} cy={j.hand[1]} r={4.5} fill={C.nearDark} />
    </g>
  );
}

/** Vue de face (élévations latérales) : bras et jambes en miroir autour de l'axe du corps. */
function FrontFigure({ j, anim, props }: { j: Joints; anim: Anim; props: Prop[] }) {
  const cx = j.hip[0];
  const off = (p: P, dx: number): P => [p[0] + dx, p[1]];
  const mir = (p: P, dx: number): P => [2 * cx - p[0] - dx, p[1]];
  const sh = 15;
  const hp = 8;
  const hl = anim.hl;
  const db = props.some((p) => p.k === 'dumbbell');
  const arm = (f: (p: P, dx: number) => P) => (
    <g>
      <Limb a={f(j.shoulder, sh)} b={f(j.elbow, sh)} w={W_LIMB.ua} color={hl.includes('ua') ? C.lime : C.near} glow={hl.includes('ua')} />
      <Limb a={f(j.elbow, sh)} b={f(j.hand, sh)} w={W_LIMB.fa} color={C.near} />
      {db && <Dumbbell at={f(j.hand, sh)} />}
    </g>
  );
  const leg = (f: (p: P, dx: number) => P) => (
    <g>
      <Limb a={f(j.hip, hp)} b={f(j.knee, hp)} w={W_LIMB.th} color={C.near} />
      <Limb a={f(j.knee, hp)} b={f(j.ankle, hp)} w={W_LIMB.sh} color={C.near} />
    </g>
  );
  return (
    <g>
      {leg(off)}
      {leg(mir)}
      <path d={`M${cx - 17},${j.shoulder[1]} L${cx + 17},${j.shoulder[1]} L${cx + 10},${j.hip[1]} L${cx - 10},${j.hip[1]} Z`} fill={C.near} stroke={C.near} stroke-width={6} stroke-linejoin="round" />
      <line x1={cx} y1={j.shoulder[1]} x2={cx} y2={j.neck[1]} stroke={C.nearDark} stroke-width={8} />
      <circle cx={cx} cy={j.head[1]} r={9.5} fill={C.near} />
      {arm(off)}
      {arm(mir)}
    </g>
  );
}

export function ExerciseFigure(props: {
  anim: string;
  tempo: [number, number, number];
  playing?: boolean;
  speed?: number;
  showFault?: boolean;
  onPhase?: (p: 'concentric' | 'eccentric' | 'hold') => void;
  still?: 'A' | 'B';
}) {
  const anim = animFor(props.anim);
  const [ms, setMs] = useState(0);
  const phaseRef = useRef<string>('');
  const raf = useRef(0);
  const last = useRef<number | null>(null);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (props.still || props.playing === false || reduce) return;
    const loop = (t: number) => {
      if (last.current != null) setMs((m) => m + (t - (last.current as number)));
      last.current = t;
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [props.playing, props.still, reduce]);

  let k: number;
  let phase: 'concentric' | 'eccentric' | 'hold' = 'hold';
  if (props.still) k = props.still === 'A' ? 0 : 1;
  else if (reduce) k = 1;
  else {
    const c = cycle(anim, props.tempo, ms, props.speed ?? 1);
    k = c.k;
    phase = c.phase;
  }
  if (phase !== phaseRef.current) {
    phaseRef.current = phase;
    props.onPhase?.(phase);
  }
  let A = anim.A;
  let B = anim.B;
  const fault = !!(props.showFault && anim.fault);
  if (fault && anim.fault) {
    if (anim.fault.side === 'B') B = { ...B, ...anim.fault.pose };
    else A = { ...A, ...anim.fault.pose };
  }
  const pose = lerpPose(A, B, k);
  const j = solve(pose);

  return (
    <svg viewBox="0 0 240 200" class="figure" role="img" aria-label="رسم توضيحي متحرك للتمرين">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="floor" x1="0" x2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0" />
          <stop offset=".5" stop-color="#fff" stop-opacity=".22" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <radialGradient id="spot" cx=".5" cy=".9" r=".6">
          <stop offset="0" stop-color={C.lime} stop-opacity=".08" />
          <stop offset="1" stop-color={C.lime} stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="240" height="200" fill="url(#spot)" />
      <line x1="0" y1="180.5" x2="240" y2="180.5" stroke="url(#floor)" stroke-width="1" />
      {anim.props.map((p) => (
        <StaticProp p={p} />
      ))}
      {anim.view === 'front' ? <FrontFigure j={j} anim={anim} props={anim.props} /> : <SideFigure j={j} pose={pose} anim={anim} fault={fault} />}
      {anim.view !== 'front' && <DynamicProps props={anim.props} j={j} anim={anim} />}
    </svg>
  );
}
