import { useState } from 'preact/hooks';
import { settings } from '../lib/store';
import { accentHex } from '../lib/theme';
import { fmtShort, parse } from '../lib/date';

export interface Series {
  name: string;
  color: string;
  points: { x: string; y: number }[]; // x = date iso
  dashed?: boolean;
  area?: boolean;
}

/** Courbe temporelle SVG (aucune dépendance). Axe des dates de gauche à droite. */
export function LineChart(props: { series: Series[]; height?: number; unit?: string; yPad?: number }) {
  const W = 340;
  const H = props.height ?? 180;
  const padL = 34;
  const padR = 10;
  const padT = 12;
  const padB = 24;
  const all = props.series.flatMap((s) => s.points);
  const [hover, setHover] = useState<number | null>(null);
  if (all.length === 0) return null;
  const xs = all.map((p) => parse(p.x).getTime());
  let x0 = Math.min(...xs);
  let x1 = Math.max(...xs);
  if (x0 === x1) {
    x0 -= 86400000 * 3;
    x1 += 86400000 * 3;
  }
  const ys = all.map((p) => p.y);
  const pad = props.yPad ?? Math.max(0.5, (Math.max(...ys) - Math.min(...ys)) * 0.15);
  const y0 = Math.min(...ys) - pad;
  const y1 = Math.max(...ys) + pad;
  const sx = (t: number) => padL + ((t - x0) / (x1 - x0)) * (W - padL - padR);
  const sy = (v: number) => padT + (1 - (v - y0) / (y1 - y0 || 1)) * (H - padT - padB);
  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => y0 + ((y1 - y0) * i) / ticks);
  const xTickN = Math.min(5, new Set(all.map((p) => p.x)).size);
  const xTicks = Array.from({ length: xTickN }, (_, i) => x0 + ((x1 - x0) * i) / Math.max(1, xTickN - 1));
  const main = props.series[0];
  const hp = hover != null ? main.points[hover] : null;

  return (
    <svg
      class="chart"
      viewBox={`0 0 ${W} ${H}`}
      onPointerMove={(e) => {
        const r = (e.currentTarget as SVGElement).getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * W;
        let best = 0;
        let bd = Infinity;
        main.points.forEach((p, i) => {
          const d = Math.abs(sx(parse(p.x).getTime()) - px);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        setHover(best);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <defs>
        {props.series.map((s, i) => (
          <linearGradient id={`g${i}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color={s.color} stop-opacity="0.28" />
            <stop offset="100%" stop-color={s.color} stop-opacity="0" />
          </linearGradient>
        ))}
      </defs>
      <g class="grid">
        {yTicks.map((v) => (
          <g>
            <line x1={padL} x2={W - padR} y1={sy(v)} y2={sy(v)} />
            <text x={padL - 6} y={sy(v) + 3} text-anchor="end">
              {Math.round(v * 10) / 10}
            </text>
          </g>
        ))}
        {xTicks.map((t) => {
          const d = new Date(t);
          return (
            <text x={sx(t)} y={H - 6} text-anchor="middle">
              {`${d.getDate()}/${d.getMonth() + 1}`}
            </text>
          );
        })}
      </g>
      {props.series.map((s, i) => {
        const pts = [...s.points].sort((a, b) => (a.x < b.x ? -1 : 1));
        if (!pts.length) return null;
        const d = pts.map((p, j) => `${j ? 'L' : 'M'}${sx(parse(p.x).getTime()).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
        const area = `${d} L${sx(parse(pts[pts.length - 1].x).getTime()).toFixed(1)},${H - padB} L${sx(parse(pts[0].x).getTime()).toFixed(1)},${H - padB} Z`;
        return (
          <g>
            {s.area && <path d={area} fill={`url(#g${i})`} />}
            <path d={d} fill="none" stroke={s.color} stroke-width={i === 0 ? 2.2 : 1.6} stroke-dasharray={s.dashed ? '4 4' : undefined} stroke-linejoin="round" stroke-linecap="round" />
            {i === 0 && pts.length <= 40 && pts.map((p) => <circle cx={sx(parse(p.x).getTime())} cy={sy(p.y)} r="2.6" fill="#060708" stroke={s.color} stroke-width="1.6" />)}
          </g>
        );
      })}
      {hp && (
        <g>
          <line x1={sx(parse(hp.x).getTime())} x2={sx(parse(hp.x).getTime())} y1={padT} y2={H - padB} stroke="rgba(255,255,255,.2)" />
          <circle cx={sx(parse(hp.x).getTime())} cy={sy(hp.y)} r="5" fill={main.color} />
          <rect x={Math.min(W - 92, Math.max(padL, sx(parse(hp.x).getTime()) - 44))} y={2} width="88" height="20" rx="6" fill="#1b1f25" stroke="rgba(255,255,255,.12)" />
          <text x={Math.min(W - 48, Math.max(padL + 44, sx(parse(hp.x).getTime())))} y={16} text-anchor="middle" style={{ fill: '#eef0f2', fontSize: '11px' }}>
            {`${fmtShort(hp.x)} · ${Math.round(hp.y * 10) / 10}${props.unit ?? ''}`}
          </text>
        </g>
      )}
    </svg>
  );
}

export function BarChart(props: { bars: { label: string; value: number; target?: number }[]; height?: number }) {
  const W = 340;
  const H = props.height ?? 150;
  const padB = 22;
  const padT = 10;
  const max = Math.max(1, ...props.bars.map((b) => Math.max(b.value, b.target ?? 0)));
  const bw = (W - 20) / props.bars.length;
  return (
    <svg class="chart" viewBox={`0 0 ${W} ${H}`}>
      {props.bars.map((b, i) => {
        const x = 10 + i * bw + bw * 0.2;
        const w = bw * 0.6;
        const h = ((H - padB - padT) * b.value) / max;
        const th = b.target != null ? ((H - padB - padT) * b.target) / max : 0;
        const met = b.target != null && b.value >= b.target;
        return (
          <g>
            {b.target != null && <rect x={x} y={H - padB - th} width={w} height={th} rx="5" fill="rgba(255,255,255,.06)" />}
            <rect x={x} y={H - padB - h} width={w} height={Math.max(0, h)} rx="5" fill={met ? accentHex(settings.value) : '#8a929c'} />
            <text x={x + w / 2} y={H - 6} text-anchor="middle">
              {b.label}
            </text>
            {b.value > 0 && (
              <text x={x + w / 2} y={H - padB - h - 4} text-anchor="middle" style={{ fill: '#b9bec6' }}>
                {b.value}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Moyenne mobile (lisse le poids quotidien). */
export function movingAverage(points: { x: string; y: number }[], days = 7): { x: string; y: number }[] {
  const sorted = [...points].sort((a, b) => (a.x < b.x ? -1 : 1));
  return sorted.map((p) => {
    const t = parse(p.x).getTime();
    const win = sorted.filter((q) => {
      const tq = parse(q.x).getTime();
      return tq <= t && tq > t - days * 86400000;
    });
    return { x: p.x, y: win.reduce((s, q) => s + q.y, 0) / win.length };
  });
}
