import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AlertTriangle, CheckCircle2, Film, Pause, Play, RotateCcw, ShieldAlert, Trash2, Upload, Wind, XCircle } from 'lucide-preact';
import { EQUIP_AR, findExercise, isTimed, LEVEL_AR, MUSCLE_AR } from '../data/exercises';
import { animFor } from '../domain/figure';
import { lastLogsFor } from '../domain/progression';
import { bestE1rm } from '../domain/program';
import { ExerciseFigure } from '../components/ExerciseFigure';
import { LineChart } from '../components/charts';
import { Callout, Empty, Hero, Section, Segmented } from '../components/ui';
import { useAsync, useWorkouts } from '../lib/hooks';
import { bundledFor, getMedia, importMedia, removeMedia } from '../lib/media';
import { profile, toast } from '../lib/store';
import { INJURY_AR } from './Onboarding';

type Tab = 'how' | 'mistakes' | 'safety' | 'history';

export function ExercisePlayer({ id }: { id?: string }) {
  const ex = id ? findExercise(id) : undefined;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [fault, setFault] = useState(false);
  const [phase, setPhase] = useState<'concentric' | 'eccentric' | 'hold'>('eccentric');
  const [still, setStill] = useState<'A' | 'B' | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('how');
  const [mode, setMode] = useState<'anim' | 'video'>('anim');
  const [restartKey, setRestartKey] = useState(0);
  const workouts = useWorkouts();
  const fileRef = useRef<HTMLInputElement>(null);
  const media = useAsync(async () => (id ? { mine: await getMedia(id), bundled: await bundledFor(id) } : null), [id]);
  const videoUrl = useMemo(() => (media?.mine ? URL.createObjectURL(media.mine.blob) : media?.bundled?.src ?? null), [media]);
  useEffect(() => () => {
    if (media?.mine && videoUrl) URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);
  useEffect(() => {
    if (videoUrl) setMode('video');
  }, [videoUrl]);

  if (!ex)
    return (
      <div class="page"><div class="content" style={{ paddingTop: 60 }}>
        <Empty icon={<XCircle size={24} />} title="تمرين غير موجود" text="ارجع إلى المكتبة واختر تمريناً." action={<a class="btn btn-primary" href="#/library">المكتبة</a>} />
      </div></div>
    );
  const anim = animFor(ex.anim);
  const timed = isTimed(ex);
  const risky = ex.avoidIf.filter((x) => profile.value?.injuries.includes(x));
  const hist = workouts ? lastLogsFor(workouts, ex.id, 50) : [];
  const e1 = (workouts ?? []).filter((w) => w.finishedAt).map((w) => ({ x: w.date, y: bestE1rm(w, ex.id) })).filter((p) => p.y > 0);

  const phaseLabel = phase === 'hold' ? 'ثبات' : phase === 'concentric' ? 'شهيق ← زفير: الجهد' : 'شهيق: النزول المتحكم';

  async function onFile(f?: File) {
    if (!f || !ex) return;
    try {
      await importMedia(ex.id, f);
      toast('تمت إضافة الملف لهذا التمرين');
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  }

  return (
    <div class="page">
      <Hero bg={ex.group === 'legs' || ex.group === 'glutes' || ex.group === 'calves' ? 'rack' : ex.group === 'back' ? 'pullup' : 'library'} eyebrow={ex.en.toUpperCase()} title={ex.ar} backTo="/library" size="compact">
        <div class="row wrap" style={{ gap: 6, marginTop: 8 }}>
          <span class="badge">{LEVEL_AR[ex.level]}</span>
          <span class="badge">{ex.mechanics === 'compound' ? 'مركّب' : 'عزل'}</span>
          {ex.equipment.map((q) => (
            <span class="badge">{EQUIP_AR[q]}</span>
          ))}
        </div>
      </Hero>
      <div class="content">
        {/* Lecteur */}
        <div class="player card">
          {videoUrl && (
            <div class="player__switch">
              <Segmented<'anim' | 'video'> value={mode} onChange={setMode} options={[{ value: 'video', label: 'فيديو' }, { value: 'anim', label: 'رسم متحرك' }]} />
            </div>
          )}
          {mode === 'video' && videoUrl ? (
            media?.mine?.kind === 'image' ? (
              <img src={videoUrl} alt={ex.ar} class="player__video" />
            ) : (
              <video class="player__video" src={videoUrl} poster={media?.bundled?.poster} controls playsInline loop preload="metadata" />
            )
          ) : (
            <>
              <div class="player__stage" key={restartKey}>
                <ExerciseFigure anim={ex.anim} tempo={ex.tempo} playing={playing} speed={speed} showFault={fault} onPhase={setPhase} still={still} />
                <span class={`player__phase ${phase}`}>
                  <Wind size={13} /> {still ? (still === 'A' ? anim.labels?.A ?? 'وضعية البداية' : anim.labels?.B ?? 'نهاية الحركة') : phaseLabel}
                </span>
                {fault && anim.fault && <span class="player__fault">{anim.fault.text}</span>}
              </div>
              <div class="player__ctrl">
                <button class="icon-btn" aria-label={playing ? 'إيقاف' : 'تشغيل'} onClick={() => { setStill(undefined); setPlaying(!playing); }}>
                  {playing && !still ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button class="icon-btn" aria-label="إعادة" onClick={() => { setStill(undefined); setPlaying(true); setRestartKey(restartKey + 1); }}>
                  <RotateCcw size={18} />
                </button>
                <div class="segmented sm" role="group" aria-label="السرعة">
                  {[0.5, 1].map((v) => (
                    <button aria-pressed={speed === v} onClick={() => setSpeed(v)} class="num">
                      {v}×
                    </button>
                  ))}
                </div>
                <div class="segmented sm" role="group" aria-label="وضعيات">
                  <button aria-pressed={still === 'A'} onClick={() => setStill(still === 'A' ? undefined : 'A')}>
                    بداية
                  </button>
                  <button aria-pressed={still === 'B'} onClick={() => setStill(still === 'B' ? undefined : 'B')}>
                    نهاية
                  </button>
                </div>
                {anim.fault && (
                  <button class={`btn btn-sm ${fault ? 'btn-danger' : 'btn-ghost'}`} onClick={() => setFault(!fault)}>
                    <AlertTriangle size={14} /> الخطأ
                  </button>
                )}
              </div>
              <p class="dim player__note">
                رسم توضيحي تخطيطي للمسار والزوايا ووتيرة الحركة ({ex.tempo[0]}-{ex.tempo[1]}-{ex.tempo[2]} ث). العضلات المستهدفة مضاءة بالأخضر.
              </p>
            </>
          )}
          <div class="player__media row between">
            <span class="row dim" style={{ gap: 6, fontSize: 'var(--fs-xs)' }}>
              <Film size={14} />
              {media?.mine ? `ملفك: ${media.mine.name}` : media?.bundled ? media.bundled.credit ?? 'فيديو أصلي' : 'لا يوجد فيديو أصلي بعد'}
            </span>
            <div class="row" style={{ gap: 6 }}>
              <input ref={fileRef} type="file" accept="video/*,image/*" hidden onChange={(e) => onFile(e.currentTarget.files?.[0])} />
              <button class="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> {media?.mine ? 'تغيير' : 'إضافة فيديو'}
              </button>
              {media?.mine && (
                <button class="icon-btn sm" aria-label="حذف الفيديو" onClick={async () => { await removeMedia(ex.id); setMode('anim'); toast('تم الحذف', 'info'); }}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {risky.length > 0 && <Callout kind="warn">سجّلت حساسية في: {risky.map((r) => INJURY_AR[r]).join('، ')}. هذا التمرين لا يدخل برنامجك تلقائياً؛ إن استعملته فخفّف الوزن وتوقف عند أي ألم.</Callout>}

        <div class="muscles card">
          <div class="stack" style={{ gap: 4 }}>
            <span class="eyebrow plain latin">PRIMARY</span>
            <div class="row wrap" style={{ gap: 6 }}>
              {ex.primary.map((m) => (
                <span class="badge lime">{MUSCLE_AR[m]}</span>
              ))}
            </div>
          </div>
          {ex.secondary.length > 0 && (
            <div class="stack" style={{ gap: 4 }}>
              <span class="eyebrow plain latin">SECONDARY</span>
              <div class="row wrap" style={{ gap: 6 }}>
                {ex.secondary.map((m) => (
                  <span class="badge">{MUSCLE_AR[m]}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div class="tabs" role="tablist">
          {(
            [
              ['how', 'طريقة الأداء'],
              ['mistakes', 'الأخطاء'],
              ['safety', 'السلامة'],
              ['history', 'سجلّي']
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
              {l}
            </button>
          ))}
        </div>

        {tab === 'how' && (
          <div class="stack fade-up">
            <Block title="وضعية البداية" text={ex.start} />
            <Block title="القبضة / التموضع" text={ex.grip} />
            <div class="card stack">
              <span class="eyebrow plain latin">EXECUTION</span>
              <ol class="steps">
                {ex.steps.map((s) => (
                  <li>{s}</li>
                ))}
              </ol>
            </div>
            <div class="card row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <Wind size={20} class="lime" style={{ flexShrink: 0, marginTop: 2 }} />
              <div class="stack" style={{ gap: 4 }}>
                <strong>التنفس</strong>
                <span class="muted">{ex.breathing}</span>
              </div>
            </div>
            <div class="card row between">
              <span class="muted">الوتيرة (نزول-توقف-صعود)</span>
              <span class="num">{timed ? 'ثبات' : `${ex.tempo[0]} - ${ex.tempo[1]} - ${ex.tempo[2]} ث`}</span>
            </div>
          </div>
        )}
        {tab === 'mistakes' && (
          <div class="card fade-up">
            <ul class="list">
              {ex.mistakes.map((m) => (
                <li class="list-item" style={{ alignItems: 'flex-start' }}>
                  <XCircle size={18} class="danger" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === 'safety' && (
          <div class="card fade-up">
            <ul class="list">
              {ex.safety.map((m) => (
                <li class="list-item" style={{ alignItems: 'flex-start' }}>
                  <ShieldAlert size={18} class="lime" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{m}</span>
                </li>
              ))}
              {ex.avoidIf.length > 0 && (
                <li class="list-item" style={{ alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} class="warn" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>بحذر أو بديل عند مشاكل: {ex.avoidIf.map((r) => INJURY_AR[r]).join('، ')}.</span>
                </li>
              )}
            </ul>
          </div>
        )}
        {tab === 'history' && (
          <div class="stack fade-up">
            {hist.length === 0 ? (
              <div class="card dim">لم تسجّل هذا التمرين بعد.</div>
            ) : (
              <>
                {e1.length > 1 && (
                  <Section title="1RM تقديري" eyebrow="ESTIMATED MAX · EPLEY">
                    <div class="card">
                      <LineChart series={[{ name: '1RM', color: 'var(--lime)', points: e1, area: true }]} unit="كغ" />
                    </div>
                  </Section>
                )}
                <div class="card">
                  <ul class="list">
                    {hist.map((h) => (
                      <li class="list-item" style={{ alignItems: 'flex-start' }}>
                        <span class="num dim" style={{ minWidth: 52 }}>
                          {h.date.slice(8)}/{h.date.slice(5, 7)}
                        </span>
                        <span class="num grow" style={{ fontSize: 'var(--fs-sm)' }}>
                          {h.log.sets.filter((s) => s.done).map((s) => `${s.weight ?? 'BW'}×${s.reps ?? '—'}${s.rpe ? `@${s.rpe}` : ''}`).join('  ')}
                        </span>
                        {h.log.pain && <AlertTriangle size={14} class="danger" />}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        )}
        <div class="row dim" style={{ gap: 6, fontSize: 'var(--fs-xs)' }}>
          <CheckCircle2 size={14} /> الشرح تعليمي عام ولا يعوّض مدرباً يراك مباشرة.
        </div>
      </div>
    </div>
  );
}

function Block(props: { title: string; text: string }) {
  return (
    <div class="card stack" style={{ gap: 4 }}>
      <strong>{props.title}</strong>
      <span class="muted">{props.text}</span>
    </div>
  );
}
