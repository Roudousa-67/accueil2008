/**
 * Langues de l'interface : arabe (source), anglais, français, + mode « double langue »
 * (une deuxième langue affichée en petit sous chaque texte, pour apprendre).
 *
 * Le code source garde ses textes arabes. Un traducteur DOM remplace chaque texte arabe
 * affiché par sa traduction (dictionnaire src/i18n/dict.tsv, chargé à la demande) et pose
 * la deuxième langue dans l'attribut data-tx2, rendu en CSS sous le texte.
 */
export type Lang = 'ar' | 'en' | 'fr';

export const LANGS: { id: Lang; name: string; native: string }[] = [
  { id: 'ar', name: 'Arabic', native: 'العربية' },
  { id: 'en', name: 'English', native: 'English' },
  { id: 'fr', name: 'French', native: 'Français' }
];

const AR = /[؀-ۿ]/;
const ATTRS = ['placeholder', 'aria-label', 'title'];

let exact: Map<string, [string, string]> | null = null;
let patterns: { re: RegExp; en: string; fr: string }[] = [];
let loading: Promise<void> | null = null;
const memo: Record<'en' | 'fr', Map<string, string | null>> = { en: new Map(), fr: new Map() };

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function loadDict(): Promise<void> {
  if (exact) return;
  if (!loading) {
    loading = import('../i18n/dict.tsv?raw').then((m) => {
      const map = new Map<string, [string, string]>();
      const pats: typeof patterns = [];
      for (const line of (m.default as string).split('\n')) {
        if (!line) continue;
        const [ar, en, fr] = line.split('\t');
        map.set(ar, [en, fr]);
        if (/\{\d\}/.test(ar)) {
          const src = ar
            .split(/(\{\d\})/)
            .map((part) => (/^\{\d\}$/.test(part) ? '(.+?)' : escapeRe(part)))
            .join('');
          pats.push({ re: new RegExp('^' + src + '$', 's'), en, fr });
        }
      }
      exact = map;
      patterns = pats;
    });
  }
  await loading;
}

function fill(tpl: string, groups: string[], lang: 'en' | 'fr'): string {
  return tpl.replace(/\{(\d)\}/g, (_, i) => {
    const g = groups[+i] ?? '';
    if (!AR.test(g)) return g;
    const tr = translate(g, lang);
    return tr === null ? g : withSpaces(g, tr);
  });
}

/** Traduit un texte arabe (déjà normalisé ou non). null si aucune traduction. */
export function translate(text: string, lang: Lang): string | null {
  if (lang === 'ar') return text;
  if (!exact) return null;
  const s = text.replace(/\s+/g, ' ').trim();
  if (!s || !AR.test(s)) return s;
  const cache = memo[lang];
  if (cache.has(s)) return cache.get(s)!;
  const col = lang === 'en' ? 0 : 1;
  let res: string | null = null;
  const hit = exact.get(s);
  if (hit) res = hit[col];
  if (res === null) {
    for (const p of patterns) {
      const m = p.re.exec(s);
      if (m) {
        res = fill(lang === 'en' ? p.en : p.fr, m.slice(1), lang);
        break;
      }
    }
  }
  if (res === null) {
    // Repli : traduire chaque segment arabe connu (« 8 ديسمبر », « الوزن 76 · الخصر 80 », « مساء الخير، أمين »…).
    let any = false;
    const out = s.replace(/[\u0621-\u064A][\u0621-\u0652\u0670\s()٪]*[\u0621-\u0652\u0670)٪]|[\u0621-\u064A]/g, (run) => {
      const k = run.trim();
      const hit2 = exact!.get(k);
      if (hit2) {
        any = true;
        return run.replace(k, hit2[col]);
      }
      return run;
    });
    if (any) res = out.replace(/،/g, ',');
  }
  cache.set(s, res);
  return res;
}

/** Pour le code : texte dans la langue principale active (sinon l'arabe d'origine). */
export function t(ar: string): string {
  return translate(ar, cur.lang) ?? ar;
}

// ───────── Traducteur DOM ─────────
const cur: { lang: Lang; lang2: Lang | null } = { lang: 'ar', lang2: null };
const ORIG = new WeakMap<Text, string>();
const LAST = new WeakMap<Text, string>();
const ATTR_ORIG = new WeakMap<Element, Record<string, string>>();
const AFTER_FREE = new WeakMap<Element, boolean>();
let observer: MutationObserver | null = null;
let dirtyParents = new Set<Element>();

function withSpaces(orig: string, core: string): string {
  const lead = orig.match(/^\s*/)![0];
  const trail = orig.match(/\s*$/)![0];
  return lead + core + trail;
}

function skip(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  return tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || !!el.closest('[data-notr]');
}

