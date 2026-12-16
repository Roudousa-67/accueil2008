import { useMemo, useState } from 'preact/hooks';
import { Save } from 'lucide-preact';
import type { Allergen, EquipmentAccess, Experience, Goal, Injury, Lifestyle, Profile } from '../lib/types';
import { profile, saveProfile, toast } from '../lib/store';
import { WEEKDAYS_AR } from '../lib/date';
import { computeTargets } from '../domain/nutrition';
import { ALLERGEN_AR, EQUIP_INFO, EXP_INFO, GOAL_INFO, INJURY_AR, LIFE_INFO } from './Onboarding';
import { FOODS } from '../data/foods';
import { Callout, Chips, Hero, Section, Segmented, Stepper } from '../components/ui';

export function ProfilePage() {
  const [p, setP] = useState<Profile>({ ...profile.value! });
  const set = (patch: Partial<Profile>) => setP({ ...p, ...patch });
  const t = useMemo(() => computeTargets(p), [p]);
  const dirty = JSON.stringify(p) !== JSON.stringify(profile.value);
  const valid = p.trainingWeekdays.length === p.daysPerWeek && p.age >= 14 && p.heightCm >= 130 && p.weightKg >= 35;

  async function save() {
    await saveProfile(p);
    toast('تم تحديث الملف — البرنامج والتغذية أعيد حسابهما');
  }

  return (
    <div class="page">
      <Hero bg="profile" eyebrow="MY PROFILE" title="ملفي البدني" sub="كل تعديل يعيد حساب البرنامج والأهداف الغذائية" backTo="/more" size="compact" />
      <div class="content stagger" style={{ paddingBottom: 140 }}>
        <Section title="البيانات" eyebrow="BODY">
          <div class="card stack">
            <label class="field">
              <span>الاسم</span>
              <input class="input" value={p.name} maxLength={30} onInput={(e) => set({ name: e.currentTarget.value })} />
            </label>
            <Segmented value={p.sex} onChange={(sex) => set({ sex })} options={[{ value: 'male', label: 'ذكر' }, { value: 'female', label: 'أنثى' }]} />
            <div class="grid-2">
              <label class="field">
                <span>العمر</span>
                <Stepper value={p.age} onChange={(v) => set({ age: v ?? 0 })} min={14} max={90} />
              </label>
              <label class="field">
                <span>الطول (سم)</span>
                <Stepper value={p.heightCm} onChange={(v) => set({ heightCm: v ?? 0 })} min={130} max={230} />
              </label>
              <label class="field">
                <span>الوزن (كغ)</span>
                <Stepper value={p.weightKg} onChange={(v) => set({ weightKg: v ?? 0 })} step={0.5} min={35} max={250} />
              </label>
              <label class="field">
                <span>الوزن المستهدف</span>
                <Stepper value={p.targetWeightKg} onChange={(v) => set({ targetWeightKg: v ?? 0 })} step={0.5} min={35} max={250} />
              </label>
            </div>
          </div>
        </Section>

        <Section title="الهدف والخبرة" eyebrow="GOAL">
          <div class="card stack">
            <label class="field">
              <span>الهدف</span>
              <select class="select" value={p.goal} onChange={(e) => set({ goal: e.currentTarget.value as Goal })}>
                {(Object.keys(GOAL_INFO) as Goal[]).map((g) => (
                  <option value={g}>{GOAL_INFO[g].ar}</option>
                ))}
              </select>
            </label>
            <label class="field">
              <span>الخبرة</span>
              <select class="select" value={p.experience} onChange={(e) => set({ experience: e.currentTarget.value as Experience })}>
                {(Object.keys(EXP_INFO) as Experience[]).map((g) => (
                  <option value={g}>{EXP_INFO[g].ar}</option>
                ))}
              </select>
            </label>
            <label class="field">
              <span>النشاط اليومي</span>
              <select class="select" value={p.lifestyle} onChange={(e) => set({ lifestyle: e.currentTarget.value as Lifestyle })}>
                {(Object.keys(LIFE_INFO) as Lifestyle[]).map((g) => (
                  <option value={g}>{LIFE_INFO[g].ar}</option>
                ))}
              </select>
            </label>
            <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>تغيير الخبرة لا يغيّر مرحلتك الحالية؛ المرحلة تتغير من صفحة التدريب بعد التقييم.</span>
          </div>
        </Section>

        <Section title="الجدول والمعدات" eyebrow="SCHEDULE">
          <div class="card stack">
            <label class="field">
              <span>الحصص في الأسبوع</span>
              <Segmented value={p.daysPerWeek} onChange={(d) => set({ daysPerWeek: d, trainingWeekdays: p.trainingWeekdays.slice(0, d) })} options={[2, 3, 4, 5, 6].map((d) => ({ value: d, label: String(d) }))} />
            </label>
            <div class="field">
              <span>
                الأيام ({p.trainingWeekdays.length}/{p.daysPerWeek})
              </span>
              <div class="weekdays">
                {[6, 0, 1, 2, 3, 4, 5].map((d) => {
                  const on = p.trainingWeekdays.includes(d);
                  return (
                    <button class="chip" aria-pressed={on} onClick={() => (on ? set({ trainingWeekdays: p.trainingWeekdays.filter((x) => x !== d) }) : p.trainingWeekdays.length < p.daysPerWeek && set({ trainingWeekdays: [...p.trainingWeekdays, d] }))}>
                      {WEEKDAYS_AR[d]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div class="grid-2">
              <label class="field">
                <span>مدة الحصة (د)</span>
                <Stepper value={p.sessionMinutes} onChange={(v) => set({ sessionMinutes: v ?? 30 })} step={5} min={30} max={120} />
              </label>
              <label class="field">
                <span>وقت التدريب</span>
                <input class="input num" type="time" value={p.trainingTime} onInput={(e) => set({ trainingTime: e.currentTarget.value })} />
              </label>
            </div>
            <label class="field">
              <span>المعدات</span>
              <select class="select" value={p.equipment} onChange={(e) => set({ equipment: e.currentTarget.value as EquipmentAccess })}>
                {(Object.keys(EQUIP_INFO) as EquipmentAccess[]).map((g) => (
                  <option value={g}>{EQUIP_INFO[g].ar}</option>
                ))}
              </select>
            </label>
            {p.equipment !== 'gym' && (
              <>
                <div class="row between">
                  <span>مقعد</span>
                  <button role="switch" aria-checked={p.hasBench} class="toggle" onClick={() => set({ hasBench: !p.hasBench })} />
                </div>
                <div class="row between">
                  <span>عقلة</span>
                  <button role="switch" aria-checked={p.hasPullupBar} class="toggle" onClick={() => set({ hasPullupBar: !p.hasPullupBar })} />
                </div>
              </>
            )}
          </div>
        </Section>

        <Section title="التغذية والقيود" eyebrow="RESTRICTIONS">
          <div class="card stack">
            <div class="field">
              <span>الحساسية</span>
              <Chips<Allergen> wrap value={p.allergens} onChange={(allergens) => set({ allergens })} options={(Object.keys(ALLERGEN_AR) as Allergen[]).map((a) => ({ value: a, label: ALLERGEN_AR[a] }))} />
            </div>
            <div class="field">
              <span>أطعمة مستبعدة</span>
              <select
                class="select"
                value=""
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  if (v && !p.excludedFoods.includes(v)) set({ excludedFoods: [...p.excludedFoods, v] });
                }}
              >
                <option value="">+ أضف طعاماً…</option>
                {FOODS.filter((f) => !p.excludedFoods.includes(f.id)).map((f) => (
                  <option value={f.id}>{f.ar}</option>
                ))}
              </select>
              <div class="chips wrap">
                {p.excludedFoods.map((id) => (
                  <button class="chip" aria-pressed="true" onClick={() => set({ excludedFoods: p.excludedFoods.filter((x) => x !== id) })}>
                    {FOODS.find((f) => f.id === id)?.ar ?? id} ×
                  </button>
                ))}
              </div>
            </div>
            <div class="field">
              <span>الإصابات</span>
              <Chips<Injury> wrap value={p.injuries} onChange={(injuries) => set({ injuries })} options={(Object.keys(INJURY_AR) as Injury[]).map((a) => ({ value: a, label: INJURY_AR[a] }))} />
            </div>
            <label class="field">
              <span>ملاحظات</span>
              <textarea class="textarea" rows={2} value={p.injuryNotes} onInput={(e) => set({ injuryNotes: e.currentTarget.value })} />
            </label>
          </div>
        </Section>

        <div class="card card-metal row between">
          <span class="muted">الأهداف بعد التعديل</span>
          <span class="num">
            {t.kcal} kcal · P {t.protein} · C {t.carbs} · F {t.fat}
          </span>
        </div>
        {t.warnings.map((w) => (
          <Callout kind="warn">{w}</Callout>
        ))}
      </div>
      {dirty && (
        <div class="save-bar">
          <button class="btn btn-ghost" onClick={() => setP({ ...profile.value! })}>
            تراجع
          </button>
          <button class="btn btn-primary grow" disabled={!valid} onClick={save}>
            <Save size={16} /> حفظ التعديلات
          </button>
        </div>
      )}
    </div>
  );
}
