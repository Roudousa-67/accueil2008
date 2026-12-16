import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { ArrowRight, CheckCircle2, Info, Minus, Plus, X, AlertTriangle } from 'lucide-preact';
import { back } from '../lib/router';
import { settings, toasts } from '../lib/store';

const BG = (k: string) => `./img/bg/${k}.webp`;

export function Hero(props: {
  bg: string;
  eyebrow: string;
  title: ComponentChildren;
  sub?: ComponentChildren;
  size?: 'compact' | 'tall';
  backTo?: string | false;
  actions?: ComponentChildren;
  children?: ComponentChildren;
  position?: string;
}) {
  const showBg = settings.value.backgroundsEnabled;
  return (
    <header class={`hero ${props.size ?? ''}`}>
      {showBg && <div class="hero__img" style={{ backgroundImage: `url(${BG(props.bg)})`, backgroundPosition: props.position }} />}
      <div class="hero__shade" />
      <div class="hero__top">
        {props.backTo !== false && props.backTo !== undefined ? (
          <button class="icon-btn" aria-label="رجوع" onClick={() => back(props.backTo || '/')}>
            <ArrowRight size={20} />
          </button>
        ) : (
          <span />
        )}
        <div class="row">{props.actions}</div>
      </div>
      <div class="hero__title fade-up">
        <span class="eyebrow">{props.eyebrow}</span>
        <h1 class="h1">{props.title}</h1>
        {props.sub && <p class="lead">{props.sub}</p>}
        {props.children}
      </div>
    </header>
  );
}

export function Section(props: { title: ComponentChildren; link?: { label: string; href: string }; children: ComponentChildren; eyebrow?: string }) {
  return (
    <section class="section">
      <div class="section__head">
        <div class="stack sm" style={{ gap: '2px' }}>
          {props.eyebrow && <span class="eyebrow plain dim">{props.eyebrow}</span>}
          <h2>{props.title}</h2>
        </div>
        {props.link && (
          <a class="section__link" href={'#' + props.link.href}>
            {props.link.label}
          </a>
        )}
      </div>
      {props.children}
    </section>
  );
}

export function Ring(props: { value: number; max: number; size?: number; stroke?: number; children?: ComponentChildren; silver?: boolean }) {
  const size = props.size ?? 120;
  const stroke = props.stroke ?? 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = props.max > 0 ? Math.min(1, Math.max(0, props.value / props.max)) : 0;
  const [p, setP] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setP(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);
  return (
    <div class="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle class="ring__track" cx={size / 2} cy={size / 2} r={r} fill="none" stroke-width={stroke} />
        <circle class={`ring__val ${props.silver ? 'silver' : ''}`} cx={size / 2} cy={size / 2} r={r} fill="none" stroke-width={stroke} stroke-dasharray={c} stroke-dashoffset={c * (1 - p)} />
      </svg>
      <div class="ring__center">{props.children}</div>
    </div>
  );
}

