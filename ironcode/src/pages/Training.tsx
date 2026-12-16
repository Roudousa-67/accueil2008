import { useMemo, useState } from 'preact/hooks';
import { Check, ChevronLeft, Flame, Library, Lock as LockIcon, Play, RotateCcw, Timer, X } from 'lucide-preact';
import { profile, program, saveProgram, toast } from '../lib/store';
import { addDays, parse, today, WEEKDAYS_AR } from '../lib/date';
import { currentSession, isTrainingDay, useActiveWorkout, useChecks, useWorkouts } from '../lib/hooks';
import { startWorkout } from '../lib/actions';
import { buildSession, evaluateReadiness, isDeloadWeek, PHASES, splitFor } from '../domain/program';
import { WARMUP_GENERAL, WARMUP_SETS } from '../domain/recovery';
import { isTimed, MUSCLE_AR } from '../data/exercises';
import { Callout, Hero, Section, Sheet, Skeleton } from '../components/ui';
import { ExerciseFigure } from '../components/ExerciseFigure';
import { go } from '../lib/router';
import type { PhaseId } from '../lib/types';

export function Training() {
  const p = profile.value!;
  const s = program.value!;
  const d = today();
  const workouts = useWorkouts();
  const checks = useChecks();
  const active = useActiveWorkout();
  const base = useMemo(() => currentSession(p, s, d), [p, s, d]);
  const [pick, setPick] = useState<number | null>(null);
  const [evalOpen, setEvalOpen] = useState(false);
  const [warmOpen, setWarmOpen] = useState(false);
  const split = splitFor(p.daysPerWeek, s.phase);
  const deload = isDeloadWeek(s.phase, base.week);
  const session = pick == null ? base : buildSession(p, s.phase, pick, deload);
  const phase = PHASES[s.phase - 1];

  const avgSleep = useMemo(() => {
    const recent = (checks ?? []).filter((c) => c.sleepHours != null && c.date >= addDays(d, -14));
    return recent.length ? recent.reduce((a, c) => a + (c.sleepHours ?? 0), 0) / recent.length : null;
  }, [checks]);
  const readiness = workouts ? evaluateReadiness({ phase: s.phase, phaseStartedAt: s.phaseStartedAt, today: d, workouts, daysPerWeek: p.daysPerWeek, avgSleep }) : null;

  // Planning de la semaine : rotation projetée sur les prochains jours d'entraînement
  const upcoming: { date: string; title: string }[] = [];
  const doneToday = workouts?.some((w) => w.date === d && w.finishedAt);
  let rot = s.rotationIndex;
  for (let k = doneToday ? 1 : 0; upcoming.length < Math.min(7, p.daysPerWeek) && k < 14; k++) {
    const dd = addDays(d, k);
    if (isTrainingDay(p, dd)) {
      upcoming.push({ date: dd, title: split.days[rot % split.days.length].ar });
      rot++;
    }
  }

  async function begin() {
    if (active && active.dayKey !== session.key) {
      toast('عندك حصة جارية: أكملها أو ألغها أولاً', 'info');
      return go('/workout');
    }
    await startWorkout(session, s.phase);
    go('/workout');
  }

  async function advance() {
    if (s.phase >= 5) return;
    const next = (s.phase + 1) as PhaseId;
    const hist = s.history.map((h) => (h.endedAt ? h : { ...h, endedAt: d }));
    await saveProgram({ ...s, phase: next, phaseStartedAt: d, rotationIndex: 0, history: [...hist, { phase: next, startedAt: d }] });
    setEvalOpen(false);
    toast(`انتقلت إلى ${PHASES[next - 1].code}`);
  }
  async function stepBack() {
    if (s.phase <= 1) return;
    const prev = (s.phase - 1) as PhaseId;
    const hist = s.history.map((h) => (h.endedAt ? h : { ...h, endedAt: d }));
    await saveProgram({ ...s, phase: prev, phaseStartedAt: d, rotationIndex: 0, history: [...hist, { phase: prev, startedAt: d }] });
    setEvalOpen(false);
    toast(`رجعت إلى ${PHASES[prev - 1].code}`);
  }

  return (
    <div class="page">
      <Hero bg="training" eyebrow={`${phase.code} · ${phase.en}`} title={phase.ar} sub={`الأسبوع ${base.week}${phase.minWeeks ? ` من ${phase.minWeeks} على الأقل` : ''} · ${split.name}`} backTo={false} actions={<a class="icon-btn" href="#/library" aria-label="مكتبة التمارين"><Library size={20} /></a>} />
      <div class="content stagger">
        {/* Phases */}
        <div class="phase-track" role="list">
          {PHASES.map((ph) => (
            <div role="listitem" class={`phase-step ${ph.id < s.phase ? 'past' : ph.id === s.phase ? 'current' : ''}`}>
              <i>{ph.id < s.phase ? <Check size={12} /> : ph.id > s.phase ? <LockIcon size={11} /> : null}</i>
              <span class="latin">{String(ph.id).padStart(2, '0')}</span>
            </div>
          ))}
        </div>
        <div class="card stack">
          <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>{phase.focus}</p>
          {deload && <Callout kind="lime">أسبوع تخفيف: نفس التمارين بمجموعات أقل وأوزان أخف لتمكين الجسم من الاستشفاء.</Callout>}
          <button class="btn btn-metal btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setEvalOpen(true)}>
            تقييم الجاهزية للمرحلة التالية <ChevronLeft size={16} />
          </button>
        </div>

        {/* Session */}
        <Section title={pick == null ? 'الحصة القادمة' : 'حصة مختارة'} eyebrow={session.en}>
          <div class="chips scroll-x">
            {split.days.map((day, idx) => (
              <button class="chip" aria-pressed={session.index === idx} onClick={() => setPick(idx === base.index ? null : idx)}>
                {day.ar}
              </button>
            ))}
          </div>
          <div class="card stack" style={{ padding: 0, overflow: 'hidden' }}>
            <div class="session-head">
              <div class="stack" style={{ gap: 2 }}>
                <strong class="h3">{session.ar}</strong>
                <span class="dim row" style={{ gap: 12, fontSize: 'var(--fs-sm)' }}>
                  <span class="row" style={{ gap: 4 }}>
                    <Timer size={14} /> ~<span class="num">{session.estMinutes}</span> د
                  </span>
                  <span>
                    <span class="num">{session.exercises.reduce((n, e) => n + e.rx.sets, 0)}</span> مجموعة
                  </span>
                </span>
              </div>
              <button class="btn btn-primary" onClick={begin}>
                <Play size={16} /> {active ? 'متابعة' : 'ابدأ'}
              </button>
            </div>
            <ul class="list">
              {session.exercises.map(({ exercise, rx }, n) => (
                <li>
                  <a class="list-item pressable ex-row" href={`#/exercise/${exercise.id}`}>
                    <span class="ex-row__fig">
                      <ExerciseFigure anim={exercise.anim} tempo={exercise.tempo} still="B" />
                    </span>
                    <div class="grow stack" style={{ gap: 2 }}>
                      <span class="dim latin" style={{ fontSize: 'var(--fs-xs)' }}>
                        {String(n + 1).padStart(2, '0')} · {exercise.en}
                      </span>
                      <span class="list-item__title">{exercise.ar}</span>
                      <span class="list-item__sub">{exercise.primary.map((m) => MUSCLE_AR[m]).join('، ')}</span>
                    </div>
                    <div class="stack" style={{ gap: 0, alignItems: 'flex-end' }}>
                      <span class="num rx">
                        {rx.sets}×{isTimed(exercise) ? `${rx.repMin}–${rx.repMax}ث` : `${rx.repMin}–${rx.repMax}`}
                      </span>
                      <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>
                        RIR {rx.rir} · {rx.restSec}s
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <button class="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setWarmOpen(true)}>
            <Flame size={16} /> الإحماء قبل الحصة
          </button>
        </Section>

        <Section title="جدول الأيام القادمة" eyebrow="SCHEDULE">
          <div class="card">
            <ul class="list">
              {upcoming.map((u, k) => (
                <li class="list-item">
                  <span class={`sched-dot ${k === 0 ? 'on' : ''}`} />
                  <span class="grow">{u.title}</span>
                  <span class="dim">
                    {u.date === d ? 'اليوم' : u.date === addDays(d, 1) ? 'غداً' : WEEKDAYS_AR[parse(u.date).getDay()]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section title="سجل الحصص" eyebrow="HISTORY" link={{ label: 'التطور', href: '/progress' }}>
          {!workouts ? (
            <Skeleton h={120} />
          ) : workouts.filter((w) => w.finishedAt).length === 0 ? (
            <div class="card dim" style={{ fontSize: 'var(--fs-sm)' }}>
              لا توجد حصص مسجلة بعد. أول حصة تكملها ستظهر هنا مع الأوزان والتكرارات.
            </div>
          ) : (
            <div class="card">
              <ul class="list">
                {workouts
                  .filter((w) => w.finishedAt)
                  .slice(-6)
                  .reverse()
                  .map((w) => {
                    const sets = w.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
                    const vol = w.exercises.reduce((n, e) => n + e.sets.reduce((m, x) => m + (x.done ? (x.weight ?? 0) * (x.reps ?? 0) : 0), 0), 0);
                    return (
                      <li class="list-item">
                        <div class="grow stack" style={{ gap: 2 }}>
                          <span class="list-item__title">{w.dayTitle}</span>
                          <span class="list-item__sub">
                            {WEEKDAYS_AR[parse(w.date).getDay()]} {w.date.slice(8)}/{w.date.slice(5, 7)} · {Math.round(((w.finishedAt ?? w.startedAt) - w.startedAt) / 60000)} د
                          </span>
                        </div>
                        <div class="stack" style={{ gap: 0, alignItems: 'flex-end' }}>
                          <span class="num">{sets} مج</span>
                          <span class="num dim" style={{ fontSize: 'var(--fs-xs)' }}>
                            {Math.round(vol).toLocaleString('en-US')} كغ
                          </span>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </div>
          )}
        </Section>
      </div>

      <Sheet open={evalOpen} onClose={() => setEvalOpen(false)} title="تقييم الجاهزية">
        {!readiness ? (
          <Skeleton h={200} />
        ) : (
          <div class="stack">
            <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              الانتقال يتم فقط عند تحقق كل المعايير الأساسية. المعايير الاختيارية للمعلومة.
            </p>
            <ul class="list">
              {readiness.criteria.map((c) => (
                <li class="list-item" style={{ alignItems: 'flex-start' }}>
                  <span class={`crit ${c.pass ? 'pass' : 'fail'}`}>{c.pass ? <Check size={14} /> : <X size={14} />}</span>
                  <div class="grow stack" style={{ gap: 2 }}>
                    <span class="list-item__title">
                      {c.label} {!c.required && <span class="badge">اختياري</span>}
                    </span>
                    <span class="list-item__sub">{c.detail}</span>
                  </div>
                </li>
              ))}
            </ul>
            {s.phase >= 5 ? (
              <Callout kind="lime">أنت في المرحلة الأخيرة: البرنامج يتكيّف باستمرار مع هدفك.</Callout>
            ) : readiness.ready ? (
              <button class="btn btn-primary btn-block" onClick={advance}>
                الانتقال إلى {PHASES[s.phase].code}
              </button>
            ) : (
              <Callout kind="info">واصل في المرحلة الحالية. التطبيق يعيد التقييم مع كل حصة تسجّلها.</Callout>
            )}
            {s.phase > 1 && (
              <button class="btn btn-ghost btn-sm" onClick={stepBack}>
                <RotateCcw size={14} /> الرجوع للمرحلة السابقة (بعد انقطاع أو إصابة)
              </button>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={warmOpen} onClose={() => setWarmOpen(false)} title="الإحماء">
        <div class="stack">
          <span class="eyebrow plain latin">GENERAL · ~{WARMUP_GENERAL.minutes} MIN</span>
          <ul class="list">
            {WARMUP_GENERAL.items.map((it) => (
              <li class="list-item">
                <span class="grow">{it.name}</span>
                <span class="dim num">{it.dose}</span>
              </li>
            ))}
          </ul>
          <span class="eyebrow plain latin">RAMP-UP SETS · أول تمرين مركب</span>
          <ul class="list">
            {WARMUP_SETS.map((w) => (
              <li class="list-item">
                <span class="num grow">{w.pct ? `${w.pct}٪` : 'فارغ'}</span>
                <span class="num">{w.reps}</span>
                <span class="dim" style={{ fontSize: 'var(--fs-xs)', minWidth: 90, textAlign: 'left' }}>
                  {w.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </div>
  );
}
