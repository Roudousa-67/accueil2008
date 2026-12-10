import { useMemo } from 'preact/hooks';
import { ChevronLeft, Droplets, Moon, Play, Plus, Scale, Timer, Dumbbell, Bot, Utensils, BedDouble, UserRound, Settings2 } from 'lucide-preact';
import { profile, program, settings, targets } from '../lib/store';
import { addDays, fmtDate, greeting, today, weekStart, WEEKDAYS_SHORT, parse } from '../lib/date';
import { currentSession, isTrainingDay, useActiveWorkout, useBody, useChecks, useFoodDay, useWorkouts, useAsync } from '../lib/hooks';
import { addWater, customFoodMap } from '../lib/actions';
import { totalsOf } from '../domain/mealplan';
import { recoveryScore } from '../domain/recovery';
import { PHASES } from '../domain/program';
import { Bar, Hero, Ring, Section, Skeleton, fmt } from '../components/ui';
import { go } from '../lib/router';

export function Dashboard() {
  const p = profile.value!;
  const s = program.value!;
  const t = targets.value!;
  const d = today();
  const workouts = useWorkouts();
  const body = useBody();
  const checks = useChecks();
  const food = useFoodDay(d);
  const active = useActiveWorkout();
  const custom = useAsync(customFoodMap);

  const doneToday = workouts?.some((w) => w.date === d && w.finishedAt);
  const trainingToday = isTrainingDay(p, d);
  const session = useMemo(() => currentSession(p, s, d), [p, s, d]);
  const phase = PHASES[s.phase - 1];

  // Prochaine séance planifiée
  let nextDate = d;
  if (!trainingToday || doneToday) {
    for (let k = 1; k <= 7; k++) {
      if (isTrainingDay(p, addDays(d, k))) {
        nextDate = addDays(d, k);
        break;
      }
    }
  }

  const tot = totalsOf(food?.entries ?? [], custom);
  const check = checks?.find((c) => c.date === d);
  const water = check?.waterMl ?? 0;
  const waterTarget = t.waterMl + (trainingToday ? t.waterTrainingExtraMl : 0);
  const rec = workouts && checks ? recoveryScore(check, workouts, d) : null;
  const lastBody = body?.filter((b) => b.weight).at(-1);
  const curWeight = lastBody?.weight ?? p.weightKg;
  const prevBody = body?.filter((b) => b.weight && b.date <= addDays(d, -7)).at(-1);

  const ws = weekStart(d);
  const weekDays = Array.from({ length: 7 }, (_, k) => addDays(ws, k));
  const weekDone = workouts?.filter((w) => w.finishedAt && w.date >= ws).length ?? 0;

  return (
    <div class="page">
      <Hero bg="dashboard" eyebrow={`${phase.code} · الأسبوع ${session.week}`} title={`${greeting()}${p.name ? '، ' + p.name : ''}`} sub={fmtDate(d, true)}
        backTo={false}
        actions={
          <>
            <a class="icon-btn" href="#/profile" aria-label="ملفي الشخصي">
              <UserRound size={20} />
            </a>
            <a class="icon-btn" href="#/settings" aria-label="الإعدادات">
              <Settings2 size={20} />
            </a>
          </>
        }
      />
      <div class="content stagger">
        {active && (
          <button class="card card-glass pressable resume" onClick={() => go('/workout')}>
            <span class="pulse" />
            <div class="grow stack" style={{ gap: 2 }}>
              <span class="eyebrow plain latin">IN PROGRESS</span>
              <strong>{active.dayTitle}</strong>
            </div>
            <span class="btn btn-primary btn-sm">
              متابعة <Play size={14} />
            </span>
          </button>
        )}

        {/* Séance du jour */}
        {!workouts ? (
          <Skeleton h={190} />
        ) : trainingToday && !doneToday ? (
          <a class="card card-photo pressable today-card" href="#/training">
            <div class="card-photo__img" style={settings.value.backgroundsEnabled ? { backgroundImage: 'url(./img/bg/workout.webp)' } : undefined} />
            <div class="today-card__body">
              <span class="eyebrow latin">TODAY · {session.en}</span>
              <div class="h1">{session.ar}</div>
              <div class="row muted" style={{ gap: 16, fontSize: 'var(--fs-sm)' }}>
                <span class="row" style={{ gap: 6 }}>
                  <Dumbbell size={15} /> <span class="num">{session.exercises.length}</span> تمارين
                </span>
                <span class="row" style={{ gap: 6 }}>
                  <Timer size={15} /> ~<span class="num">{session.estMinutes}</span> د
                </span>
                {session.deload && <span class="badge">أسبوع تخفيف</span>}
              </div>
              <div class="row" style={{ marginTop: 8 }}>
                <span class="btn btn-primary">
                  <Play size={16} /> ابدأ الحصة
                </span>
              </div>
            </div>
          </a>
        ) : (
          <div class="card card-metal stack">
            <span class="eyebrow plain latin">{doneToday ? 'SESSION COMPLETE' : 'REST DAY'}</span>
            <div class="h2">{doneToday ? 'حصة اليوم مكتملة' : 'يوم راحة'}</div>
            <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              {doneToday ? 'ركّز الآن على وجبة ما بعد التمرين، الماء والنوم.' : 'الاستشفاء جزء من البرنامج: مشي خفيف وتمارين مرونة.'}
            </p>
            <div class="hairline" />
            <div class="row between">
              <span class="muted">الحصة القادمة</span>
              <span>
                {WEEKDAYS_SHORT[parse(nextDate).getDay()]} · {session.ar}
              </span>
            </div>
            <a class="btn btn-metal btn-sm" href={doneToday ? '#/progress' : '#/recovery'} style={{ alignSelf: 'flex-start' }}>
              {doneToday ? 'شوف تطورك' : 'روتين الاستشفاء'} <ChevronLeft size={16} />
            </a>
          </div>
        )}

        {/* Nutrition */}
        <Section title="تغذية اليوم" eyebrow="NUTRITION" link={{ label: 'التفاصيل', href: '/nutrition' }}>
          <a class="card pressable nut-card" href="#/nutrition">
            <Ring value={tot.kcal} max={t.kcal} size={124}>
              <span class="num ring-big">{fmt(tot.kcal)}</span>
              <span class="dim ring-small">/ {fmt(t.kcal)} kcal</span>
            </Ring>
            <div class="stack grow" style={{ gap: 12 }}>
              <MacroLine label="بروتين" v={tot.p} max={t.protein} />
              <MacroLine label="كربوهيدرات" v={tot.c} max={t.carbs} silver />
              <MacroLine label="دهون" v={tot.f} max={t.fat} silver />
            </div>
          </a>
          <div class="grid-2">
            <div class="card stack sm">
              <div class="row between">
                <span class="row muted" style={{ gap: 6 }}>
                  <Droplets size={16} /> الماء
                </span>
                <button class="icon-btn sm" aria-label="أضف 250 مل" onClick={() => addWater(d, 250)}>
                  <Plus size={16} />
                </button>
              </div>
              <span class="num stat-num">
                {(water / 1000).toFixed(2)}
                <small class="dim"> / {(waterTarget / 1000).toFixed(1)} ل</small>
              </span>
              <Bar value={water} max={waterTarget} />
            </div>
            <a class="card stack sm pressable" href="#/progress">
              <span class="row muted" style={{ gap: 6 }}>
                <Scale size={16} /> الوزن الحالي
              </span>
              <span class="num stat-num">
                {fmt(curWeight, 1)}
                <small class="dim"> كغ</small>
              </span>
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                {prevBody?.weight ? `${curWeight - prevBody.weight >= 0 ? '+' : ''}${(curWeight - prevBody.weight).toFixed(1)} كغ منذ أسبوع` : `الهدف ${p.targetWeightKg} كغ`}
              </span>
            </a>
          </div>
        </Section>

        {/* Semaine */}
        <Section title="هذا الأسبوع" eyebrow="WEEKLY PROGRESS">
          <div class="card stack">
            <div class="week-strip">
              {weekDays.map((wd) => {
                const planned = isTrainingDay(p, wd);
                const done = workouts?.some((w) => w.date === wd && w.finishedAt);
                return (
                  <div class={`week-day ${wd === d ? 'is-today' : ''} ${done ? 'done' : planned ? 'planned' : ''}`}>
                    <span>{WEEKDAYS_SHORT[parse(wd).getDay()]}</span>
                    <i />
                  </div>
                );
              })}
            </div>
            <div class="row between">
              <span class="muted">الحصص المنجزة</span>
              <span class="num">
                {weekDone} / {p.daysPerWeek}
              </span>
            </div>
            <Bar value={weekDone} max={p.daysPerWeek} />
          </div>
        </Section>

        {/* Récupération */}
        <Section title="حالة الاستشفاء" eyebrow="RECOVERY" link={{ label: 'سجّل اليوم', href: '/recovery' }}>
          {!rec ? (
            <Skeleton h={110} />
          ) : (
            <a class="card pressable row" href="#/recovery" style={{ gap: 18 }}>
              <Ring value={rec.score ?? 0} max={100} size={84} stroke={7} silver={rec.score == null}>
                <span class="num" style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                  {rec.score ?? '—'}
                </span>
              </Ring>
              <div class="stack grow" style={{ gap: 4 }}>
                <strong>{rec.label}</strong>
                <span class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
                  {rec.advice}
                </span>
                {check?.sleepHours != null && (
                  <span class="row dim" style={{ gap: 6, fontSize: 'var(--fs-xs)' }}>
                    <Moon size={14} /> نوم {check.sleepHours} س
                  </span>
                )}
              </div>
            </a>
          )}
        </Section>

        <Section title="وصول سريع" eyebrow="SHORTCUTS">
          <div class="grid-2">
            <Quick href="/meals" icon={<Utensils size={20} />} title="خطة الوجبات" sub="6 وجبات محسوبة" />
            <Quick href="/library" icon={<Dumbbell size={20} />} title="مكتبة التمارين" sub="شرح وحركة" />
            <Quick href="/recovery" icon={<BedDouble size={20} />} title="النوم والاستشفاء" sub="سجّل يومك" />
            <Quick href="/coach" icon={<Bot size={20} />} title="المدرب الشخصي" sub="اسأل عن برنامجك" />
          </div>
        </Section>
      </div>
    </div>
  );
}

function MacroLine(props: { label: string; v: number; max: number; silver?: boolean }) {
  return (
    <div class="stack" style={{ gap: 5 }}>
      <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
        <span class="muted">{props.label}</span>
        <span class="num">
          {fmt(props.v)}
          <span class="dim"> / {fmt(props.max)} غ</span>
        </span>
      </div>
      <Bar value={props.v} max={props.max} silver={props.silver} />
    </div>
  );
}
function Quick(props: { href: string; icon: preact.ComponentChildren; title: string; sub: string }) {
  return (
    <a class="card pressable quick" href={'#' + props.href}>
      <span class="quick__icon">{props.icon}</span>
      <strong>{props.title}</strong>
      <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
        {props.sub}
      </span>
    </a>
  );
}