export function Bar(props: { value: number; max: number; silver?: boolean }) {
  const pct = props.max > 0 ? (props.value / props.max) * 100 : 0;
  return (
    <div class={`bar ${props.silver ? 'silver' : ''} ${pct > 110 ? 'over' : ''}`} role="progressbar" aria-valuenow={Math.round(pct)}>
      <i style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

export function Stat(props: { label: string; value: ComponentChildren; unit?: string; sub?: ComponentChildren }) {
  return (
    <div class="stat">
      <span class="stat__label">{props.label}</span>
      <span class="stat__value">
        {props.value}
        {props.unit && <small>{props.unit}</small>}
      </span>
      {props.sub && <span class="stat__sub">{props.sub}</span>}
    </div>
  );
}

export function Empty(props: { icon: ComponentChildren; title: string; text: string; action?: ComponentChildren }) {
  return (
    <div class="empty fade-up">
      <div class="empty__mark">{props.icon}</div>
      <div class="empty__title">{props.title}</div>
      <p class="empty__text">{props.text}</p>
      {props.action}
    </div>
  );
}

export function Skeleton(props: { h?: number; w?: string; style?: Record<string, string | number> }) {
  return <div class="skel" style={{ height: props.h ?? 80, width: props.w ?? '100%', ...props.style }} />;
}

export function PageSkeleton() {
  return (
    <div class="content" style={{ paddingTop: 24 }}>
      <Skeleton h={220} />
      <div class="grid-2">
        <Skeleton h={110} />
        <Skeleton h={110} />
      </div>
      <Skeleton h={160} />
    </div>
  );
}

export function Stepper(props: { value: number | null; onChange: (v: number | null) => void; step?: number; min?: number; max?: number; unit?: string; placeholder?: string; decimals?: number }) {
  const step = props.step ?? 1;
  const dec = props.decimals ?? (step < 1 ? 1 : 0);
  const clamp = (v: number) => Math.min(props.max ?? 9999, Math.max(props.min ?? 0, Math.round(v * 10 ** dec) / 10 ** dec));
  return (
    <div class="stepper">
      <button type="button" aria-label="إنقاص" onClick={() => props.onChange(clamp((props.value ?? 0) - step))}>
        <Minus size={18} />
      </button>
      <div class="stack" style={{ gap: 0, alignItems: 'center' }}>
        <input
          inputMode="decimal"
          value={props.value ?? ''}
          placeholder={props.placeholder ?? '—'}
          onInput={(e) => {
            const raw = (e.currentTarget as HTMLInputElement).value.replace(',', '.');
            if (raw === '') return props.onChange(null);
            const n = Number(raw);
            if (!Number.isNaN(n)) props.onChange(n);
          }}
        />
        {props.unit && <span class="unit">{props.unit}</span>}
      </div>
      <button type="button" aria-label="زيادة" onClick={() => props.onChange(clamp((props.value ?? 0) + step))}>
        <Plus size={18} />
      </button>
    </div>
  );
}

export function Toggle(props: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return <button type="button" role="switch" aria-checked={props.checked} aria-label={props.label} class="toggle" onClick={() => props.onChange(!props.checked)} />;
}

export function Segmented<T extends string | number>(props: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div class="segmented" role="group">
      {props.options.map((o) => (
        <button type="button" aria-pressed={o.value === props.value} onClick={() => props.onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chips<T extends string>(props: { options: { value: T; label: string }[]; value: T[]; onChange: (v: T[]) => void; wrap?: boolean }) {
  return (
    <div class={`chips ${props.wrap ? 'wrap' : ''}`}>
      {props.options.map((o) => {
        const on = props.value.includes(o.value);
        return (
          <button type="button" class="chip" aria-pressed={on} onClick={() => props.onChange(on ? props.value.filter((x) => x !== o.value) : [...props.value, o.value])}>
            {on && <CheckCircle2 size={14} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Sheet(props: { open: boolean; onClose: () => void; title?: string; children: ComponentChildren }) {
  useEffect(() => {
    if (!props.open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [props.open]);
  if (!props.open) return null;
  return (
    <>
      <div class="scrim" onClick={props.onClose} />
      <div class="sheet" role="dialog" aria-modal="true" aria-label={props.title}>
        <div class="sheet__grip" />
        {props.title && (
          <div class="row between" style={{ marginBottom: 16 }}>
            <h3 class="h2">{props.title}</h3>
            <button class="icon-btn sm" aria-label="إغلاق" onClick={props.onClose}>
              <X size={18} />
            </button>
          </div>
        )}
        {props.children}
      </div>
    </>
  );
}

export function Callout(props: { kind?: 'warn' | 'danger' | 'lime' | 'info'; children: ComponentChildren }) {
  const Icon = props.kind === 'warn' || props.kind === 'danger' ? AlertTriangle : Info;
  return (
    <div class={`callout ${props.kind ?? ''}`}>
      <Icon size={18} />
      <div>{props.children}</div>
    </div>
  );
}

export function Toasts() {
  return (
    <div class="toasts" aria-live="polite">
      {toasts.value.map((t) => (
        <div class={`toast ${t.kind}`} key={t.id}>
          {t.kind === 'err' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function Scale(props: { value: number | undefined; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <div class="stack sm">
      <div class="segmented" style={{ gridAutoColumns: '1fr' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" aria-pressed={props.value === n} onClick={() => props.onChange(n)}>
            <span class="num">{n}</span>
          </button>
        ))}
      </div>
      <div class="row between dim" style={{ fontSize: 'var(--fs-xs)' }}>
        <span>{props.low}</span>
        <span>{props.high}</span>
      </div>
    </div>
  );
}

export function fmt(n: number | null | undefined, d = 0): string {
  if (n == null || Number.isNaN(n)) return '—';
  return n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
}
