import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Camera, Columns2, Eye, EyeOff, ImagePlus, Lock as LockIcon, Trash2 } from 'lucide-preact';
import type { PhotoPose, PhotoRecord } from '../lib/types';
import { all, del, put, uid } from '../lib/db';
import { bump, photoKey, settings, toast } from '../lib/store';
import { fmtDate, today } from '../lib/date';
import { decrypt, encrypt } from '../lib/crypto';
import { useAsync } from '../lib/hooks';
import { Callout, Empty, Hero, Segmented, Sheet, Skeleton } from '../components/ui';

const POSE_AR: Record<PhotoPose, string> = { front: 'أمامية', side: 'جانبية', back: 'خلفية', other: 'أخرى' };

/** Réduit la photo (max 1600 px, JPEG) avant stockage local. */
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
}

async function toUrl(p: PhotoRecord): Promise<string | null> {
  let data = p.data;
  if (p.encrypted) {
    if (!photoKey.value || !p.iv) return null;
    try {
      data = await decrypt(photoKey.value, p.iv, p.data);
    } catch {
      return null;
    }
  }
  return URL.createObjectURL(new Blob([data], { type: p.mime }));
}

export function Gallery() {
  const photos = useAsync(async () => (await all('photos')).sort((a, b) => (a.date < b.date ? 1 : -1)));
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [pose, setPose] = useState<PhotoPose | 'all'>('all');
  const [reveal, setReveal] = useState(!settings.value.blurPhotos);
  const [adding, setAdding] = useState<File | null>(null);
  const [newPose, setNewPose] = useState<PhotoPose>('front');
  const [newDate, setNewDate] = useState(today());
  const [view, setView] = useState<PhotoRecord | null>(null);
  const [cmp, setCmp] = useState<string[]>([]);
  const [cmpOpen, setCmpOpen] = useState(false);
  const [split, setSplit] = useState(50);
  const fileRef = useRef<HTMLInputElement>(null);
  const encrypt_ = settings.value.encryptPhotos;

  useEffect(() => {
    if (!photos) return;
    let alive = true;
    const made: string[] = [];
    Promise.all(photos.map(async (p) => [p.id, await toUrl(p)] as const)).then((pairs) => {
      if (!alive) return;
      pairs.forEach(([, u]) => u && made.push(u));
      setUrls(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [photos]);

  const list = useMemo(() => (photos ?? []).filter((p) => pose === 'all' || p.pose === pose), [photos, pose]);

  async function save() {
    if (!adding) return;
    if (encrypt_ && !photoKey.value) {
      toast('فعّل الرمز السري أولاً من الإعدادات لتشفير الصور', 'err');
      return;
    }
    const blob = await compress(adding);
    const buf = await blob.arrayBuffer();
    let rec: PhotoRecord = { id: uid(), date: newDate, pose: newPose, mime: 'image/jpeg', encrypted: false, data: buf };
    if (encrypt_ && photoKey.value) {
      const e = await encrypt(photoKey.value, buf);
      rec = { ...rec, encrypted: true, iv: e.iv, data: e.data };
    }
    await put('photos', rec);
    bump();
    setAdding(null);
    toast(rec.encrypted ? 'حُفظت الصورة مشفّرة على الجهاز' : 'حُفظت الصورة على الجهاز');
  }

  const a = photos?.find((p) => p.id === cmp[0]);
  const b = photos?.find((p) => p.id === cmp[1]);
  const [before, after] = a && b ? (a.date <= b.date ? [a, b] : [b, a]) : [a, b];

  return (
    <div class="page">
      <Hero bg="gallery" eyebrow="TRANSFORMATION GALLERY" title="صور التحول" sub="خاصة ومحفوظة على هذا الجهاز فقط" backTo="/progress" size="compact" actions={<button class="icon-btn" aria-label={reveal ? 'إخفاء' : 'إظهار'} onClick={() => setReveal(!reveal)}>{reveal ? <EyeOff size={20} /> : <Eye size={20} />}</button>} />
      <div class="content">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) setAdding(f); e.currentTarget.value = ''; }} />
        <div class="row" style={{ gap: 8 }}>
          <button class="btn btn-primary grow" onClick={() => fileRef.current?.click()}>
            <Camera size={16} /> صورة جديدة
          </button>
          <button class={`btn ${cmp.length ? 'btn-metal' : 'btn-ghost'}`} disabled={cmp.length !== 2} onClick={() => setCmpOpen(true)}>
            <Columns2 size={16} /> قارن ({cmp.length}/2)
          </button>
        </div>
        {encrypt_ ? (
          <span class="row dim" style={{ gap: 6, fontSize: 'var(--fs-xs)' }}>
            <LockIcon size={13} /> الصور الجديدة تُشفّر (AES-GCM) بمفتاح مشتق من رمزك السري.
          </span>
        ) : (
          <Callout kind="info">الصور غير مشفّرة. يمكنك تفعيل الرمز السري والتشفير من الإعدادات.</Callout>
        )}
        <Segmented<PhotoPose | 'all'> value={pose} onChange={setPose} options={[{ value: 'all', label: 'الكل' }, ...(['front', 'side', 'back'] as PhotoPose[]).map((x) => ({ value: x, label: POSE_AR[x] }))]} />
        {!photos ? (
          <div class="grid-3">
            <Skeleton h={160} />
            <Skeleton h={160} />
            <Skeleton h={160} />
          </div>
        ) : list.length === 0 ? (
          <Empty icon={<ImagePlus size={24} />} title="لا صور بعد" text="صوّر نفسك كل أسبوعين: نفس المكان، نفس الإضاءة، نفس الوضعيات (أمامية، جانبية، خلفية)." />
        ) : (
          <>
            <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>اضغط مطولاً أو استعمل الدائرة لاختيار صورتين للمقارنة.</span>
            <div class="photo-grid">
              {list.map((p) => {
                const u = urls[p.id];
                const sel = cmp.includes(p.id);
                return (
                  <div class={`photo ${sel ? 'sel' : ''}`}>
                    <button class="photo__img" onClick={() => setView(p)} aria-label="عرض">
                      {u ? <img src={u} alt="" class={reveal ? '' : 'blur'} loading="lazy" /> : <span class="photo__locked"><LockIcon size={18} /></span>}
                    </button>
                    <button class="photo__sel" aria-pressed={sel} aria-label="اختيار للمقارنة" onClick={() => setCmp(sel ? cmp.filter((x) => x !== p.id) : [...cmp, p.id].slice(-2))}>
                      {sel ? cmp.indexOf(p.id) + 1 : ''}
                    </button>
                    <span class="photo__meta">
                      {fmtDate(p.date)} · {POSE_AR[p.pose]}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Sheet open={!!adding} onClose={() => setAdding(null)} title="حفظ الصورة">
        <div class="stack">
          {adding && <img class="preview" src={URL.createObjectURL(adding)} alt="" />}
          <Segmented<PhotoPose> value={newPose} onChange={setNewPose} options={(['front', 'side', 'back', 'other'] as PhotoPose[]).map((x) => ({ value: x, label: POSE_AR[x] }))} />
          <label class="field">
            <span>التاريخ</span>
            <input class="input num" type="date" value={newDate} max={today()} onChange={(e) => setNewDate(e.currentTarget.value)} />
          </label>
          <button class="btn btn-primary btn-block" onClick={save}>
            حفظ
          </button>
        </div>
      </Sheet>

      <Sheet open={!!view} onClose={() => setView(null)} title={view ? `${fmtDate(view.date, true)} · ${POSE_AR[view.pose]}` : ''}>
        {view && (
          <div class="stack">
            {urls[view.id] ? <img class="preview" src={urls[view.id]!} alt="" /> : <Callout kind="warn">الصورة مشفّرة: افتح التطبيق بالرمز السري لعرضها.</Callout>}
            <button
              class="btn btn-danger"
              onClick={async () => {
                await del('photos', view.id);
                bump();
                setCmp(cmp.filter((x) => x !== view.id));
                setView(null);
                toast('تم حذف الصورة', 'info');
              }}
            >
              <Trash2 size={16} /> حذف نهائي
            </button>
          </div>
        )}
      </Sheet>

      <Sheet open={cmpOpen} onClose={() => setCmpOpen(false)} title="مقارنة">
        {before && after && urls[before.id] && urls[after.id] ? (
          <div class="stack">
            <div class="compare" dir="ltr">
              <img src={urls[after.id]!} alt="" />
              <div class="compare__before" style={{ width: `${split}%` }}>
                <img src={urls[before.id]!} alt="" />
              </div>
              <i class="compare__line" style={{ left: `${split}%` }} />
              <span class="compare__tag l">{fmtDate(before.date)}</span>
              <span class="compare__tag r">{fmtDate(after.date)}</span>
            </div>
            <input type="range" min={0} max={100} value={split} onInput={(e) => setSplit(Number(e.currentTarget.value))} class="range" dir="ltr" aria-label="موضع المقارنة" />
          </div>
        ) : (
          <p class="muted">تعذّر عرض إحدى الصورتين.</p>
        )}
      </Sheet>
    </div>
  );
}
