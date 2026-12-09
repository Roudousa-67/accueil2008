import { render } from 'preact';
import '@fontsource/ibm-plex-sans-arabic/300.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/barlow-condensed/700-italic.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import { App } from './app';
import { loadState } from './lib/store';
import { requestPersistence } from './lib/db';

loadState();
requestPersistence();

import { isNative } from './lib/backup';

// Dans l'APK les fichiers sont déjà locaux : pas de service worker.
if ('serviceWorker' in navigator && import.meta.env.PROD && !isNative()) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}

render(<App />, document.getElementById('app')!);
