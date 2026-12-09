import { useEffect, useRef, useState } from 'preact/hooks';
import { Download, FileJson, FileSpreadsheet, HardDrive, KeyRound, Lock as LockIcon, Trash2, Upload, Film, Info } from 'lucide-preact';
import { all, clearStore, put, STORES, workoutsSorted, bodySorted } from '../lib/db';
import { bump, loadState, locked, photoKey, saveSettings, settings, toast } from '../lib/store';
import { decrypt, deriveAesKey, encrypt, hashPin } from '../lib/crypto';
import { bodyCsv, download, exportBackup, readBackup, restoreBackup, workoutsCsv } from '../lib/backup';
import { listMedia, removeMedia } from '../lib/media';
import { EXERCISE_BY_ID } from '../data/exercises';
import { useAsync } from '../lib/hooks';
import { today } from '../lib/date';
import { Callout, Hero, Section, Segmented, Sheet } from '../components/ui';
import { go } from '../lib/router';
import { LANGS } from '../lib/i18n';
import { ACCENTS, BASES, TEXT_SCALES, accentOf } from '../lib/theme';

/** Ré-chiffre toutes les photos : ancienne clé (ou null = en clair) → nouvelle clé (ou null = en clair). */
async function rekeyPhotos(from: CryptoKey | null, to: CryptoKey | null): Promise<number> {
  const list = await all('photos');
  let n = 0;
  for (const p of list) {
    let data = p.data;
    if (p.encrypted) {
      if (!from || !p.iv) continue;
      data = await decrypt(from, p.iv, p.data);
    }
    if (to) {
      const e = await encrypt(to, data);
      await put('photos', { ...p, encrypted: true, iv: e.iv, data: e.data });
    } else await put('photos', { ...p, encrypted: false, iv: undefined, data });
    n++;
  }
  return n;
}