function processText(node: Text): void {
  const parent = node.parentElement;
  if (skip(parent)) return;
  const data = node.data;
  let orig: string;
  if (LAST.get(node) === data && ORIG.has(node)) orig = ORIG.get(node)!;
  else {
    orig = data;
    ORIG.set(node, data);
  }
  if (!AR.test(orig)) {
    LAST.set(node, data);
    return;
  }
  const tr = cur.lang === 'ar' ? null : translate(orig, cur.lang);
  const primary = tr === null ? orig : withSpaces(orig, tr);
  if (data !== primary) node.data = primary;
  LAST.set(node, primary);
  dirtyParents.add(parent!);
}

function processAttrs(el: Element): void {
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const val = el.getAttribute(a)!;
    let rec = ATTR_ORIG.get(el);
    if (!rec) ATTR_ORIG.set(el, (rec = {}));
    const lastKey = '_' + a;
    let orig = rec[a];
    if (orig === undefined || rec[lastKey] !== val) orig = rec[a] = val;
    if (!AR.test(orig)) continue;
    const tr = cur.lang === 'ar' ? orig : translate(orig, cur.lang) ?? orig;
    if (val !== tr) el.setAttribute(a, tr);
    rec[lastKey] = tr;
  }
}

function afterFree(el: Element): boolean {
  let v = AFTER_FREE.get(el);
  if (v === undefined) {
    if (el instanceof SVGElement || el.tagName === 'OPTION' || el.tagName === 'INPUT') v = false;
    else {
      const had = el.hasAttribute('data-tx2');
      v = had || getComputedStyle(el, '::after').content === 'none';
    }
    AFTER_FREE.set(el, v);
  }
  return v;
}

function updateDual(el: Element): void {
  if (!el.isConnected) return;
  let sec = '';
  if (cur.lang2 && cur.lang2 !== cur.lang) {
    const bits: string[] = [];
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType !== 3) continue;
      const o = ORIG.get(n as Text);
      if (!o || !AR.test(o)) continue;
      const s = cur.lang2 === 'ar' ? o.trim() : translate(o, cur.lang2);
      if (s && s !== (n as Text).data.trim()) bits.push(s);
    }
    sec = bits.join(' ').trim();
  }
  if (sec && afterFree(el)) {
    if (el.getAttribute('data-tx2') !== sec) el.setAttribute('data-tx2', sec);
  } else if (el.hasAttribute('data-tx2')) el.removeAttribute('data-tx2');
}

function walk(root: Node): void {
  if (root.nodeType === 3) {
    processText(root as Text);
    return;
  }
  if (root.nodeType !== 1) return;
  const el = root as Element;
  if (skip(el)) return;
  processAttrs(el);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n: Node | null = tw.nextNode();
  while (n) {
    if (n.nodeType === 3) processText(n as Text);
    else processAttrs(n as Element);
    n = tw.nextNode();
  }
}

function flush(): void {
  const ps = dirtyParents;
  dirtyParents = new Set();
  ps.forEach(updateDual);
}

function active(): boolean {
  return cur.lang !== 'ar' || !!cur.lang2;
}

function startObserver(): void {
  if (observer) return;
  observer = new MutationObserver((muts) => {
    if (!active()) return;
    for (const m of muts) {
      if (m.type === 'characterData') processText(m.target as Text);
      else if (m.type === 'attributes') processAttrs(m.target as Element);
      else m.addedNodes.forEach(walk);
    }
    flush();
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

/** Applique la langue principale + la deuxième langue (ou null). */
export async function applyLanguage(lang: Lang, lang2: Lang | null): Promise<void> {
  if (lang2 === lang) lang2 = null;
  if (lang !== 'ar' || lang2) await loadDict();
  cur.lang = lang;
  cur.lang2 = lang2;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.classList.toggle('dual', !!lang2);
  startObserver();
  walk(document.body);
  // Retour à l'arabe seul : restaurer les textes d'origine et vider les data-tx2.
  document.querySelectorAll('[data-tx2]').forEach((e) => dirtyParents.add(e));
  flush();
}

export function currentLang(): Lang {
  return cur.lang;
}

const LANG_EN: Record<Lang, string> = { ar: 'Arabic', en: 'English', fr: 'French' };
/** Consigne de langue pour le coach Claude (remplace « أجب بالعربية » du prompt). */
export function coachLangNote(lang: Lang, lang2: Lang | null): string {
  if (lang === 'ar' && !lang2) return '';
  const main = `Language override: reply in ${LANG_EN[lang]}, not Arabic, unless the user writes to you in another language.`;
  if (!lang2 || lang2 === lang) return lang === 'ar' ? '' : main;
  return `${lang === 'ar' ? '' : main + ' '}The user is learning languages: after each paragraph of your answer in ${LANG_EN[lang]}, add the same paragraph translated into ${LANG_EN[lang2]} on its own line, starting with "↳ ". Keep technical gym terms simple.`;
}
