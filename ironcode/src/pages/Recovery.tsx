import { translate } from '../lib/i18n';
import { useEffect, useState } from 'preact/hooks';
import { BedDouble, Check, ChevronDown, Moon, Sun } from 'lucide-preact';
import type { DailyCheck } from '../lib/types';
import { profile, settings, toast } from '../lib/store';
import { addDays, hoursBetweenTimes, parse, today, WEEKDAYS_SHORT } from '../lib/date';
import { isTrainingDay, useChecks, useWorkouts } from '../lib/hooks';
import { patchDaily } from '../lib/actions';
import { MOBILITY, recoveryScore, SLEEP_TIPS, WARMUP_GENERAL } from '../domain/recovery';
import { BarChart } from '../components/charts';
import { Hero, Ring, Scale, Section, Skeleton } from '../components/ui';

export function Recovery() {
  const p = profile.value!;
  const d = today();
  const checks = useChecks();
  const workouts = useWorkouts();
  const saved = checks?.find((c) => c.date === d);
  const [c, setC] = useState<DailyCheck>({ date: d });
  const [routine, setRoutine] = useState<string | null>(null);
  useEffect(() => {
    if (saved) setC(saved);
  }, [saved?.date, checks?.length]);

  const set = async (patch: Partial<DailyCheck>) => {
    const next = { ...c, ...patch };
    if ((patch.bedtime || patch.wakeTime) && next.bedtime && next.wakeTime) next.sleepHours = Math.round(hoursBetweenTimes(next.bedtime, next.wakeTime) * 10) / 10;
    setC(next);
    await patchDaily(d, next);
  };

  const rec = workouts ? recoveryScore(c, workouts, d) : null;
  const last14 = Array.from({ length: 14 }, (_, k) => addDays(d, k - 13));
  const sleepBars = last14.map((x) => ({ label: (translate(WEEKDAYS_SHORT[parse(x).getDay()], settings.value.lang ?? 'ar') ?? WEEKDAYS_SHORT[parse(x).getDay()]).slice(0, 1), value: checks?.find((k) => k.date === x)?.sleepHours ?? 0, target: 7.5 }));
  const withSleep = (checks ?? []).filter((k) => k.sleepHours && k.date >= addDays(d, -7));
  const avg7 = withSleep.length ? withSleep.reduce((a, k) => a + (k.sleepHours ?? 0), 0) / withSleep.length : null;
  const training = isTrainingDay(p, d);
  let nextRest = d;
  for (let k = 0; k < 7; k++) if (!isTrainingDay(p, addDays(d, k))) { nextRest = addDays(d, k); break; }

  return (
    <div class="page">
      <Hero bg="recovery" eyebrow="SLEEP & RECOVERY" title="النوم والاستشفاء" sub="العضلة تُبنى في الراحة، لا في الحصة." backTo="/more" size="compact" />
      <div class="content stagger">
        <div class="card rec-hero">
          {!rec ? (
            <Skeleton h={120} />
          ) : (
            <>
              <Ring value={rec.score ?? 0} max={100} size={128} stroke={10} silver={rec.score == null}>
                <span class="num ring-big">{rec.score ?? '—'}</span>
                <span class="dim ring-small">/ 100</span>
              </Ring>
              <div class="stack grow" style={{ gap: 6 }}>
                <span class="eyebrow plain latin">RECOVERY SCORE</span>
                <strong class="h2">{rec.label}</strong>
                <span class="muted" style={{ fontSize: 'var(--fs-sm)' }}>{rec.advice}</span>
              </div>
            </>
          )}
        </div>
        {rec && rec.factors.length > 0 && (
          <div class="factors">
            {rec.factors.map((f) => (
              <div class={`factor ${f.impact}`}>
                <span class="dim">{f.label}</span>
                <b class="num">{f.value}</b>
              </div>
            ))}
          </div>
        )}
        <p class="dim" style={{ fontSize: 'var(--fs-xs)' }}>مؤشر تقديري (نوم 40٪، إحساس 45٪، حمل التدريب 15٪) — ليس قياساً طبياً.</p>

        <Section title="تسجيل اليوم" eyebrow="DAILY CHECK-IN">
          <div class="card stack lg">
            <div class="grid-2">
              <label class="field">
                <span class="row" style={{ gap: 6 }}>
                  <Moon size={14} /> نمت على
                </span>
                <input class="input num" type="time" value={c.bedtime ?? ''} onChange={(e) => set({ bedtime: e.currentTarget.value })} />
              </label>
              <label class="field">
                <span class="row" style={{ gap: 6 }}>
                  <Sun size={14} /> استيقظت على
                </span>
                <input class="input num" type="time" value={c.wakeTime ?? ''} onChange={(e) => set({ wakeTime: e.currentTarget.value })} />
              </label>
            </div>
            <div class="row between">
              <span class="muted">مدة النوم</span>
              <span class="num h3">{c.sleepHours != null ? `${c.sleepHours} س` : '—'}</span>
            </div>
            <div class="field">
              <span>جودة النوم</span>
              <Scale value={c.sleepQuality} onChange={(v) => set({ sleepQuality: v })} low="سيئة" high="ممتازة" />
            </div>
            <div class="field">
              <span>الآلام العضلية (DOMS)</span>
              <Scale value={c.soreness} onChange={(v) => set({ soreness: v })} low="لا شيء" high="شديدة" />
            </div>
            <div class="field">
              <span>التعب العام</span>
              <Scale value={c.fatigue} onChange={(v) => set({ fatigue: v })} low="نشيط" high="منهك" />
            </div>
            <div class="field">
              <span>الضغط النفسي</span>
              <Scale value={c.stress} onChange={(v) => set({ stress: v })} low="هادئ" high="مرتفع" />
            </div>
            <div class="hairline" />
            <div class="row between">
              <span>الإحماء قبل التمرين</span>
              <button type="button" role="switch" aria-checked={!!c.warmupDone} class="toggle" onClick={() => set({ warmupDone: !c.warmupDone })} />
            </div>
            <div class="row between">
              <span>تمارين المرونة</span>
              <button type="button" role="switch" aria-checked={!!c.mobilityDone} class="toggle" onClick={() => set({ mobilityDone: !c.mobilityDone })} />
            </div>
            <button class="btn btn-metal btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => toast('محفوظ تلقائياً')}>
              <Check size={14} /> يُحفظ تلقائياً
            </button>
          </div>
        </Section>

        <Section title="النوم — آخر 14 يوماً" eyebrow="SLEEP TRACKER">
          <div class="card stack">
            <BarChart bars={sleepBars} />
            <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
              <span class="muted">معدل 7 أيام</span>
              <span class="num">{avg7 ? `${avg7.toFixed(1)} س` : '—'}</span>
            </div>
          </div>
        </Section>

        <Section title="الراحة هذا الأسبوع" eyebrow="REST SCHEDULE">
          <div class="card stack">
            <div class="week-strip">
              {Array.from({ length: 7 }, (_, k) => addDays(d, k)).map((x) => (
                <div class={`week-day ${x === d ? 'is-today' : ''} ${isTrainingDay(p, x) ? 'planned' : 'rest'}`}>
                  <span>{WEEKDAYS_SHORT[parse(x).getDay()]}</span>
                  <i />
                </div>
              ))}
            </div>
            <span class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              {training ? `اليوم يوم تدريب. أقرب يوم راحة: ${nextRest === d ? 'اليوم' : WEEKDAYS_SHORT[parse(nextRest).getDay()]}.` : 'اليوم يوم راحة: مشي خفيف وروتين الاستشفاء أدناه.'}
            </span>
          </div>
        </Section>

        <Section title="الروتينات" eyebrow="WARM-UP · MOBILITY">
          {[WARMUP_GENERAL, ...MOBILITY].map((r) => {
            const open = routine === r.id;
            return (
              <article class="card supp">
                <button class="supp__head" onClick={() => setRoutine(open ? null : r.id)} aria-expanded={open}>
                  <BedDouble size={18} class="lime" />
                  <div class="stack grow" style={{ gap: 0, textAlign: 'right' }}>
                    <span class="eyebrow plain latin">{r.en}</span>
                    <strong>{r.ar}</strong>
                  </div>
                  <span class="num dim">~{r.minutes} د</span>
                  <ChevronDown size={18} class="supp__chev" />
                </button>
                {open && (
                  <ul class="list fade-up">
                    {r.items.map((it) => (
                      <li class="list-item" style={{ alignItems: 'flex-start' }}>
                        <div class="grow stack" style={{ gap: 0 }}>
                          <span>{it.name}</span>
                          {it.note && <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{it.note}</span>}
                        </div>
                        <span class="num dim">{it.dose}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </Section>

        <Section title="نصائح النوم" eyebrow="SLEEP HYGIENE">
          <div class="card">
            <ul class="bul">
              {SLEEP_TIPS.map((t) => (
                <li>{t}</li>
              ))}
            </ul>
          </div>
        </Section>
      </div>
    </div>
  );
}