export function SettingsPage() {
  const s = settings.value;
  const [pinOpen, setPinOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [key, setKey] = useState(s.anthropicKey ?? '');
  const [usage, setUsage] = useState<{ used: number; quota: number; persisted: boolean } | null>(null);
  const media = useAsync(listMedia);
  const restoreRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const est = await navigator.storage?.estimate?.();
      const persisted = (await navigator.storage?.persisted?.()) ?? false;
      if (est) setUsage({ used: est.usage ?? 0, quota: est.quota ?? 0, persisted });
    })();
  }, [media?.length]);

  async function toggleEncrypt(on: boolean) {
    if (on && !photoKey.value) {
      toast('عيّن رمزاً سرياً أولاً', 'err');
      setPinOpen(true);
      return;
    }
    const n = await rekeyPhotos(photoKey.value, on ? photoKey.value : null);
    await saveSettings({ encryptPhotos: on });
    bump();
    toast(on ? `تم تشفير ${n} صورة` : `تم فك تشفير ${n} صورة`);
  }

  const daysSinceBackup = s.lastBackupAt ? Math.floor((Date.now() - s.lastBackupAt) / 86400000) : null;

  return (
    <div class="page">
      <Hero bg="settings" eyebrow="SETTINGS" title="الإعدادات" backTo="/more" size="compact" />
      <div class="content stagger">
        <Section title="الخصوصية والأمان" eyebrow="SECURITY">
          <div class="card stack">
            <Row t="الرمز السري" sub={s.pinHash ? 'مفعّل — يُطلب عند فتح التطبيق' : 'غير مفعّل'}>
              <button class="btn btn-metal btn-sm" onClick={() => setPinOpen(true)}>
                <KeyRound size={14} /> {s.pinHash ? 'تغيير' : 'تعيين'}
              </button>
            </Row>
            <div class="hairline" />
            <Row t="تشفير الصور" sub="AES-GCM بمفتاح مشتق من الرمز السري">
              <button role="switch" aria-checked={s.encryptPhotos} class="toggle" onClick={() => toggleEncrypt(!s.encryptPhotos)} />
            </Row>
            <Row t="تمويه الصور افتراضياً" sub="في المعرض، حتى تضغط على إظهار">
              <button role="switch" aria-checked={s.blurPhotos} class="toggle" onClick={() => saveSettings({ blurPhotos: !s.blurPhotos })} />
            </Row>
            {s.pinHash && (
              <button class="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => { photoKey.value = null; locked.value = true; go('/'); }}>
                <LockIcon size={14} /> قفل الآن
              </button>
            )}
          </div>
        </Section>

        <Section title="التدريب" eyebrow="TRAINING">
          <div class="card stack">
            <Row t="صوت نهاية الراحة">
              <button role="switch" aria-checked={s.restTimerSound} class="toggle" onClick={() => saveSettings({ restTimerSound: !s.restTimerSound })} />
            </Row>
            <Row t="اهتزاز نهاية الراحة" sub="على الهواتف التي تدعمه">
              <button role="switch" aria-checked={s.restTimerVibrate} class="toggle" onClick={() => saveSettings({ restTimerVibrate: !s.restTimerVibrate })} />
            </Row>
            <div class="field">
              <span>أصغر زيادة للبار (كغ)</span>
              <Segmented<number> value={s.weightIncrementKg} onChange={(v) => saveSettings({ weightIncrementKg: v })} options={[1, 1.25, 2.5, 5].map((v) => ({ value: v, label: String(v) }))} />
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>حسب الأقراص المتوفرة في قاعتك (زيادة إجمالية).</span>
            </div>
          </div>
        </Section>

        <Section title="اللغة" eyebrow="LANGUAGE">
          <div class="card stack">
            <div class="field">
              <span>اللغة الرئيسية</span>
              <div class="lang-pick" data-notr>
                {LANGS.map((l) => (
                  <button type="button" class={(s.lang ?? 'ar') === l.id ? 'on' : ''} onClick={() => saveSettings({ lang: l.id, lang2: s.lang2 === l.id ? null : s.lang2 })}>
                    {l.native}
                    <small>{l.name}</small>
                  </button>
                ))}
              </div>
            </div>
            <div class="field">
              <span>لغة ثانية تحت النص (للتعلّم)</span>
              <div class="lang-pick" data-notr style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <button type="button" class={!s.lang2 ? 'on' : ''} onClick={() => saveSettings({ lang2: null })}>
                  ✕<small>Off</small>
                </button>
                {LANGS.filter((l) => l.id !== (s.lang ?? 'ar')).map((l) => (
                  <button type="button" class={s.lang2 === l.id ? 'on' : ''} onClick={() => saveSettings({ lang2: l.id })}>
                    {l.native}
                    <small>{l.name}</small>
                  </button>
                ))}
              </div>
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>كل نص يظهر بلغتك الرئيسية، وتحته بخط صغير ترجمته. مثالي لتعلّم الإنجليزية من خلال التطبيق.</span>
            </div>
            <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>تُترجم الواجهة والتمارين والأطعمة. ما تكتبه أنت (ملاحظات، أسماء) يبقى كما هو.</span>
          </div>
        </Section>

        <Section title="المظهر" eyebrow="APPEARANCE">
          <div class="card stack">
            <div class="field">
              <span>لون التطبيق</span>
              <div class="swatches">
                {ACCENTS.map((a) => (
                  <button type="button" class={`swatch ${accentOf(s).id === a.id ? 'on' : ''}`} style={{ background: `rgb(${a.rgb.join(',')})` }} aria-label={a.name} title={a.name} onClick={() => saveSettings({ accent: a.id })} />
                ))}
              </div>
            </div>
            <div class="field">
              <span>لون الخلفية</span>
              <div class="base-pick">
                {BASES.map((b) => (
                  <button type="button" class={(s.base ?? 'obsidian') === b.id ? 'on' : ''} onClick={() => saveSettings({ base: b.id })}>
                    <i style={{ background: b.vars['--graphite'] ?? '#14171b' }} />
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
            <div class="field">
              <span>حجم النص</span>
              <Segmented<number> value={s.textScale ?? 1} onChange={(v) => saveSettings({ textScale: v })} options={TEXT_SCALES.map((x) => ({ value: x.v, label: x.name }))} />
            </div>
            <Row t="صور الخلفية" sub="إيقافها يوفّر البطارية والذاكرة">
              <button role="switch" aria-checked={s.backgroundsEnabled} class="toggle" onClick={() => saveSettings({ backgroundsEnabled: !s.backgroundsEnabled })} />
            </Row>
            <button class="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => saveSettings({ accent: 'lime', base: 'obsidian', textScale: 1, backgroundsEnabled: true })}>
              إعادة المظهر الافتراضي
            </button>
          </div>
        </Section>

        <Section title="المدرب الذكي" eyebrow="AI COACH">
          <div class="card stack">
            <Segmented<'local' | 'claude'> value={s.coachEngine} onChange={(v) => saveSettings({ coachEngine: v })} options={[{ value: 'local', label: 'محلي (بدون إنترنت)' }, { value: 'claude', label: 'Claude' }]} />
            {s.coachEngine === 'claude' && (
              <>
                <label class="field">
                  <span>مفتاح Anthropic API</span>
                  <input class="input latin" type="password" autoComplete="off" value={key} placeholder="sk-ant-…" onInput={(e) => setKey(e.currentTarget.value)} dir="ltr" />
                </label>
                <div class="row" style={{ gap: 8 }}>
                  <button class="btn btn-primary btn-sm" disabled={key === (s.anthropicKey ?? '')} onClick={async () => { await saveSettings({ anthropicKey: key.trim() || undefined }); toast('تم حفظ المفتاح على هذا الجهاز'); }}>
                    حفظ المفتاح
                  </button>
                  {s.anthropicKey && (
                    <button class="btn btn-ghost btn-sm" onClick={async () => { setKey(''); await saveSettings({ anthropicKey: undefined }); toast('تم حذف المفتاح', 'info'); }}>
                      حذف
                    </button>
                  )}
                </div>
                <Callout kind="info">المفتاح يبقى على هذا الجهاز فقط ولا يدخل في النسخ الاحتياطية. استهلاك الـ API على حسابك لدى Anthropic. عند السؤال تُرسل رسائلك وملخص بياناتك (بدون صور).</Callout>
              </>
            )}
          </div>
        </Section>

        <Section title="البيانات" eyebrow="DATA">
          <div class="card stack">
            {daysSinceBackup == null || daysSinceBackup > 14 ? <Callout kind="warn">{daysSinceBackup == null ? 'لم تقم بأي نسخة احتياطية بعد.' : `آخر نسخة احتياطية منذ ${daysSinceBackup} يوماً.`} بياناتك موجودة فقط على هذا الجهاز: احفظ نسخة بانتظام.</Callout> : <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>آخر نسخة احتياطية منذ {daysSinceBackup} يوم.</span>}
            <button class="btn btn-primary" onClick={() => setBackupOpen(true)}>
              <Download size={16} /> نسخة احتياطية كاملة
            </button>
            <input ref={restoreRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) setRestoreFile(f); e.currentTarget.value = ''; }} />
            <button class="btn btn-metal" onClick={() => restoreRef.current?.click()}>
              <Upload size={16} /> استرجاع من ملف
            </button>
            <div class="row" style={{ gap: 8 }}>
              <button class="btn btn-ghost btn-sm grow" onClick={async () => download(workoutsCsv(await workoutsSorted()), `ironcode-workouts-${today()}.csv`)}>
                <FileSpreadsheet size={14} /> الحصص CSV
              </button>
              <button class="btn btn-ghost btn-sm grow" onClick={async () => download(bodyCsv(await bodySorted()), `ironcode-body-${today()}.csv`)}>
                <FileSpreadsheet size={14} /> القياسات CSV
              </button>
            </div>
            {usage && (
              <div class="row dim" style={{ gap: 8, fontSize: 'var(--fs-xs)' }}>
                <HardDrive size={14} />
                <span>
                  {(usage.used / 1048576).toFixed(1)} ميغا مستعملة{usage.quota ? ` من ${(usage.quota / 1073741824).toFixed(1)} جيغا متاحة` : ''} · {usage.persisted ? 'تخزين دائم مفعّل' : 'تخزين غير مضمون (ثبّت التطبيق على الشاشة الرئيسية)'}
                </span>
              </div>
            )}
          </div>
        </Section>

        <Section title="مكتبة الفيديو" eyebrow="MEDIA LIBRARY">
          <div class="card stack">
            {!media?.length ? (
              <span class="dim" style={{ fontSize: 'var(--fs-sm)' }}>
                لا توجد ملفات. من صفحة أي تمرين: «إضافة فيديو» لربط فيديو أصلي صوّرته (أنت أو مدربك) بالتمرين.
              </span>
            ) : (
              <ul class="list">
                {media.map((m) => (
                  <li class="list-item">
                    <Film size={16} class="dim" />
                    <a class="grow" href={`#/exercise/${m.exerciseId}`}>
                      {EXERCISE_BY_ID[m.exerciseId]?.ar ?? m.exerciseId}
                      <span class="dim" style={{ fontSize: 'var(--fs-xs)', display: 'block' }}>
                        {m.name} · {(m.blob.size / 1048576).toFixed(1)} MB
                      </span>
                    </a>
                    <button class="icon-btn sm" aria-label="حذف" onClick={() => removeMedia(m.exerciseId)}>
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>

        <Section title="منطقة الخطر" eyebrow="DANGER ZONE">
          <button class="btn btn-danger btn-block" onClick={() => setResetOpen(true)}>
            <Trash2 size={16} /> حذف كل البيانات
          </button>
        </Section>

        <div class="card stack" style={{ fontSize: 'var(--fs-xs)' }}>
          <span class="row muted" style={{ gap: 6 }}>
            <Info size={14} /> حول SINOU GYM
          </span>
          <span class="dim">تطبيق شخصي يعمل بدون خادم: كل البيانات في IndexedDB على هذا الجهاز. صور الخلفيات من Unsplash (رخصة Unsplash). القيم الغذائية من USDA FoodData Central. الرسوم المتحركة للتمارين تخطيطية من إنتاج التطبيق.</span>
          <span class="muted latin" style={{ direction: 'ltr', textAlign: 'right' }}>© hassane · Sinou_zr</span>
          <span class="dim">المحتوى تعليمي ولا يعوّض طبيباً أو أخصائي تغذية أو مدرباً مؤهلاً.</span>
        </div>
      </div>

      <PinSheet open={pinOpen} onClose={() => setPinOpen(false)} />
      <BackupSheet open={backupOpen} onClose={() => setBackupOpen(false)} />
      <RestoreSheet file={restoreFile} onClose={() => setRestoreFile(null)} />
      <ResetSheet open={resetOpen} onClose={() => setResetOpen(false)} />
    </div>
  );
}

function Row(props: { t: string; sub?: string; children: preact.ComponentChildren }) {
  return (
    <div class="row between" style={{ gap: 12 }}>
      <div class="stack" style={{ gap: 0 }}>
        <span>{props.t}</span>
        {props.sub && <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{props.sub}</span>}
      </div>
      {props.children}
    </div>
  );
}

function PinSheet(props: { open: boolean; onClose: () => void }) {
  const s = settings.value;
  const [cur, setCur] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = /^\d{4,6}$/.test(pin) && pin === pin2;
  async function verify(): Promise<boolean> {
    if (!s.pinHash) return true;
    const { hash } = await hashPin(cur, s.pinSalt);
    if (hash !== s.pinHash) {
      toast('الرمز الحالي غير صحيح', 'err');
      return false;
    }
    return true;
  }
  async function setNew() {
    setBusy(true);
    if (!(await verify())) return setBusy(false);
    const oldKey = photoKey.value;
    const { hash, salt } = await hashPin(pin);
    const newKey = await deriveAesKey(pin, salt);
    if (s.encryptPhotos) await rekeyPhotos(oldKey, newKey);
    await saveSettings({ pinHash: hash, pinSalt: salt, pinLength: pin.length });
    photoKey.value = newKey;
    toast('تم حفظ الرمز السري');
    setBusy(false);
    reset();
  }
  async function remove() {
    setBusy(true);
    if (!(await verify())) return setBusy(false);
    if (s.encryptPhotos) await rekeyPhotos(photoKey.value, null);
    await saveSettings({ pinHash: undefined, pinSalt: undefined, pinLength: undefined, encryptPhotos: false });
    photoKey.value = null;
    toast('تم حذف الرمز السري؛ الصور لم تعد مشفّرة', 'info');
    setBusy(false);
    reset();
  }
  function reset() {
    setCur('');
    setPin('');
    setPin2('');
    props.onClose();
  }
  const input = (v: string, set: (x: string) => void, ph: string) => <input class="input num pin-input" type="password" inputMode="numeric" maxLength={6} value={v} placeholder={ph} onInput={(e) => set(e.currentTarget.value.replace(/\D/g, ''))} dir="ltr" />;
  return (
    <Sheet open={props.open} onClose={reset} title="الرمز السري">
      <div class="stack">
        {s.pinHash && input(cur, setCur, 'الرمز الحالي')}
        {input(pin, setPin, 'رمز جديد (4–6 أرقام)')}
        {input(pin2, setPin2, 'تأكيد الرمز')}
        <Callout kind="warn">لا يوجد استرجاع للرمز المنسي: الصور المشفّرة ستصبح غير قابلة للقراءة. احتفظ بنسخة احتياطية.</Callout>
        <button class="btn btn-primary" disabled={!valid || busy} onClick={setNew}>
          حفظ
        </button>
        {s.pinHash && (
          <button class="btn btn-ghost" disabled={busy || !cur} onClick={remove}>
            إزالة الرمز
          </button>
        )}
      </div>
    </Sheet>
  );
}

function BackupSheet(props: { open: boolean; onClose: () => void }) {
  const [media, setMedia] = useState(true);
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  async function go_() {
    setBusy(true);
    try {
      const blob = await exportBackup({ includeMedia: media, passphrase: pass || undefined });
      await download(blob, `ironcode-backup-${today()}${pass ? '-encrypted' : ''}.json`);
      await saveSettings({ lastBackupAt: Date.now() });
      toast('تم إنشاء النسخة الاحتياطية');
      props.onClose();
    } catch (e) {
      toast((e as Error).message, 'err');
    }
    setBusy(false);
  }
  return (
    <Sheet open={props.open} onClose={props.onClose} title="نسخة احتياطية">
      <div class="stack">
        <Row t="تضمين الصور والفيديوهات" sub="ملف أكبر">
          <button role="switch" aria-checked={media} class="toggle" onClick={() => setMedia(!media)} />
        </Row>
        <label class="field">
          <span>كلمة مرور للتشفير (موصى بها)</span>
          <input class="input" type="password" value={pass} onInput={(e) => setPass(e.currentTarget.value)} placeholder="اتركها فارغة لملف غير مشفّر" />
        </label>
        {media && settings.value.encryptPhotos && <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>الصور المشفّرة تُنسخ كما هي: تحتاج نفس الرمز السري لعرضها بعد الاسترجاع.</span>}
        <button class="btn btn-primary" disabled={busy} onClick={go_}>
          <FileJson size={16} /> {busy ? 'جارٍ التحضير…' : 'تنزيل الملف'}
        </button>
      </div>
    </Sheet>
  );
}

function RestoreSheet(props: { file: File | null; onClose: () => void }) {
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    if (!props.file) return;
    setBusy(true);
    try {
      const data = await readBackup(await props.file.text(), pass || undefined);
      await restoreBackup(data);
      photoKey.value = null;
      await loadState();
      bump();
      toast('تم الاسترجاع');
      props.onClose();
      go('/');
    } catch (e) {
      toast((e as Error).message || 'ملف غير صالح', 'err');
    }
    setBusy(false);
  }
  return (
    <Sheet open={!!props.file} onClose={props.onClose} title="استرجاع">
      <div class="stack">
        <Callout kind="warn">الاسترجاع يستبدل البيانات الحالية بمحتوى الملف ({props.file?.name}). مفتاح API لا يُسترجع.</Callout>
        <input class="input" type="password" value={pass} onInput={(e) => setPass(e.currentTarget.value)} placeholder="كلمة المرور (إن كانت النسخة مشفّرة)" />
        <button class="btn btn-primary" disabled={busy} onClick={run}>
          {busy ? 'جارٍ الاسترجاع…' : 'استرجاع'}
        </button>
      </div>
    </Sheet>
  );
}

function ResetSheet(props: { open: boolean; onClose: () => void }) {
  const [txt, setTxt] = useState('');
  return (
    <Sheet open={props.open} onClose={props.onClose} title="حذف كل البيانات">
      <div class="stack">
        <p class="muted">سيُحذف الملف، الحصص، القياسات، الصور، الفيديوهات والمحادثات من هذا الجهاز نهائياً. اكتب «حذف» للتأكيد.</p>
        <input class="input" value={txt} onInput={(e) => setTxt(e.currentTarget.value)} />
        <button
          class="btn btn-danger"
          disabled={txt.trim() !== 'حذف'}
          onClick={async () => {
            for (const st of STORES) await clearStore(st);
            photoKey.value = null;
            await loadState();
            bump();
            location.hash = '/';
          }}
        >
          حذف نهائي
        </button>
      </div>
    </Sheet>
  );
}
