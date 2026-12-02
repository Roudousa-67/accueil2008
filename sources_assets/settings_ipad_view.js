/* 7.96 : réglages façon iPad avec split-view (liste gauche, détails droite).
   Sans scroll : tout visible côte à côte, comme un vrai iPad. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 if (window.Try750) Try750.register('settings_ipad_view796', 'Réglages iPad split-view', 'Réglages en split-view style iPad : liste gauche sans scroll, détails droite sans scroll.', '7.96');
 const on = () => !window.Try750 || Try750.on('settings_ipad_view796');

 const CSS = `
  #settingsIpadView {
   position: fixed; inset: 0; z-index: 9999; display: none;
   background: var(--bg-primary, #fff); font-family: system-ui, sans-serif;
  }
  #settingsIpadView.show { display: flex; }
  .ipad-container { display: flex; width: 100%; height: 100%; flex-direction: column; }
  .ipad-header {
   background: var(--bg-primary, #fff); border-bottom: 1px solid var(--border, #e5e5e7);
   padding: 16px 24px; display: flex; align-items: center; gap: 12px; flex-shrink: 0;
  }
  .ipad-avatar {
   width: 48px; height: 48px; border-radius: 50%;
   background: linear-gradient(135deg, var(--acc, #007AFF), #34C759);
   display: flex; align-items: center; justify-content: center;
   color: white; font-size: 24px; font-weight: bold;
  }
  .ipad-info h2 {
   font-size: 15px; font-weight: 600; margin: 0;
   color: var(--text-primary, #000);
  }
  .ipad-info p {
   font-size: 12px; color: var(--text-secondary, #666); margin: 2px 0 0;
  }
  .ipad-close {
   margin-left: auto; background: none; border: none; font-size: 28px;
   cursor: pointer; color: var(--text-primary, #000);
  }
  .ipad-main { display: flex; flex: 1; overflow: hidden; }
  .ipad-sidebar {
   width: 280px; background: var(--bg-secondary, #f5f5f7);
   border-right: 1px solid var(--border, #e5e5e7);
   display: flex; flex-direction: column; overflow: hidden;
  }
  .ipad-sidebar-items {
   flex: 1; overflow-y: auto; overflow-x: hidden;
  }
  .ipad-section {
   padding: 0;
  }
  .ipad-section-title {
   padding: 8px 16px 4px; font-size: 11px; font-weight: 600;
   color: var(--text-tertiary, #999); text-transform: uppercase; letter-spacing: 0.7px;
  }
  .ipad-item {
   padding: 10px 16px; cursor: pointer; display: flex; align-items: center;
   gap: 10px; transition: background 0.15s; color: var(--text-primary, #000);
   border-left: 3px solid transparent;
  }
  .ipad-item:hover {
   background: var(--bg-primary, #fff);
  }
  .ipad-item.active {
   background: var(--bg-primary, #fff); border-left-color: var(--acc, #007AFF);
   font-weight: 500;
  }
  .ipad-item-icon { font-size: 16px; width: 20px; }
  .ipad-item-name { flex: 1; font-size: 14px; }
  .ipad-item-value {
   font-size: 12px; color: var(--text-secondary, #666);
  }
  .ipad-detail {
   flex: 1; display: flex; flex-direction: column; background: var(--bg-secondary, #f5f5f7);
   overflow: hidden;
  }
  .ipad-detail-header {
   padding: 16px 24px; border-bottom: 1px solid var(--border, #e5e5e7);
   background: var(--bg-primary, #fff); flex-shrink: 0;
  }
  .ipad-detail-title {
   font-size: 20px; font-weight: 600; color: var(--text-primary, #000); margin: 0;
  }
  .ipad-detail-subtitle {
   font-size: 13px; color: var(--text-secondary, #666); margin: 2px 0 0;
  }
  .ipad-detail-content {
   padding: 16px 24px; flex: 1; overflow-y: auto; overflow-x: hidden;
   display: flex; flex-direction: column; gap: 10px;
  }
  .ipad-row {
   background: var(--bg-primary, #fff); padding: 12px 16px; border-radius: 8px;
   display: flex; align-items: center; justify-content: space-between;
   border: 1px solid var(--border, #e5e5e7);
  }
  .ipad-row-label { display: flex; flex-direction: column; gap: 2px; }
  .ipad-row-title {
   font-size: 14px; font-weight: 500; color: var(--text-primary, #000);
  }
  .ipad-row-desc {
   font-size: 12px; color: var(--text-secondary, #666);
  }
  .ipad-row-control {
   display: flex; align-items: center; gap: 10px;
  }
  .ipad-toggle {
   width: 48px; height: 28px; background: #d0d0d5;
   border-radius: 14px; position: relative; cursor: pointer;
   transition: background 0.3s; border: none; padding: 0;
  }
  .ipad-toggle.on {
   background: var(--success, #34C759);
  }
  .ipad-toggle-circle {
   width: 24px; height: 24px; background: white; border-radius: 50%;
   position: absolute; top: 2px; left: 2px; transition: left 0.3s;
  }
  .ipad-toggle.on .ipad-toggle-circle {
   left: 22px;
  }
  .ipad-btn {
   padding: 8px 14px; background: var(--acc, #007AFF); color: white;
   border: none; border-radius: 6px; font-size: 13px; font-weight: 600;
   cursor: pointer; transition: opacity 0.2s;
  }
  .ipad-btn:hover {
   opacity: 0.8;
  }
 `;

 const st = document.createElement('style');
 st.textContent = CSS;
 document.head.appendChild(st);

 const SETTINGS = {
  speed: {
   title: 'Alerte de vitesse',
   subtitle: 'Limitation seulement au-dessus',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Panneau</div>
      <div class="ipad-row-desc">Seulement au-dessus limite</div>
     </div>
     <button class="ipad-toggle on" onclick="this.classList.toggle('on')">
      <div class="ipad-toggle-circle"></div>
     </button>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Marge</div>
      <div class="ipad-row-desc">+3 km/h</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Préchargement</div>
      <div class="ipad-row-desc">95/120 zones</div>
     </div>
    </div>
   `
  },
  mapview: {
   title: 'Vue du widget',
   subtitle: 'Décor, 3D, Mapbox',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Mapbox 3D</div>
      <div class="ipad-row-desc">Actif • Bouchons en direct</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">3D OpenStreetMap</div>
      <div class="ipad-row-desc">Gratuit</div>
     </div>
    </div>
   `
  },
  brightness: {
   title: 'Luminosité',
   subtitle: 'Écran',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Luminosité</div>
     </div>
     <input type="range" min="0" max="100" value="75" style="width:80px">
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Auto</div>
     </div>
     <button class="ipad-toggle on" onclick="this.classList.toggle('on')">
      <div class="ipad-toggle-circle"></div>
     </button>
    </div>
   `
  },
  volume: {
   title: 'Volume',
   subtitle: 'Son général',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Volume</div>
     </div>
     <input type="range" min="0" max="100" value="45" style="width:80px">
    </div>
   `
  },
  wifi: {
   title: 'Wi-Fi',
   subtitle: 'Connexion réseau',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Wi-Fi</div>
     </div>
     <button class="ipad-toggle on" onclick="this.classList.toggle('on')">
      <div class="ipad-toggle-circle"></div>
     </button>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Réseau</div>
      <div class="ipad-row-desc">MBUX 71385</div>
     </div>
    </div>
   `
  },
  bluetooth: {
   title: 'Bluetooth',
   subtitle: 'Appareils sans fil',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Bluetooth</div>
     </div>
     <button class="ipad-toggle" onclick="this.classList.toggle('on')">
      <div class="ipad-toggle-circle"></div>
     </button>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Appareils appairés</div>
      <div class="ipad-row-desc">Aucun appareil en ce moment</div>
     </div>
    </div>
   `
  },
  wallpapers: {
   title: 'Fonds d\'écran',
   subtitle: 'Accueil et lock screen',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Fond d'écran actuel</div>
      <div class="ipad-row-desc">Dégradé bleu</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Fonds disponibles</div>
      <div class="ipad-row-desc">12 fonds préchargés</div>
     </div>
    </div>
   `
  },
  themes: {
   title: 'Thèmes',
   subtitle: 'Couleurs et style',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Thème actuel</div>
      <div class="ipad-row-desc">Automatique (jour/nuit)</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Thèmes personnalisés</div>
      <div class="ipad-row-desc">Créez vos propres thèmes</div>
     </div>
    </div>
   `
  },
  about: {
   title: 'Version et mise à jour',
   subtitle: 'À propos de cette version',
   render: (p) => `
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Version</div>
      <div class="ipad-row-desc">7.96 • Décembre 2026</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Vérifier les mises à jour</div>
      <div class="ipad-row-desc">Vous avez la dernière version</div>
     </div>
    </div>
    <div class="ipad-row">
     <div class="ipad-row-label">
      <div class="ipad-row-title">Réglages iPad split-view</div>
      <div class="ipad-row-desc">Nouveauté de la 7.96</div>
     </div>
    </div>
   `
  }
 };

 function renderView(p) {
  if (!on()) return '';
  return `
   <div id="settingsIpadView" class="show">
    <div class="ipad-container">
     <div class="ipad-header">
      <div class="ipad-avatar">👤</div>
      <div class="ipad-info">
       <h2>Accueil 2008 GT</h2>
       <p>ROCO K706 • v7.96</p>
      </div>
      <button class="ipad-close" onclick="this.closest('#settingsIpadView').classList.remove('show')">✕</button>
     </div>
     <div class="ipad-main">
      <div class="ipad-sidebar">
       <div class="ipad-sidebar-items">
        <div class="ipad-section">
         <div class="ipad-section-title">Connexion</div>
         <div class="ipad-item" onclick="showDetail(this, 'wifi')">
          <span class="ipad-item-icon">📡</span>
          <span class="ipad-item-name">Wi-Fi</span>
         </div>
         <div class="ipad-item" onclick="showDetail(this, 'bluetooth')">
          <span class="ipad-item-icon">🔵</span>
          <span class="ipad-item-name">Bluetooth</span>
         </div>
        </div>
        <div class="ipad-section">
         <div class="ipad-section-title">Affichage et son</div>
         <div class="ipad-item" onclick="showDetail(this, 'brightness')">
          <span class="ipad-item-icon">☀️</span>
          <span class="ipad-item-name">Luminosité</span>
         </div>
         <div class="ipad-item" onclick="showDetail(this, 'volume')">
          <span class="ipad-item-icon">🔊</span>
          <span class="ipad-item-name">Volume</span>
         </div>
        </div>
        <div class="ipad-section">
         <div class="ipad-section-title">Navigation et route</div>
         <div class="ipad-item active" onclick="showDetail(this, 'speed')">
          <span class="ipad-item-icon">⚠️</span>
          <span class="ipad-item-name">Alerte de vitesse</span>
         </div>
         <div class="ipad-item" onclick="showDetail(this, 'mapview')">
          <span class="ipad-item-icon">🗺️</span>
          <span class="ipad-item-name">Vue du widget</span>
         </div>
        </div>
        <div class="ipad-section">
         <div class="ipad-section-title">Accueil et apparence</div>
         <div class="ipad-item" onclick="showDetail(this, 'wallpapers')">
          <span class="ipad-item-icon">🎨</span>
          <span class="ipad-item-name">Fonds d'écran</span>
         </div>
         <div class="ipad-item" onclick="showDetail(this, 'themes')">
          <span class="ipad-item-icon">🎭</span>
          <span class="ipad-item-name">Thèmes</span>
         </div>
        </div>
        <div class="ipad-section">
         <div class="ipad-section-title">À propos</div>
         <div class="ipad-item" onclick="showDetail(this, 'about')">
          <span class="ipad-item-icon">ℹ️</span>
          <span class="ipad-item-name">Version et mise à jour</span>
         </div>
        </div>
       </div>
      </div>
      <div class="ipad-detail" id="detailPanel">
       <div class="ipad-detail-header">
        <h3 class="ipad-detail-title">Alerte de vitesse</h3>
        <p class="ipad-detail-subtitle">Limitation seulement au-dessus</p>
       </div>
       <div class="ipad-detail-content" id="detailContent">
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
 }

 window.showDetail = function (el, id) {
  const items = document.querySelectorAll('.ipad-item');
  items.forEach(item => item.classList.remove('active'));
  el.classList.add('active');

  const p = safe(() => palette(), {});
  if (SETTINGS[id]) {
   const detail = SETTINGS[id];
   const contentDiv = document.getElementById('detailContent');
   const headerDiv = document.querySelector('.ipad-detail-header');
   headerDiv.innerHTML = `
    <h3 class="ipad-detail-title">${detail.title}</h3>
    <p class="ipad-detail-subtitle">${detail.subtitle}</p>
   `;
   contentDiv.innerHTML = detail.render(p);
  }
 };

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
