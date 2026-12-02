/* 7.96 : réglages façon iPad avec split-view (liste gauche, détails droite).
   Adapté au thème et palette existants. Les couleurs suivent le fond et le thème choisis.
   Structure : gauche le menu, droite les détails du réglage sélectionné. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('settings_ipad_view796', 'Réglages iPad split-view', 'Réglages en split-view style iPad : liste gauche, détails droite.', '7.96');
 const on = () => !window.Try750 || Try750.on('settings_ipad_view796');

 const CSS = `
  #settingsIpadView {
   position: fixed; inset: 0; z-index: 9999; display: none;
   background: var(--bg-secondary, #f5f5f7); font-family: system-ui, sans-serif;
  }
  #settingsIpadView.show { display: flex; }
  .settings-ipad-container {
   display: flex; width: 100%; height: 100%; flex-direction: column;
  }
  .settings-ipad-profile {
   background: var(--bg-primary, #fff); border-bottom: 1px solid var(--border, #e5e5e7);
   padding: 20px 32px; display: flex; align-items: center; gap: 16px;
  }
  .settings-ipad-avatar {
   width: 60px; height: 60px; border-radius: 50%;
   background: linear-gradient(135deg, var(--acc, #007AFF), #34C759);
   display: flex; align-items: center; justify-content: center;
   color: white; font-size: 28px; font-weight: bold; flex-shrink: 0;
  }
  .settings-ipad-info h2 {
   font-size: 18px; font-weight: 600; margin-bottom: 4px;
   color: var(--text-primary, #000);
  }
  .settings-ipad-info p {
   font-size: 13px; color: var(--text-secondary, #666);
  }
  .settings-ipad-main {
   display: flex; flex: 1; overflow: hidden;
  }
  .settings-ipad-sidebar {
   width: 320px; background: var(--bg-primary, #fff);
   border-right: 1px solid var(--border, #e5e5e7);
   display: flex; flex-direction: column; overflow-y: auto;
  }
  .settings-ipad-sidebar-header {
   padding: 20px 20px 16px; border-bottom: 1px solid var(--border, #e5e5e7);
  }
  .settings-ipad-sidebar-header h1 {
   font-size: 32px; font-weight: 700; letter-spacing: -0.5px;
   color: var(--text-primary, #000);
  }
  .settings-ipad-search {
   padding: 10px 20px; border-bottom: 1px solid var(--border, #e5e5e7);
  }
  .settings-ipad-search input {
   width: 100%; padding: 8px 12px; border: 1px solid var(--border, #e5e5e7);
   border-radius: 8px; font-size: 14px; background: var(--bg-secondary, #f5f5f7);
   color: var(--text-primary, #000);
  }
  .settings-ipad-section-title {
   padding: 10px 20px 6px; font-size: 12px; font-weight: 600;
   color: var(--text-tertiary, #999); text-transform: uppercase; letter-spacing: 0.8px;
   background: var(--bg-secondary, #f5f5f7);
  }
  .settings-ipad-item {
   padding: 12px 20px; border-bottom: 1px solid var(--border, #e5e5e7);
   cursor: pointer; display: flex; align-items: center; gap: 12px;
   transition: background 0.15s; color: var(--text-primary, #000);
  }
  .settings-ipad-item:hover {
   background: var(--bg-secondary, #f5f5f7);
  }
  .settings-ipad-item.active {
   background: var(--bg-secondary, #f5f5f7); border-left: 4px solid var(--acc, #007AFF);
   padding-left: 16px; font-weight: 500;
  }
  .settings-ipad-item-icon { font-size: 18px; width: 24px; text-align: center; }
  .settings-ipad-item-name { flex: 1; font-size: 15px; }
  .settings-ipad-item-value {
   font-size: 13px; color: var(--text-secondary, #666); text-align: right;
  }
  .settings-ipad-detail {
   flex: 1; display: flex; flex-direction: column; background: var(--bg-secondary, #f5f5f7);
   overflow-y: auto;
  }
  .settings-ipad-detail-header {
   padding: 24px 32px 16px; border-bottom: 1px solid var(--border, #e5e5e7);
   background: var(--bg-primary, #fff);
  }
  .settings-ipad-detail-title {
   font-size: 28px; font-weight: 600; color: var(--text-primary, #000); margin-bottom: 4px;
  }
  .settings-ipad-detail-subtitle {
   font-size: 15px; color: var(--text-secondary, #666);
  }
  .settings-ipad-detail-content {
   padding: 24px 32px; flex: 1; display: flex; flex-direction: column; gap: 12px;
  }
  .settings-ipad-row {
   background: var(--bg-primary, #fff); padding: 16px; border-radius: 10px;
   display: flex; align-items: center; justify-content: space-between;
   border: 1px solid var(--border, #e5e5e7);
  }
  .settings-ipad-row-label { display: flex; flex-direction: column; gap: 4px; }
  .settings-ipad-row-title {
   font-size: 15px; font-weight: 500; color: var(--text-primary, #000);
  }
  .settings-ipad-row-desc {
   font-size: 13px; color: var(--text-secondary, #666);
  }
  .settings-ipad-row-control {
   display: flex; align-items: center; gap: 12px;
  }
  .settings-ipad-toggle {
   width: 50px; height: 32px; background: #e5e5e7;
   border-radius: 16px; position: relative; cursor: pointer;
   transition: background 0.3s; border: none; padding: 0;
  }
  .settings-ipad-toggle.on {
   background: var(--success, #34C759);
  }
  .settings-ipad-toggle-circle {
   width: 28px; height: 28px; background: white; border-radius: 50%;
   position: absolute; top: 2px; left: 2px; transition: left 0.3s;
  }
  .settings-ipad-toggle.on .settings-ipad-toggle-circle {
   left: 20px;
  }
  .settings-ipad-btn {
   padding: 10px 16px; background: var(--acc, #007AFF); color: white;
   border: none; border-radius: 8px; font-size: 14px; font-weight: 600;
   cursor: pointer; transition: background 0.2s;
  }
  .settings-ipad-btn:hover {
   opacity: 0.8;
  }
  .settings-ipad-close {
   position: fixed; top: 20px; right: 32px; background: none; border: none;
   font-size: 32px; cursor: pointer; color: var(--text-primary, #000);
   z-index: 10000;
  }
 `;

 const st = document.createElement('style');
 st.textContent = CSS;
 document.head.appendChild(st);

 // Contenu des réglages
 const SETTINGS = {
  speed: {
   title: 'Alerte de vitesse',
   subtitle: 'Limitation de vitesse en rouge et clignote',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Panneau de limitation</div>
      <div class="settings-ipad-row-desc">Seulement quand tu dépasses</div>
     </div>
     <div class="settings-ipad-row-control">
      <button class="settings-ipad-toggle on" onclick="this.classList.toggle('on')">
       <div class="settings-ipad-toggle-circle"></div>
      </button>
     </div>
    </div>
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Marge d'alerte</div>
      <div class="settings-ipad-row-desc">+3 km/h par défaut</div>
     </div>
    </div>
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Préchargement Alsace</div>
      <div class="settings-ipad-row-desc">95 / 120 zones (8.2 Mo)</div>
     </div>
    </div>
    <div class="settings-ipad-row">
     <button class="settings-ipad-btn">Oublier les limites</button>
    </div>
   `
  },
  mapview: {
   title: 'Vue du widget',
   subtitle: 'Choisir la vue de la route',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Mapbox 3D</div>
      <div class="settings-ipad-row-desc">Volumes réels, bouchons en direct</div>
     </div>
     <span style="font-size:13px;color:var(--acc,#007AFF)">Actif</span>
    </div>
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">3D OpenStreetMap</div>
      <div class="settings-ipad-row-desc">Gratuit, immeubles en 3D</div>
     </div>
    </div>
   `
  },
  brightness: {
   title: 'Luminosité',
   subtitle: 'Régler la luminosité de l\'écran',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Luminosité</div>
     </div>
     <input type="range" min="0" max="100" value="75" style="width:100px">
    </div>
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Auto</div>
     </div>
     <button class="settings-ipad-toggle on" onclick="this.classList.toggle('on')">
      <div class="settings-ipad-toggle-circle"></div>
     </button>
    </div>
   `
  },
  volume: {
   title: 'Volume',
   subtitle: 'Régler le volume général',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Volume général</div>
     </div>
     <input type="range" min="0" max="100" value="45" style="width:100px">
    </div>
   `
  },
  wifi: {
   title: 'Wi-Fi',
   subtitle: 'Gérer la connexion réseau',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Wi-Fi</div>
     </div>
     <button class="settings-ipad-toggle on" onclick="this.classList.toggle('on')">
      <div class="settings-ipad-toggle-circle"></div>
     </button>
    </div>
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Réseau</div>
      <div class="settings-ipad-row-desc">MBUX 71385 - Excellent signal</div>
     </div>
    </div>
   `
  },
  themes: {
   title: 'Thèmes',
   subtitle: 'Couleurs et apparence globales',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">Thème actuel</div>
      <div class="settings-ipad-row-desc">Adapté au fond d'écran</div>
     </div>
    </div>
   `
  },
  wallpapers: {
   title: 'Fonds d\'écran',
   subtitle: 'Choisir le fond d\'écran de l\'accueil',
   render: (p) => `
    <div class="settings-ipad-row">
     <div class="settings-ipad-row-label">
      <div class="settings-ipad-row-title">41 fonds animés</div>
      <div class="settings-ipad-row-desc">Thèmes personnalisés inclus</div>
     </div>
    </div>
   `
  }
 };

 function renderView(p) {
  if (!on()) return '';
  const html = `
   <div id="settingsIpadView" class="show">
    <button class="settings-ipad-close" onclick="this.parentElement.classList.remove('show')">✕</button>
    <div class="settings-ipad-container">
     <div class="settings-ipad-profile" style="background:${p.bg || p.card}">
      <div class="settings-ipad-avatar">👤</div>
      <div class="settings-ipad-info">
       <h2>Accueil 2008 GT</h2>
       <p>ROCO K706 • Android 10 • v7.96</p>
      </div>
     </div>
     <div class="settings-ipad-main">
      <div class="settings-ipad-sidebar">
       <div class="settings-ipad-sidebar-header">
        <h1>Réglages</h1>
       </div>
       <div class="settings-ipad-search">
        <input type="text" placeholder="Rechercher">
       </div>

       <div class="settings-ipad-section-title">GPS et navigation</div>
       <div class="settings-ipad-item active" onclick="showDetail(this, 'speed')">
        <span class="settings-ipad-item-icon">⚠️</span>
        <span class="settings-ipad-item-name">Alerte de vitesse</span>
        <span class="settings-ipad-item-value">Activée</span>
       </div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'mapview')">
        <span class="settings-ipad-item-icon">🗺️</span>
        <span class="settings-ipad-item-name">Vue du widget</span>
        <span class="settings-ipad-item-value">Mapbox</span>
       </div>

       <div class="settings-ipad-section-title">Accueil et affichage</div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'wallpapers')">
        <span class="settings-ipad-item-icon">🎨</span>
        <span class="settings-ipad-item-name">Fonds d'écran</span>
        <span class="settings-ipad-item-value">41 fonds</span>
       </div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'themes')">
        <span class="settings-ipad-item-icon">🎭</span>
        <span class="settings-ipad-item-name">Thèmes</span>
        <span class="settings-ipad-item-value">Clair</span>
       </div>

       <div class="settings-ipad-section-title">Autoradio</div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'brightness')">
        <span class="settings-ipad-item-icon">☀️</span>
        <span class="settings-ipad-item-name">Luminosité</span>
        <span class="settings-ipad-item-value">75%</span>
       </div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'volume')">
        <span class="settings-ipad-item-icon">🔊</span>
        <span class="settings-ipad-item-name">Volume</span>
        <span class="settings-ipad-item-value">45%</span>
       </div>
       <div class="settings-ipad-item" onclick="showDetail(this, 'wifi')">
        <span class="settings-ipad-item-icon">📡</span>
        <span class="settings-ipad-item-name">Wi-Fi</span>
        <span class="settings-ipad-item-value">Connecté</span>
       </div>
      </div>

      <div class="settings-ipad-detail" id="detailPanel">
       <div class="settings-ipad-detail-header">
        <div class="settings-ipad-detail-title">Alerte de vitesse</div>
        <div class="settings-ipad-detail-subtitle">Limitation de vitesse en rouge et clignote</div>
       </div>
       <div class="settings-ipad-detail-content">
        ${SETTINGS.speed.render(p)}
       </div>
      </div>
     </div>
    </div>
   </div>
   <style>
    :root {
     --bg-primary: ${p.bg || p.card};
     --bg-secondary: ${p.wbg || p.card2};
     --border: ${p.border || '#e5e5e7'};
     --text-primary: ${p.txt || '#000'};
     --text-secondary: ${p.mut || '#666'};
     --text-tertiary: ${p.mut2 || '#999'};
     --acc: ${p.acc || '#007AFF'};
     --success: #34C759;
    }
   </style>
  `;
  return html;
 }

 window.showDetail = function (el, id) {
  const items = document.querySelectorAll('.settings-ipad-item');
  items.forEach(item => item.classList.remove('active'));
  el.classList.add('active');

  const panel = document.getElementById('detailPanel');
  const p = safe(() => palette(), {});
  if (SETTINGS[id]) {
   const detail = SETTINGS[id];
   panel.innerHTML = `
    <div class="settings-ipad-detail-header">
     <div class="settings-ipad-detail-title">${detail.title}</div>
     <div class="settings-ipad-detail-subtitle">${detail.subtitle}</div>
    </div>
    <div class="settings-ipad-detail-content">
     ${detail.render(p)}
    </div>
   `;
  }
 };

 // Hook pour ouvrir les réglages
 const os0 = window.openSet;
 window.openSet = function (cat, sub) {
  if (on() && sub === 'Réglages iPad') {
   const p = safe(() => palette(), {});
   const html = renderView(p);
   let el = document.getElementById('settingsIpadView');
   if (!el) {
    el = document.createElement('div');
    document.body.appendChild(el);
   }
   el.outerHTML = html;
   document.getElementById('settingsIpadView').classList.add('show');
   return;
  }
  return os0.apply(this, arguments);
 };

 window.SettingsIpadView = { renderView, SETTINGS };
})();
