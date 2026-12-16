import { useMemo, useState } from 'preact/hooks';
import { accentHex, accentOf } from '../lib/theme';
import { Camera, Plus, Ruler, Scale as ScaleIcon, Trash2, TrendingDown, TrendingUp } from 'lucide-preact';
import type { BodyLog } from '../lib/types';
import { del } from '../lib/db';
import { bump, profile, program, saveProfile, settings, toast } from '../lib/store';
import { addDays, fmtDate, today, weekStart } from '../lib/date';
import { useAsync, useBody, useWorkouts } from '../lib/hooks';
import { saveBody } from '../lib/actions';
import { all } from '../lib/db';
import { bestE1rm, PHASES } from '../domain/program';
import { EXERCISE_BY_ID } from '../data/exercises';
import { BarChart, LineChart, movingAverage } from '../components/charts';
import { Empty, Hero, Section, Segmented, Sheet, Skeleton, Stepper, fmt } from '../components/ui';

type Metric = 'weight' | 'chest' | 'waist' | 'arm' | 'thigh' | 'hips' | 'neck' | 'calf';
const METRIC_AR: Record<Metric, string> = { weight: 'الوزن', chest: 'الصدر', waist: 'الخصر', arm: 'الذراع', thigh: 'الفخذ', hips: 'الأرداف', neck: 'الرقبة', calf: 'السمانة' };
type Tab = 'body' | 'strength' | 'adherence' | 'timeline';

