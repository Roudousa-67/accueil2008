/* 7.96 amélioré : réglages iPad split-view avec recherche, statut visible, favoris, onglets */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('settings_ipad_view796', 'Réglages iPad split-view', 'Réglages en split-view style iPad : liste gauche, détails droite, recherche, statut visible, favoris.', '7.96');
 const on = () => !window.Try750 || Try750.on('settings_ipad_view796');

 const CSS = `
  #settingsIpadView { position: fixed; inset: 0; z-index: 9999; display: none; background: var(--bg-primary, #fff); font-family: system-ui, sans-serif; }
  #settingsIpadView.show { display: flex; }
  .ipad-container { display: flex; width: 100%; height: 100%; flex-direction: column; }
  .ipad-header { background: var(--bg-primary, #fff); border-bottom: 1px solid var(--border, #e5e5e7); padding: 16px 24px; display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
  .ipad-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--acc, #007AFF), #34C759); display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; font-weight: bold; }
  .ipad-info h2 { font-size: 15px; font-weight: 600; margin: 0; color: var(--text-primary, #000); }
  .ipad-info p { font-size: 12px; color: var(--text-secondary, #666); margin: 2px 0 0; }
  .ipad-close { margin-left: auto; background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-primary, #000); }
  .ipad-main { display: flex; flex: 1; overflow: hidden; }

  /* SIDEBAR */
  .ipad-sidebar { width: 300px; background: var(--bg-secondary, #f5f5f7); border-right: 1px solid var(--border, #e5e5e7); display: flex; flex-direction: column; overflow: hidden; }
  .ipad-search { padding: 12px 16px; background: var(--bg-primary, #fff); border-bottom: 1px solid var(--border, #e5e5e7); flex-shrink: 0; }
  .ipad-search input { width: 100%; padding: 8px 12px; border: 1px solid var(--border, #e5e5e7); border-radius: 8px; font-size: 13px; background: var(--bg-secondary, #f5f5f7); color: var(--text-primary, #000); }
  .ipad-search input::placeholder { color: var(--text-secondary, #999); }
  .ipad-tabs { display: flex; background: var(--bg-primary, #fff); border-bottom: 1px solid var(--border, #e5e5e7); flex-shrink: 0; }
  .ipad-tab { flex: 1; padding: 10px; text-align: center; border-bottom: 2px solid transparent; cursor: pointer; font-size: 11px; color: var(--text-secondary, #999); font-weight: 600; transition: all 0.15s; }
  .ipad-tab:hover { color: var(--acc, #007AFF); background: var(--bg-secondary, #f5f5f7); }
  .ipad-tab.active { color: var(--acc, #007AFF); border-bottom-color: var(--acc, #007AFF); }

  .ipad-sidebar-items { flex: 1; overflow-y: auto; overflow-x: hidden; }
  .ipad-section { padding: 0; }
  .ipad-section-title { padding: 8px 16px 4px; font-size: 10px; font-weight: 700; color: var(--text-tertiary, #999); text-transform: uppercase; letter-spacing: 0.7px; }
  .ipad-item { padding: 10px 16px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 10px; transition: background 0.15s; color: var(--text-primary, #000); border-left: 3px solid transparent; }
  .ipad-item:hover { background: var(--bg-primary, #fff); }
  .ipad-item.active { background: var(--bg-primary, #fff); border-left-color: var(--acc, #007AFF); font-weight: 500; }
  .ipad-item.pinned { font-weight: 600; }
  .ipad-item-icon { font-size: 16px; width: 20px; }
  .ipad-item-name { flex: 1; font-size: 13px; }
  .ipad-item-status { font-size: 11px; color: var(--text-secondary, #999); padding: 2px 6px; background: var(--bg-secondary, #f5f5f7); border-radius: 4px; white-space: nowrap; }

  /* DETAIL */
  .ipad-detail { flex: 1; display: flex; flex-direction: column; background: var(--bg-secondary, #f5f5f7); overflow: hidden; }
  .ipad-detail-header { padding: 16px 24px; border-bottom: 1px solid var(--border, #e5e5e7); background: var(--bg-primary, #fff); flex-shrink: 0; }
  .ipad-detail-title { font-size: 20px; font-weight: 600; color: var(--text-primary, #000); margin: 0; }
  .ipad-detail-subtitle { font-size: 13px; color: var(--text-secondary, #666); margin: 2px 0 0; }
  .ipad-detail-content { padding: 16px 24px; flex: 1; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; gap: 10px; }
  .ipad-row { background: var(--bg-primary, #fff); padding: 12px 16px; border-radius: 8px; display: flex; align-items: center; justify-content: space-between; border: 1px solid var(--border, #e5e5e7); }
  .ipad-row-label { display: flex; flex-direction: column; gap: 2px; }
  .ipad-row-title { font-size: 14px; font-weight: 500; color: var(--text-primary, #000); }
  .ipad-row-desc { font-size: 12px; color: var(--text-secondary, #666); }
  .ipad-row-control { display: flex; align-items: center; gap: 10px; }
  .ipad-toggle { width: 48px; height: 28px; background: #d0d0d5; border-radius: 14px; position: relative; cursor: pointer; transition: background 0.3s; border: none; padding: 0; }
  .ipad-toggle.on { background: var(--success, #34C759); }
  .ipad-toggle-circle { width: 24px; height: 24px; background: white; border-radius: 50%; position: absolute; top: 2px; left: 2px; transition: left 0.3s; }
  .ipad-toggle.on .ipad-toggle-circle { left: 22px; }
 `;

 const SETTINGS = {
  speed: { title: 'Alerte de vitesse', subtitle: 'Limitation seulement au-dessus', status: '+3 km/h', tab: 'Navigation', icon: '⚠️',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Panneau</div><div class="ipad-row-desc">Seulement au-dessus limite</div></div><button class="ipad-toggle on" onclick="this.classList.toggle('on')"><div class="ipad-toggle-circle"></div></button></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Marge</div><div class="ipad-row-desc">+3 km/h</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Préchargement</div><div class="ipad-row-desc">95/120 zones</div></div></div>`
  },
  mapview: { title: 'Vue du widget', subtitle: 'Décor, 3D, Mapbox', status: 'Mapbox 3D', tab: 'Navigation', icon: '🗺️',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Mapbox 3D</div><div class="ipad-row-desc">Actif • Bouchons en direct</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">3D OpenStreetMap</div><div class="ipad-row-desc">Gratuit</div></div></div>`
  },
  brightness: { title: 'Luminosité', subtitle: 'Écran', status: '75%', tab: 'Système', icon: '☀️',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Luminosité</div></div><input type="range" min="0" max="100" value="75" style="width:80px"></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Auto</div></div><button class="ipad-toggle on" onclick="this.classList.toggle('on')"><div class="ipad-toggle-circle"></div></button></div>`
  },
  volume: { title: 'Volume', subtitle: 'Son général', status: '45%', tab: 'Système', icon: '🔊',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Volume</div></div><input type="range" min="0" max="100" value="45" style="width:80px"></div>`
  },
  wifi: { title: 'Wi-Fi', subtitle: 'Connexion réseau', status: 'Actif', tab: 'Système', icon: '📡',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Wi-Fi</div></div><button class="ipad-toggle on" onclick="this.classList.toggle('on')"><div class="ipad-toggle-circle"></div></button></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Réseau</div><div class="ipad-row-desc">MBUX 71385</div></div></div>`
  },
  bluetooth: { title: 'Bluetooth', subtitle: 'Appareils sans fil', status: 'Éteint', tab: 'Système', icon: '🔵',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Bluetooth</div></div><button class="ipad-toggle" onclick="this.classList.toggle('on')"><div class="ipad-toggle-circle"></div></button></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Appareils appairés</div><div class="ipad-row-desc">Aucun appareil en ce moment</div></div></div>`
  },
  wallpapers: { title: 'Fonds d\'écran', subtitle: 'Accueil et lock screen', status: 'Dégradé bleu', tab: 'Apparence', icon: '🎨',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Fond d'écran actuel</div><div class="ipad-row-desc">Dégradé bleu</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Fonds disponibles</div><div class="ipad-row-desc">12 fonds préchargés</div></div></div>`
  },
  themes: { title: 'Thèmes', subtitle: 'Couleurs et style', status: 'Auto jour/nuit', tab: 'Apparence', icon: '🎭',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Thème actuel</div><div class="ipad-row-desc">Automatique (jour/nuit)</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Thèmes personnalisés</div><div class="ipad-row-desc">Créez vos propres thèmes</div></div></div>`
  },
  about: { title: 'Version et mise à jour', subtitle: 'À propos de cette version', status: '7.96', tab: 'Infos', icon: 'ℹ️',
   render: (p) => `<div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Version</div><div class="ipad-row-desc">7.96 • Décembre 2026</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Vérifier les mises à jour</div><div class="ipad-row-desc">Vous avez la dernière version</div></div></div><div class="ipad-row"><div class="ipad-row-label"><div class="ipad-row-title">Réglages iPad split-view</div><div class="ipad-row-desc">Nouveauté de la 7.96</div></div></div>`
  }
 };

 const FAVORITES = JSON.parse(localStorage.getItem('ipadSettingsFavorites') || '["brightness","volume","wifi"]');
 const CURRENT_TAB = localStorage.getItem('ipadSettingsTab') || 'Système';

 function saveFavorites() { localStorage.setItem('ipadSettingsFavorites', JSON.stringify(FAVORITES)); }
 function saveTab(tab) { localStorage.setItem('ipadSettingsTab', tab); }

 function renderView(p) {
  if (!on()) return '';
  const tabs = [...new Set(Object.values(SETTINGS).map(s => s.tab))];
  return `<div id="settingsIpadView" class="show">
   <div class="ipad-container">
    <div class="ipad-header">
     <div class="ipad-avatar">👤</div>
     <div class="ipad-info"><h2>Accueil 2008 GT</h2><p>ROCO K706 • v7.96</p></div>
     <button class="ipad-close" onclick="this.closest('#settingsIpadView').classList.remove('show')">✕</button>
    </div>
    <div class="ipad-main">
     <div class="ipad-sidebar">
      <div class="ipad-search"><input type="text" placeholder="Chercher..." id="searchInput" oninput="filterSettings(this.value)"></div>
      <div class="ipad-tabs">${tabs.map(t => `<div class="ipad-tab ${t === CURRENT_TAB ? 'active' : ''}" onclick="switchTab('${t}')">${t}</div>`).join('')}</div>
      <div class="ipad-sidebar-items" id="sidebarItems"></div>
     </div>
     <div class="ipad-detail">
      <div class="ipad-detail-header">
       <h3 class="ipad-detail-title" id="detailTitle">Luminosité</h3>
       <p class="ipad-detail-subtitle" id="detailSubtitle">Écran</p>
      </div>
      <div class="ipad-detail-content" id="detailContent"></div>
     </div>
    </div>
   </div>
  </div>
  <style>${CSS}</style>`;
 }

 function renderSidebar(tab = CURRENT_TAB, query = '') {
  const filtered = Object.entries(SETTINGS).filter(([k, v]) => {
   const matches = !query || k.includes(query.toLowerCase()) || v.title.toLowerCase().includes(query.toLowerCase());
   const inTab = v.tab === tab;
   return matches && inTab;
  });

  let html = '';
  if (FAVORITES.length > 0 && filtered.some(([k]) => FAVORITES.includes(k))) {
   html += '<div class="ipad-section"><div class="ipad-section-title">Favoris</div>';
   filtered.forEach(([k, v]) => {
    if (FAVORITES.includes(k)) {
     html += `<div class="ipad-item pinned active" onclick="showDetail('${k}')"><span class="ipad-item-icon">★ ${v.icon}</span><span class="ipad-item-name">${v.title}</span><span class="ipad-item-status">${v.status}</span></div>`;
    }
   });
   html += '</div>';
  }

  html += '<div class="ipad-section"><div class="ipad-section-title">Tous les réglages</div>';
  filtered.forEach(([k, v]) => {
   if (!FAVORITES.includes(k)) {
    html += `<div class="ipad-item" onclick="showDetail('${k}')"><span class="ipad-item-icon">${v.icon}</span><span class="ipad-item-name">${v.title}</span><span class="ipad-item-status">${v.status}</span></div>`;
   }
  });
  html += '</div>';

  document.getElementById('sidebarItems').innerHTML = html;
 }

 window.switchTab = function(tab) {
  CURRENT_TAB = tab;
  saveTab(tab);
  document.querySelectorAll('.ipad-tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  renderSidebar(tab, document.getElementById('searchInput').value);
 };

 window.filterSettings = function(query) {
  renderSidebar(CURRENT_TAB, query);
 };

 window.showDetail = function(id) {
  const p = safe(() => palette(), {});
  if (SETTINGS[id]) {
   const detail = SETTINGS[id];
   document.getElementById('detailTitle').textContent = detail.title;
   document.getElementById('detailSubtitle').textContent = detail.subtitle;
   document.getElementById('detailContent').innerHTML = detail.render(p);
   renderSidebar(CURRENT_TAB, document.getElementById('searchInput').value);
  }
 };

 const os0 = window.openSet;
 window.openSet = function(cat, sub) {
  if (on() && sub === 'Réglages iPad') {
   const p = safe(() => palette(), {});
   const html = renderView(p);
   let el = document.getElementById('settingsIpadView');
   if (!el) {
    el = document.createElement('div');
    document.body.appendChild(el);
   }
   el.outerHTML = html;
   renderSidebar(CURRENT_TAB, '');
   showDetail('brightness');
   document.getElementById('settingsIpadView').classList.add('show');
   return;
  }
  return os0.apply(this, arguments);
 };

 window.SettingsIpadView = { renderView, SETTINGS };
})();
