/** Apparence : couleur d'accent, teinte du fond, taille du texte. Appliqué via variables CSS. */
import type { Settings } from './types';

export const ACCENTS: { id: string; name: string; rgb: [number, number, number]; deep: string }[] = [
  { id: 'lime', name: 'ليموني', rgb: [200, 255, 58], deep: '#9fd22a' },
  { id: 'cyan', name: 'سماوي', rgb: [56, 222, 255], deep: '#1aa9d1' },
  { id: 'orange', name: 'برتقالي', rgb: [255, 146, 48], deep: '#d96a12' },
  { id: 'red', name: 'أحمر', rgb: [255, 84, 84], deep: '#d1393c' },
  { id: 'gold', name: 'ذهبي', rgb: [244, 201, 86], deep: '#c99a2e' },
  { id: 'violet', name: 'بنفسجي', rgb: [176, 134, 255], deep: '#8457e0' },
  { id: 'pink', name: 'وردي', rgb: [255, 102, 178], deep: '#d6408c' },
  { id: 'mint', name: 'نعناعي', rgb: [72, 232, 160], deep: '#22b878' },
  { id: 'silver', name: 'فضي', rgb: [222, 228, 236], deep: '#a6afba' }
];

export const BASES: { id: string; name: string; vars: Record<string, string> }[] = [
  { id: 'obsidian', name: 'أسود معدني', vars: {} },
  {
    id: 'black',
    name: 'أسود تام (AMOLED)',
    vars: { '--obsidian': '#000000', '--charcoal': '#050505', '--graphite': '#0e0f10', '--graphite-2': '#151618', '--graphite-3': '#1e2023' }
  },
  {
    id: 'navy',
    name: 'أزرق ليلي',
    vars: { '--obsidian': '#05080f', '--charcoal': '#0a0f1a', '--graphite': '#111827', '--graphite-2': '#172033', '--graphite-3': '#202b42', '--steel': '#2e3a52' }
  },
  {
    id: 'espresso',
    name: 'بني داكن',
    vars: { '--obsidian': '#0b0806', '--charcoal': '#120e0b', '--graphite': '#1a1511', '--graphite-2': '#221c17', '--graphite-3': '#2d251f', '--steel': '#3d332b' }
  }
];

export const TEXT_SCALES: { v: number; name: string }[] = [
  { v: 0.92, name: 'صغير' },
  { v: 1, name: 'عادي' },
  { v: 1.1, name: 'كبير' },
  { v: 1.22, name: 'كبير جداً' }
];

const BASE_KEYS = ['--obsidian', '--charcoal', '--graphite', '--graphite-2', '--graphite-3', '--steel'];

export function accentOf(s: Pick<Settings, 'accent'>) {
  return ACCENTS.find((a) => a.id === s.accent) ?? ACCENTS[0];
}

/** Couleur d'accent en hex (pour SVG/canvas qui ne lisent pas les variables CSS). */
export function accentHex(s: Pick<Settings, 'accent'>): string {
  return '#' + accentOf(s).rgb.map((n) => n.toString(16).padStart(2, '0')).join('');
}

export function applyTheme(s: Settings): void {
  const root = document.documentElement.style;
  const a = accentOf(s);
  root.setProperty('--accent-rgb', a.rgb.join(', '));
  root.setProperty('--lime-deep', a.deep);
  for (const k of BASE_KEYS) root.removeProperty(k);
  const base = BASES.find((b) => b.id === s.base) ?? BASES[0];
  for (const [k, v] of Object.entries(base.vars)) root.setProperty(k, v);
  root.fontSize = `${16 * (s.textScale ?? 1)}px`;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', base.vars['--obsidian'] ?? '#060708');
}
