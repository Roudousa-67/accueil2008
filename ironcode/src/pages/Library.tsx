import { useMemo, useState } from 'preact/hooks';
import { Search, SlidersHorizontal, X, Video } from 'lucide-preact';
import { EQUIP_AR, EXERCISES, GROUPS, LEVEL_AR, MUSCLE_AR, type Equip, type MuscleGroup } from '../data/exercises';
import { Empty, Hero, Sheet } from '../components/ui';
import { ExerciseFigure } from '../components/ExerciseFigure';
import { route, go } from '../lib/router';
import { useAsync } from '../lib/hooks';
import { bundledManifest, listMedia } from '../lib/media';
import { profile } from '../lib/store';

export function Library() {
  const q0 = route.value.query;
  const [q, setQ] = useState(q0.get('q') ?? '');
  const group = (q0.get('g') as MuscleGroup | null) ?? null;
  const [equip, setEquip] = useState<Equip[]>([]);
  const [level, setLevel] = useState<number[]>([]);
  const [withVideo, setWithVideo] = useState(false);
  const [filters, setFilters] = useState(false);
  const media = useAsync(async () => {
    const [mine, bundled] = await Promise.all([listMedia(), bundledManifest()]);
    return new Set([...mine.map((m) => m.exerciseId), ...Object.keys(bundled)]);
  });
  const injuries = profile.value?.injuries ?? [];

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return EXERCISES.filter(
      (e) =>
        (!group || e.group === group) &&
        (!nq || e.ar.includes(q.trim()) || e.en.toLowerCase().includes(nq) || [...e.primary, ...e.secondary].some((m) => MUSCLE_AR[m].includes(q.trim()))) &&
        (!equip.length || e.equipment.every((x) => x === 'bench' || x === 'bar' ? true : equip.includes(x)) && e.equipment.some((x) => equip.includes(x))) &&
        (!level.length || level.includes(e.level)) &&
        (!withVideo || media?.has(e.id))
    );
  }, [q, group, equip, level, withVideo, media]);

  const setGroup = (g: MuscleGroup | null) => go('/library' + (g ? `?g=${g}` : ''));
  const nFilters = equip.length + level.length + (withVideo ? 1 : 0);

  return (
    <div class="page">
      <Hero bg="library" eyebrow="EXERCISE LIBRARY" title="مكتبة التمارين" sub={`${EXERCISES.length} تمريناً مع الشرح والحركة والأخطاء الشائعة`} backTo="/training" size="compact" />
      <div class="content">
        <div class="search-bar">
          <Search size={18} class="dim" />
          <input class="grow" placeholder="ابحث باسم التمرين أو العضلة…" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
          {q && (
            <button class="icon-btn sm" aria-label="مسح" onClick={() => setQ('')}>
              <X size={16} />
            </button>
          )}
          <button class="icon-btn sm filter-btn" aria-label="فلترة" onClick={() => setFilters(true)}>
            <SlidersHorizontal size={16} />
            {nFilters > 0 && <b>{nFilters}</b>}
          </button>
        </div>
        <div class="chips scroll-x">
          <button class="chip" aria-pressed={!group} onClick={() => setGroup(null)}>
            الكل
          </button>
          {GROUPS.map((g) => (
            <button class="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
              {g.ar}
            </button>
          ))}
        </div>
        <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
          {list.length} نتيجة
        </span>
        {list.length === 0 ? (
          <Empty icon={<Search size={24} />} title="لا توجد نتائج" text="غيّر كلمة البحث أو الفلاتر." action={<button class="btn btn-ghost btn-sm" onClick={() => { setQ(''); setEquip([]); setLevel([]); setWithVideo(false); }}>مسح الكل</button>} />
        ) : (
          <div class="lib-grid">
            {list.map((e) => (
              <a class="card lib-card pressable" href={`#/exercise/${e.id}`}>
                <div class="lib-card__fig">
                  <ExerciseFigure anim={e.anim} tempo={e.tempo} still="B" />
                  {media?.has(e.id) && (
                    <span class="lib-card__vid" title="فيديو متوفر">
                      <Video size={12} />
                    </span>
                  )}
                </div>
                <div class="stack" style={{ gap: 2 }}>
                  <strong class="lib-card__title">{e.ar}</strong>
                  <span class="dim latin lib-card__en">{e.en}</span>
                  <span class="row wrap" style={{ gap: 4, marginTop: 4 }}>
                    <span class="badge">{LEVEL_AR[e.level]}</span>
                    {e.avoidIf.some((x) => injuries.includes(x)) && <span class="badge warn">حذر</span>}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      <Sheet open={filters} onClose={() => setFilters(false)} title="فلترة">
        <div class="stack lg">
          <div class="field">
            <span>المعدات</span>
            <div class="chips wrap">
              {(['barbell', 'ez_bar', 'dumbbell', 'machine', 'cable', 'bodyweight'] as Equip[]).map((x) => (
                <button class="chip" aria-pressed={equip.includes(x)} onClick={() => setEquip(equip.includes(x) ? equip.filter((y) => y !== x) : [...equip, x])}>
                  {EQUIP_AR[x]}
                </button>
              ))}
            </div>
          </div>
          <div class="field">
            <span>المستوى</span>
            <div class="chips wrap">
              {[1, 2, 3].map((l) => (
                <button class="chip" aria-pressed={level.includes(l)} onClick={() => setLevel(level.includes(l) ? level.filter((y) => y !== l) : [...level, l])}>
                  {LEVEL_AR[l]}
                </button>
              ))}
            </div>
          </div>
          <div class="row between">
            <span>فيديو أصلي متوفر فقط</span>
            <button type="button" role="switch" aria-checked={withVideo} class="toggle" onClick={() => setWithVideo(!withVideo)} />
          </div>
          <div class="row" style={{ gap: 8 }}>
            <button class="btn btn-ghost grow" onClick={() => { setEquip([]); setLevel([]); setWithVideo(false); }}>
              مسح
            </button>
            <button class="btn btn-primary grow" onClick={() => setFilters(false)}>
              عرض {list.length}
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
