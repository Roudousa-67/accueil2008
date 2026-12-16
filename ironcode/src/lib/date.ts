/** Dates locales au format yyyy-mm-dd (pas d'UTC : on veut le jour de l'utilisateur). */
export function iso(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function today(): string {
  return iso(new Date());
}
export function parse(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
export function addDays(s: string, n: number): string {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
}
export const WEEKDAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const WEEKDAYS_SHORT = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
export const MONTHS_AR = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function fmtDate(s: string, withYear = false): string {
  const d = parse(s);
  return `${d.getDate()} ${MONTHS_AR[d.getMonth()]}${withYear ? ' ' + d.getFullYear() : ''}`;
}
export function fmtShort(s: string): string {
  const d = parse(s);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}
export function weekdayName(s: string): string {
  return WEEKDAYS_AR[parse(s).getDay()];
}
/** Début de semaine : samedi (semaine algérienne). */
export function weekStart(s: string): string {
  const d = parse(s);
  const diff = (d.getDay() + 1) % 7; // samedi -> 0
  d.setDate(d.getDate() - diff);
  return iso(d);
}
export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'ليلة هادئة';
  if (h < 12) return 'صباح الخير';
  if (h < 18) return 'مساء الخير';
  return 'مساء النور';
}
export function minutesToHM(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
export function hoursBetweenTimes(bed: string, wake: string): number {
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  let mins = wh * 60 + wm - (bh * 60 + bm);
  if (mins <= 0) mins += 24 * 60;
  return Math.round((mins / 60) * 10) / 10;
}