export function BodyProgress() {
  const p = profile.value!;
  const s = program.value!;
  const body = useBody();
  const workouts = useWorkouts();
  const photos = useAsync(async () => (await all('photos')).map((x) => x.date));
  const [tab, setTab] = useState<Tab>('body');
  const [metric, setMetric] = useState<Metric>('weight');
  const [period, setPeriod] = useState<28 | 84 | 0>(28);
  const [logOpen, setLogOpen] = useState(false);
  const [lift, setLift] = useState<string | null>(null);
  const d = today();

  const series = useMemo(() => (body ?? []).filter((b) => b[metric] != null).map((b) => ({ x: b.date, y: b[metric] as number })), [body, metric]);
  const from = period ? addDays(d, -period) : '0000';
  const inPeriod = (body ?? []).filter((b) => b.date >= from);
  const compare = (Object.keys(METRIC_AR) as Metric[])
    .map((m) => {
      const pts = inPeriod.filter((b) => b[m] != null);
      if (pts.length < 2) return null;
      return { m, a: pts[0][m] as number, b: pts.at(-1)![m] as number };
    })
    .filter(Boolean) as { m: Metric; a: number; b: number }[];

  // Force : e1RM par exercice
  const lifts = useMemo(() => {
    const map = new Map<string, { x: string; y: number }[]>();
    for (const w of (workouts ?? []).filter((x) => x.finishedAt)) {
      for (const e of w.exercises) {
        const v = bestE1rm(w, e.exerciseId);
        if (!v) continue;
        const arr = map.get(e.exerciseId) ?? [];
        const same = arr.find((q) => q.x === w.date);
        if (same) same.y = Math.max(same.y, v);
        else arr.push({ x: w.date, y: Math.round(v * 10) / 10 });
        map.set(e.exerciseId, arr);
      }
    }
    return [...map.entries()].map(([id, pts]) => ({ id, pts, first: pts[0].y, best: Math.max(...pts.map((q) => q.y)) })).sort((a, b) => b.pts.length - a.pts.length);
  }, [workouts]);
  const selLift = lifts.find((l) => l.id === lift) ?? lifts[0];

  // Assiduité : 8 dernières semaines
  const weeks = Array.from({ length: 8 }, (_, k) => weekStart(addDays(d, -7 * (7 - k))));
  const adherence = weeks.map((ws) => ({ label: `${ws.slice(8)}/${ws.slice(5, 7)}`, value: (workouts ?? []).filter((w) => w.finishedAt && w.date >= ws && w.date < addDays(ws, 7)).length, target: p.daysPerWeek }));
  const totalDone = (workouts ?? []).filter((w) => w.finishedAt && w.date >= weeks[0]).length;
  const totalPlanned = p.daysPerWeek * 8;

  // Chronologie de transformation
  const timeline = useMemo(() => {
    const ev: { date: string; title: string; sub?: string; major?: boolean }[] = [];
    ev.push({ date: p.createdAt, title: 'اليوم الأول', sub: `${p.weightKg} كغ · الهدف ${p.targetWeightKg} كغ`, major: true });
    for (const h of s.history) ev.push({ date: h.startedAt, title: `${PHASES[h.phase - 1].code} — ${PHASES[h.phase - 1].ar}`, major: true });
    const fw = (workouts ?? []).find((w) => w.finishedAt);
    if (fw) ev.push({ date: fw.date, title: 'أول حصة مسجّلة', sub: fw.dayTitle });
    const n = (workouts ?? []).filter((w) => w.finishedAt).length;
    [10, 25, 50, 100, 200].forEach((k) => {
      const w = (workouts ?? []).filter((x) => x.finishedAt)[k - 1];
      if (w) ev.push({ date: w.date, title: `${k} حصة مكتملة` });
    });
    const ws = (body ?? []).filter((b) => b.weight);
    if (ws.length) {
      let ref = p.weightKg;
      for (const b of ws) {
        if (Math.abs((b.weight ?? ref) - ref) >= 2) {
          ev.push({ date: b.date, title: `${b.weight! > ref ? '+' : '−'}${Math.abs(b.weight! - ref).toFixed(1)} كغ`, sub: `${fmt(b.weight, 1)} كغ` });
          ref = b.weight!;
        }
      }
    }
    const ph = photos ?? [];
    if (ph.length) ev.push({ date: [...ph].sort()[0], title: 'أول صورة مقارنة', sub: `${ph.length} صورة في المعرض` });
    if (n === 0) ev.push({ date: d, title: 'الخطوة التالية', sub: 'أكمل أول حصة لبدء تسجيل التطور' });
    return ev.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [p, s, workouts, body, photos]);

  const latest = (body ?? []).filter((b) => b.weight).at(-1);

  return (
    <div class="page">
      <Hero bg="progress" eyebrow="BODY PROGRESS" title="التطور" sub={latest ? `آخر وزن ${fmt(latest.weight, 1)} كغ · ${fmtDate(latest.date)}` : 'سجّل وزنك وقياساتك أسبوعياً، في نفس الظروف'} backTo={false} actions={<a class="icon-btn" href="#/gallery" aria-label="معرض الصور"><Camera size={20} /></a>} />
      <div class="content stagger">
        <button class="btn btn-primary btn-block" onClick={() => setLogOpen(true)}>
          <Plus size={16} /> تسجيل وزن / قياسات
        </button>
        <div class="tabs" role="tablist">
          {(
            [
              ['body', 'الجسم'],
              ['strength', 'القوة'],
              ['adherence', 'الالتزام'],
              ['timeline', 'المسار']
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </div>

        {tab === 'body' &&
          (!body ? (
            <Skeleton h={220} />
          ) : body.length === 0 ? (
            <Empty icon={<ScaleIcon size={24} />} title="لا قياسات بعد" text="الوزن صباحاً بعد الحمام وقبل الأكل، والقياسات مرة في الأسبوع بنفس الشريط." action={<button class="btn btn-primary btn-sm" onClick={() => setLogOpen(true)}>أول تسجيل</button>} />
          ) : (
            <div class="stack fade-up">
              <div class="chips scroll-x">
                {(Object.keys(METRIC_AR) as Metric[]).map((m) => (
                  <button class="chip" aria-pressed={metric === m} onClick={() => setMetric(m)} disabled={!body.some((b) => b[m] != null)}>
                    {METRIC_AR[m]}
                  </button>
                ))}
              </div>
              <div class="card">
                {series.length === 0 ? (
                  <p class="dim">لا توجد بيانات لهذا القياس.</p>
                ) : (
                  <>
                    <LineChart
                      unit={metric === 'weight' ? 'كغ' : 'سم'}
                      series={[
                        { name: METRIC_AR[metric], color: '#8a929c', points: series },
                        ...(metric === 'weight' && series.length > 2 ? [{ name: 'معدل 7 أيام', color: accentHex(settings.value), points: movingAverage(series, 7) }] : []),
                        ...(metric === 'weight' ? [{ name: 'الهدف', color: `rgba(${accentOf(settings.value).rgb.join(',')},.35)`, dashed: true, points: [{ x: series[0].x, y: p.targetWeightKg }, { x: series.at(-1)!.x, y: p.targetWeightKg }] }] : [])
                      ]}
                    />
                    {metric === 'weight' && (
                      <div class="legend">
                        <span>
                          <i style={{ background: '#8a929c' }} /> يومي
                        </span>
                        <span>
                          <i style={{ background: accentHex(settings.value) }} /> معدل 7 أيام
                        </span>
                        <span>
                          <i style={{ background: `rgba(${accentOf(settings.value).rgb.join(',')},.35)` }} /> الهدف
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div class="row between">
                <strong>مقارنة الفترات</strong>
                <Segmented<28 | 84 | 0> value={period} onChange={setPeriod} options={[{ value: 28, label: '4 أسابيع' }, { value: 84, label: '12 أسبوع' }, { value: 0, label: 'الكل' }]} />
              </div>
              {compare.length === 0 ? (
                <div class="card dim" style={{ fontSize: 'var(--fs-sm)' }}>تحتاج تسجيلين على الأقل في هذه الفترة.</div>
              ) : (
                <div class="grid-2">
                  {compare.map((c) => {
                    const diff = c.b - c.a;
                    const Icon = diff >= 0 ? TrendingUp : TrendingDown;
                    return (
                      <div class="card stack sm">
                        <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{METRIC_AR[c.m]}</span>
                        <span class="num stat-num">
                          {fmt(c.b, 1)}
                          <small class="dim"> {c.m === 'weight' ? 'كغ' : 'سم'}</small>
                        </span>
                        <span class="row num" style={{ gap: 4, fontSize: 'var(--fs-xs)' }}>
                          <Icon size={13} /> {diff >= 0 ? '+' : ''}
                          {diff.toFixed(1)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              <Section title="السجل" eyebrow="LOG">
                <div class="card">
                  <ul class="list">
                    {[...body].reverse().slice(0, 30).map((b) => (
                      <li class="list-item">
                        <span class="num dim" style={{ minWidth: 70 }}>{fmtDate(b.date)}</span>
                        <span class="grow num" style={{ fontSize: 'var(--fs-sm)' }}>
                          {(Object.keys(METRIC_AR) as Metric[])
                            .filter((m) => b[m] != null)
                            .map((m) => `${METRIC_AR[m]} ${fmt(b[m] as number, 1)}`)
                            .join(' · ')}
                          {b.custom && Object.entries(b.custom).map(([k, v]) => ` · ${k} ${v}`)}
                        </span>
                        <button class="icon-btn sm" aria-label="حذف" onClick={async () => { await del('body', b.id); bump(); toast('تم الحذف', 'info'); }}>
                          <Trash2 size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </Section>
            </div>
          ))}

        {tab === 'strength' &&
          (lifts.length === 0 ? (
            <Empty icon={<TrendingUp size={24} />} title="لا بيانات قوة بعد" text="سجّل الأوزان والتكرارات في حصصك ليظهر 1RM التقديري لكل تمرين." />
          ) : (
            <div class="stack fade-up">
              <div class="chips scroll-x">
                {lifts.map((l) => (
                  <button class="chip" aria-pressed={selLift?.id === l.id} onClick={() => setLift(l.id)}>
                    {EXERCISE_BY_ID[l.id]?.ar ?? l.id}
                  </button>
                ))}
              </div>
              {selLift && (
                <div class="card stack">
                  <div class="row between">
                    <strong>{EXERCISE_BY_ID[selLift.id]?.ar}</strong>
                    <span class="num lime">
                      {selLift.first !== selLift.best ? `+${(((selLift.best - selLift.first) / selLift.first) * 100).toFixed(0)}٪` : '—'}
                    </span>
                  </div>
                  {selLift.pts.length > 1 ? <LineChart unit="كغ" series={[{ name: '1RM', color: accentHex(settings.value), points: selLift.pts, area: true }]} /> : <p class="dim">نقطة واحدة فقط حتى الآن.</p>}
                  <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>1RM تقديري بمعادلة Epley من أفضل مجموعة في كل حصة — مؤشر للتطور، لا تختبره فعلياً.</span>
                </div>
              )}
              <div class="card">
                <ul class="list">
                  {lifts.slice(0, 12).map((l) => (
                    <li class="list-item">
                      <span class="grow">{EXERCISE_BY_ID[l.id]?.ar}</span>
                      <span class="num dim">{l.first}</span>
                      <span class="dim">←</span>
                      <span class="num">{l.best} كغ</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

        {tab === 'adherence' && (
          <div class="stack fade-up">
            <div class="card stack">
              <div class="row between">
                <strong>آخر 8 أسابيع</strong>
                <span class="num">{Math.round((totalDone / totalPlanned) * 100)}٪</span>
              </div>
              <BarChart bars={adherence} />
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                {totalDone} حصة من {totalPlanned} مخططة. المستطيل الشفاف = الهدف الأسبوعي ({p.daysPerWeek}).
              </span>
            </div>
          </div>
        )}

        {tab === 'timeline' && (
          <div class="card fade-up">
            <span class="eyebrow plain latin" style={{ marginBottom: 16, display: 'block' }}>TRANSFORMATION TIMELINE</span>
            <div class="timeline">
              {timeline.map((e) => (
                <div class={`tl-item ${e.major ? 'major' : ''}`}>
                  <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>{fmtDate(e.date, true)}</span>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                  {e.sub && <div class="muted" style={{ fontSize: 'var(--fs-sm)' }}>{e.sub}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <LogSheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        last={latest}
        onSave={async (log) => {
          await saveBody(log);
          const isLatest = !latest || log.date >= latest.date;
          if (log.weight && isLatest) await saveProfile({ ...p, weightKg: log.weight });
          toast('تم الحفظ — الأهداف الغذائية تتبع وزنك الحالي');
          setLogOpen(false);
        }}
      />
    </div>
  );
}

function LogSheet(props: { open: boolean; onClose: () => void; last?: BodyLog; onSave: (l: Partial<BodyLog> & { date: string }) => void }) {
  const [date, setDate] = useState(today());
  const [v, setV] = useState<Partial<Record<Metric, number | null>>>({});
  const [cName, setCName] = useState('');
  const [cVal, setCVal] = useState<number | null>(null);
  const set = (m: Metric, x: number | null) => setV({ ...v, [m]: x });
  return (
    <Sheet open={props.open} onClose={props.onClose} title="تسجيل">
      <div class="stack">
        <label class="field">
          <span>التاريخ</span>
          <input class="input num" type="date" value={date} max={today()} onChange={(e) => setDate(e.currentTarget.value)} />
        </label>
        <div class="field">
          <span>الوزن (كغ)</span>
          <Stepper value={v.weight ?? null} placeholder={props.last?.weight ? String(props.last.weight) : '—'} onChange={(x) => set('weight', x)} step={0.1} max={300} decimals={1} />
        </div>
        <span class="row muted" style={{ gap: 6, fontSize: 'var(--fs-sm)' }}>
          <Ruler size={14} /> القياسات (سم) — اختيارية
        </span>
        <div class="grid-2">
          {(['chest', 'waist', 'arm', 'thigh', 'hips', 'neck', 'calf'] as Metric[]).map((m) => (
            <label class="field">
              <span>{METRIC_AR[m]}</span>
              <Stepper value={v[m] ?? null} onChange={(x) => set(m, x)} step={0.5} max={250} decimals={1} />
            </label>
          ))}
        </div>
        <div class="grid-2">
          <label class="field">
            <span>قياس مخصص</span>
            <input class="input" value={cName} placeholder="الاسم (مثلاً: الساعد)" onInput={(e) => setCName(e.currentTarget.value)} />
          </label>
          <label class="field">
            <span>القيمة</span>
            <Stepper value={cVal} onChange={setCVal} step={0.5} max={300} decimals={1} />
          </label>
        </div>
        <button
          class="btn btn-primary btn-block"
          disabled={!Object.values(v).some((x) => x != null && x > 0) && !(cName && cVal)}
          onClick={() => {
            const clean: Partial<BodyLog> & { date: string } = { date };
            for (const [k, x] of Object.entries(v)) if (x != null && x > 0) (clean as Record<string, unknown>)[k] = x;
            if (cName.trim() && cVal) clean.custom = { [cName.trim()]: cVal };
            props.onSave(clean);
            setV({});
            setCName('');
            setCVal(null);
          }}
        >
          حفظ
        </button>
      </div>
    </Sheet>
  );
}
