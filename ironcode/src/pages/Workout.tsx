import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AlertTriangle, ArrowRight, Check, ChevronDown, Info, Minus, Plus, Repeat, SkipForward, Trophy, X } from 'lucide-preact';
import type { ExerciseLog, SetLog, WorkoutLog } from '../lib/types';
import { kvGet } from '../lib/db';
import { profile, program, settings, toast } from '../lib/store';
import { useWorkouts } from '../lib/hooks';
import { discardActive, finishWorkout, saveActive } from '../lib/actions';
import { EXERCISE_BY_ID, EXERCISES, isTimed, MUSCLE_AR, type Slot } from '../data/exercises';
import { availableEquipment, bestE1rm, eligible, prescribe } from '../domain/program';
import { lastLogsFor, suggest } from '../domain/progression';
import { Callout, Empty, PageSkeleton, Sheet } from '../components/ui';
import { ExerciseFigure } from '../components/ExerciseFigure';
import { go } from '../lib/router';

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.18, 0.36].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.16);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {
    /* audio indisponible */
  }
}

export function Workout() {
  const [w, setW] = useState<WorkoutLog | null | undefined>(undefined);
  const workouts = useWorkouts();
  const [open, setOpen] = useState(0);
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [finishOpen, setFinishOpen] = useState(false);
  const [summary, setSummary] = useState<WorkoutLog | null>(null);
  const [swapIdx, setSwapIdx] = useState<number | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const saveT = useRef<number | undefined>(undefined);

  useEffect(() => {
    kvGet<WorkoutLog>('activeWorkout').then((x) => setW(x ?? null));
  }, []);

  // Minuteur de repos
  useEffect(() => {
    if (!rest) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= rest.end) {
        setRest(null);
        if (settings.value.restTimerVibrate) navigator.vibrate?.([200, 100, 200]);
        if (settings.value.restTimerSound) beep();
      }
    }, 250);
    return () => clearInterval(id);
  }, [rest]);
  // Chronomètre global
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  function update(next: WorkoutLog) {
    setW(next);
    clearTimeout(saveT.current);
    saveT.current = window.setTimeout(() => saveActive(next), 250);
  }
  function setEx(i: number, patch: Partial<ExerciseLog>) {
    if (!w) return;
    const ex = [...w.exercises];
    ex[i] = { ...ex[i], ...patch };
    update({ ...w, exercises: ex });
  }
  function setSet(i: number, k: number, patch: Partial<SetLog>) {
    if (!w) return;
    const sets = [...w.exercises[i].sets];
    sets[k] = { ...sets[k], ...patch };
    // Propager le poids aux séries suivantes non faites
    if (patch.weight !== undefined) for (let j = k + 1; j < sets.length; j++) if (!sets[j].done) sets[j] = { ...sets[j], weight: patch.weight };
    setEx(i, { sets });
  }
  function toggleDone(i: number, k: number) {
    const e = w!.exercises[i];
    const s = e.sets[k];
    const done = !s.done;
    setSet(i, k, { done, reps: done && s.reps == null ? e.repMax : s.reps });
    if (done) {
      const restSec = e.restSec ?? 90;
      setRest({ end: Date.now() + restSec * 1000, total: restSec });
      setNow(Date.now());
      const allDone = e.sets.every((x, j) => (j === k ? true : x.done));
      if (allDone && i < w!.exercises.length - 1) setTimeout(() => setOpen(i + 1), 400);
    }
  }

  const swapOptions = useMemo(() => {
    if (swapIdx == null || !w || !profile.value) return [];
    const e = w.exercises[swapIdx];
    const p = profile.value;
    const equip = availableEquipment(p.equipment, p.hasBench, p.hasPullupBar);
    const cur = EXERCISE_BY_ID[e.exerciseId];
    const slot = (e.slot ?? cur.slots[0]) as Slot;
    const used = new Set(w.exercises.map((x) => x.exerciseId));
    return EXERCISES.filter((x) => x.slots.includes(slot) && !used.has(x.id) && eligible(x, equip, p.injuries, w.phase));
  }, [swapIdx, w]);

  function doSwap(id: string) {
    if (swapIdx == null || !w || !profile.value) return;
    const ex = EXERCISE_BY_ID[id];
    const rx = prescribe(w.phase, ex, profile.value.goal, 'A', w.deload);
    const sg = suggest(ex, rx, workouts ?? [], settings.value.weightIncrementKg);
    const old = w.exercises[swapIdx];
    setEx(swapIdx, {
      exerciseId: id,
      targetSets: rx.sets,
      repMin: rx.repMin,
      repMax: rx.repMax,
      targetRir: rx.rir,
      restSec: rx.restSec,
      slot: old.slot,
      sets: Array.from({ length: rx.sets }, () => ({ weight: sg.weight, reps: null, rpe: null, done: false }))
    });
    setSwapIdx(null);
    toast('تم استبدال التمرين');
  }

  async function finish(difficulty: number, notes: string) {
    if (!w) return;
    const anyDone = w.exercises.some((e) => e.sets.some((s) => s.done));
    if (!anyDone) {
      toast('سجّل مجموعة واحدة على الأقل', 'err');
      return;
    }
    const saved = await finishWorkout({ ...w, difficulty, notes });
    setFinishOpen(false);
    setSummary(saved);
    window.scrollTo({ top: 0 });
  }

  if (w === undefined) return <PageSkeleton />;
  if (summary) return <Summary w={summary} history={workouts ?? []} />;
  if (w === null)
    return (
      <div class="page"><div class="content" style={{ paddingTop: 60 }}>
        <Empty icon={<Trophy size={26} />} title="لا توجد حصة جارية" text="ابدأ حصة اليوم من صفحة التدريب." action={<a class="btn btn-primary" href="#/training">صفحة التدريب</a>} />
      </div></div>
    );

  const total = w.exercises.reduce((n, e) => n + e.sets.length, 0);
  const done = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const elapsed = Math.floor((Date.now() - w.startedAt) / 1000);

  return (
    <div class="page workout">
      <header class="wk-head">
        <button class="icon-btn" aria-label="رجوع" onClick={() => go('/training')}>
          <ArrowRight size={20} />
        </button>
        <div class="stack grow" style={{ gap: 0 }}>
          <span class="eyebrow plain latin">LIVE SESSION{w.deload ? ' · DELOAD' : ''}</span>
          <strong>{w.dayTitle}</strong>
        </div>
        <div class="stack" style={{ gap: 0, alignItems: 'flex-end' }}>
          <span class="num wk-clock">
            {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
          </span>
          <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>
            {done}/{total} مج
          </span>
        </div>
      </header>
      <div class="wk-progress">
        <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>

      <div class="content" style={{ paddingBottom: 180 }}>
        {w.exercises.map((e, i) => {
          const ex = EXERCISE_BY_ID[e.exerciseId];
          if (!ex) return null;
          const timed = isTimed(ex);
          const rx = { sets: e.targetSets, repMin: e.repMin, repMax: e.repMax, rir: e.targetRir, restSec: e.restSec ?? 90 };
          const sg = suggest(ex, rx, workouts ?? [], settings.value.weightIncrementKg);
          const isOpen = open === i;
          const exDone = e.sets.length > 0 && e.sets.every((s) => s.done);
          const bw = ex.load === 'bodyweight';
          return (
            <article class={`card wk-ex ${isOpen ? 'open' : ''} ${exDone ? 'complete' : ''}`}>
              <button class="wk-ex__head" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                <span class="wk-ex__num num">{exDone ? <Check size={16} /> : String(i + 1).padStart(2, '0')}</span>
                <span class="stack grow" style={{ gap: 0, textAlign: 'right' }}>
                  <strong>{ex.ar}</strong>
                  <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                    <span class="num">{e.targetSets}</span> × <span class="num">{e.repMin}–{e.repMax}</span>
                    {timed ? ' ث' : ''} · RIR <span class="num">{e.targetRir}</span> · راحة <span class="num">{rx.restSec}</span>ث
                  </span>
                </span>
                <ChevronDown size={18} class="wk-ex__chev" />
              </button>
              {isOpen && (
                <div class="stack wk-ex__body">
                  <div class="row" style={{ gap: 12, alignItems: 'stretch' }}>
                    <a class="wk-fig" href={`#/exercise/${ex.id}`} aria-label="شرح التمرين">
                      <ExerciseFigure anim={ex.anim} tempo={ex.tempo} />
                    </a>
                    <div class="stack grow" style={{ gap: 6 }}>
                      <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{ex.primary.map((m) => MUSCLE_AR[m]).join('، ')}</span>
                      <p class={`sg sg-${sg.kind}`}>{sg.text}</p>
                      {sg.last && (
                        <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>
                          آخر مرة: {sg.last.sets.map((x) => `${x.w ?? 'BW'}×${x.r ?? '—'}`).join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div class="set-grid set-head">
                    <span>#</span>
                    <span>{bw ? 'إضافي كغ' : 'كغ'}</span>
                    <span>{timed ? 'ثانية' : 'تكرار'}</span>
                    <span>RPE</span>
                    <span />
                  </div>
                  {e.sets.map((s, k) => (
                    <div class={`set-grid set-row ${s.done ? 'done' : ''}`}>
                      <span class="num dim">{k + 1}</span>
                      <NumIn value={s.weight} step={ex.load === 'dumbbell' ? 1 : 2.5} onChange={(v) => setSet(i, k, { weight: v })} placeholder={bw ? '0' : '—'} />
                      <NumIn value={s.reps} step={timed ? 5 : 1} onChange={(v) => setSet(i, k, { reps: v })} placeholder={String(e.repMax)} />
                      <select class="rpe" value={s.rpe ?? ''} onChange={(ev) => setSet(i, k, { rpe: ev.currentTarget.value ? Number(ev.currentTarget.value) : null })} aria-label="RPE">
                        <option value="">—</option>
                        {[6, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((r) => (
                          <option value={r}>{r}</option>
                        ))}
                      </select>
                      <button class={`set-check ${s.done ? 'on' : ''}`} aria-label="مجموعة منجزة" aria-pressed={s.done} onClick={() => toggleDone(i, k)}>
                        <Check size={18} />
                      </button>
                    </div>
                  ))}
                  <div class="row" style={{ gap: 8 }}>
                    <button class="btn btn-ghost btn-sm" onClick={() => setEx(i, { sets: [...e.sets, { ...(e.sets.at(-1) ?? { weight: null, reps: null, rpe: null }), done: false }] })}>
                      <Plus size={14} /> مجموعة
                    </button>
                    {e.sets.length > 1 && (
                      <button class="btn btn-ghost btn-sm" onClick={() => setEx(i, { sets: e.sets.slice(0, -1) })}>
                        <Minus size={14} /> مجموعة
                      </button>
                    )}
                    <button class="btn btn-ghost btn-sm" onClick={() => setSwapIdx(i)}>
                      <Repeat size={14} /> استبدال
                    </button>
                  </div>
                  <div class="row between">
                    <span class="row" style={{ gap: 8 }}>
                      <AlertTriangle size={16} class={e.pain ? 'danger' : 'dim'} />
                      أحسست بألم (ليس تعباً عضلياً)
                    </span>
                    <button type="button" role="switch" aria-checked={e.pain} class="toggle" onClick={() => setEx(i, { pain: !e.pain })} />
                  </div>
                  {e.pain && <Callout kind="danger">توقف عن هذا التمرين إذا كان الألم حاداً أو في المفصل. لن يُرفع الوزن في المرة القادمة. إذا تكرر الألم استشر طبيباً أو أخصائي علاج طبيعي.</Callout>}
                  <input class="input" placeholder="ملاحظة على التمرين (اختياري)" value={e.notes} onInput={(ev) => setEx(i, { notes: ev.currentTarget.value })} />
                </div>
              )}
            </article>
          );
        })}

        <button class="btn btn-ghost btn-sm" style={{ alignSelf: 'center' }} onClick={() => setConfirmQuit(true)}>
          <X size={14} /> إلغاء الحصة
        </button>
      </div>

      <div class="wk-foot">
        {rest ? (
          <div class="rest">
            <svg viewBox="0 0 44 44" class="rest__ring">
              <circle cx="22" cy="22" r="19" />
              <circle cx="22" cy="22" r="19" class="v" stroke-dasharray={119.4} stroke-dashoffset={119.4 * (1 - Math.max(0, rest.end - now) / (rest.total * 1000))} />
            </svg>
            <div class="stack grow" style={{ gap: 0 }}>
              <span class="eyebrow plain latin">REST</span>
              <span class="num rest__time">
                {Math.floor(Math.max(0, rest.end - now) / 60000)}:{String(Math.ceil((Math.max(0, rest.end - now) % 60000) / 1000) % 60).padStart(2, '0')}
              </span>
            </div>
            <button class="btn btn-metal btn-sm" onClick={() => setRest({ ...rest, end: rest.end + 15000, total: rest.total + 15 })}>
              +15
            </button>
            <button class="icon-btn" aria-label="تخطي الراحة" onClick={() => setRest(null)}>
              <SkipForward size={18} />
            </button>
          </div>
        ) : (
          <button class="btn btn-primary btn-block" onClick={() => setFinishOpen(true)}>
            إنهاء الحصة
          </button>
        )}
      </div>

      <FinishSheet open={finishOpen} onClose={() => setFinishOpen(false)} onFinish={finish} done={done} total={total} />

      <Sheet open={swapIdx != null} onClose={() => setSwapIdx(null)} title="استبدال التمرين">
        {swapOptions.length === 0 ? (
          <p class="muted">لا يوجد بديل مناسب لمعداتك وقيودك لهذا النمط الحركي.</p>
        ) : (
          <ul class="list">
            {swapOptions.map((x) => (
              <li>
                <button class="list-item pressable" style={{ width: '100%' }} onClick={() => doSwap(x.id)}>
                  <div class="grow stack" style={{ gap: 2, textAlign: 'right' }}>
                    <span class="list-item__title">{x.ar}</span>
                    <span class="list-item__sub latin">{x.en}</span>
                  </div>
                  <Repeat size={16} class="dim" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Sheet>

      <Sheet open={confirmQuit} onClose={() => setConfirmQuit(false)} title="إلغاء الحصة؟">
        <p class="muted">ستُحذف كل المجموعات المسجلة في هذه الحصة ولن تُحفظ في السجل.</p>
        <div class="row" style={{ marginTop: 16, gap: 8 }}>
          <button class="btn btn-ghost grow" onClick={() => setConfirmQuit(false)}>
            رجوع
          </button>
          <button
            class="btn btn-danger grow"
            onClick={async () => {
              await discardActive();
              toast('تم إلغاء الحصة', 'info');
              go('/training');
            }}
          >
            إلغاء الحصة
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function NumIn(props: { value: number | null; onChange: (v: number | null) => void; step: number; placeholder?: string }) {
  return (
    <input
      class="set-in num"
      inputMode="decimal"
      value={props.value ?? ''}
      placeholder={props.placeholder}
      onInput={(e) => {
        const raw = e.currentTarget.value.replace(',', '.');
        if (raw === '') return props.onChange(null);
        const n = Number(raw);
        if (!Number.isNaN(n) && n >= 0 && n < 1000) props.onChange(n);
      }}
      onFocus={(e) => e.currentTarget.select()}
    />
  );
}

function FinishSheet(props: { open: boolean; onClose: () => void; onFinish: (d: number, n: string) => void; done: number; total: number }) {
  const [diff, setDiff] = useState(7);
  const [notes, setNotes] = useState('');
  return (
    <Sheet open={props.open} onClose={props.onClose} title="إنهاء الحصة">
      <div class="stack">
        {props.done < props.total && <Callout kind="info">أنجزت {props.done} من {props.total} مجموعة. المجموعات غير المنجزة لن تُحفظ.</Callout>}
        <div class="field">
          <span>صعوبة الحصة الإجمالية</span>
          <div class="diff-scale" dir="ltr">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <button aria-pressed={diff === n} onClick={() => setDiff(n)} class="num">
                {n}
              </button>
            ))}
          </div>
          <div class="row between dim" style={{ fontSize: 'var(--fs-xs)' }}>
            <span>سهلة جداً</span>
            <span>قصوى</span>
          </div>
        </div>
        <label class="field">
          <span>ملاحظات</span>
          <textarea class="textarea" rows={3} value={notes} onInput={(e) => setNotes(e.currentTarget.value)} placeholder="الطاقة، النوم، أي شيء مهم…" />
        </label>
        <button class="btn btn-primary btn-block" onClick={() => props.onFinish(diff, notes)}>
          حفظ الحصة
        </button>
      </div>
    </Sheet>
  );
}

function Summary({ w, history }: { w: WorkoutLog; history: WorkoutLog[] }) {
  const dur = Math.round(((w.finishedAt ?? Date.now()) - w.startedAt) / 60000);
  const sets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const vol = w.exercises.reduce((n, e) => n + e.sets.reduce((m, s) => m + (s.done ? (s.weight ?? 0) * (s.reps ?? 0) : 0), 0), 0);
  const prs = w.exercises
    .map((e) => {
      const now = bestE1rm(w, e.exerciseId);
      const prev = history.filter((h) => h.id !== w.id && h.finishedAt).reduce((m, h) => Math.max(m, bestE1rm(h, e.exerciseId)), 0);
      return { id: e.exerciseId, now, prev };
    })
    .filter((x) => x.now > 0 && x.prev > 0 && x.now > x.prev);
  const firsts = w.exercises.filter((e) => !lastLogsFor(history.filter((h) => h.id !== w.id), e.exerciseId, 1).length).length;
  return (
    <div class="page">
      <div class="summary">
        <div class="summary__bg" style={{ backgroundImage: 'url(./img/bg/deadlift.webp)' }} />
        <div class="hero__shade" />
        <div class="content stack lg" style={{ position: 'relative', paddingTop: 80 }}>
          <span class="eyebrow latin">SESSION COMPLETE</span>
          <h1 class="h-display">{w.dayTitle}</h1>
          <div class="grid-3">
            <div class="stat">
              <span class="stat__label">المدة</span>
              <span class="stat__value num">
                {dur}
                <small>د</small>
              </span>
            </div>
            <div class="stat">
              <span class="stat__label">المجموعات</span>
              <span class="stat__value num">{sets}</span>
            </div>
            <div class="stat">
              <span class="stat__label">الحجم</span>
              <span class="stat__value num">
                {Math.round(vol).toLocaleString('en-US')}
                <small>كغ</small>
              </span>
            </div>
          </div>
          {prs.length > 0 && (
            <div class="card card-metal stack">
              <span class="eyebrow plain latin">NEW BEST · 1RM تقديري</span>
              {prs.map((p) => (
                <div class="row between">
                  <span class="row" style={{ gap: 8 }}>
                    <Trophy size={16} class="lime" /> {EXERCISE_BY_ID[p.id]?.ar}
                  </span>
                  <span class="num">
                    {p.prev.toFixed(1)} ← <b class="lime">{p.now.toFixed(1)}</b>
                  </span>
                </div>
              ))}
            </div>
          )}
          {firsts > 0 && (
            <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              <Info size={14} /> {firsts} تمارين سُجلت لأول مرة: صارت مرجعاً للتقدم في الحصص القادمة.
            </p>
          )}
          <p class="muted">الآن: وجبة ما بعد التمرين (بروتين + كربوهيدرات)، ماء، ونوم جيد الليلة.</p>
          <div class="row" style={{ gap: 8 }}>
            <a class="btn btn-primary grow" href="#/">
              الرئيسية
            </a>
            <a class="btn btn-metal grow" href="#/meals">
              وجبة ما بعد التمرين
            </a>
          </div>
          <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
            المرحلة {program.value?.phase} · تم الحفظ محلياً
          </span>
        </div>
      </div>
    </div>
  );
}
