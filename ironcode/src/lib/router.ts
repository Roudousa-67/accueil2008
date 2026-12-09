import { signal } from '@preact/signals';

/** Routeur par hash : fonctionne hors ligne, sans serveur, et en PWA installée. */
export interface Route {
  path: string; // ex. "/exercise"
  params: string[]; // segments après le chemin
  query: URLSearchParams;
}

function readRoute(): Route {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [p, q] = raw.split('?');
  const parts = p.split('/').filter(Boolean);
  return {
    path: '/' + (parts[0] ?? ''),
    params: parts.slice(1).map(decodeURIComponent),
    query: new URLSearchParams(q ?? '')
  };
}

export const route = signal<Route>(readRoute());

window.addEventListener('hashchange', () => {
  route.value = readRoute();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
});

export function go(path: string): void {
  if (location.hash === '#' + path) return;
  location.hash = path;
}
export function back(fallback = '/'): void {
  if (history.length > 1) history.back();
  else go(fallback);
}
