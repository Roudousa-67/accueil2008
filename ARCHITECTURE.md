# 🏗️ Architecture Accueil 2008 GT v7.96

## Vue d'ensemble

Accueil 2008 GT est un lanceur Android modulaire avec une architecture organisée par **13 catégories logiques** de ~96 modules JavaScript.

```
┌─────────────────────────────────────────┐
│          UI Layer (Affichage)           │
│  ├── ui-home.js                         │
│  ├── ui-display.js                      │
│  └── ui-*.js (9 modules)                │
├─────────────────────────────────────────┤
│      Core Layer (Fondations)            │
│  ├── core-app.js (bootstrap)            │
│  ├── core-performance.js (profiling)    │
│  ├── core-version.js (versioning)       │
│  └── core-utils.js (helpers)            │
├─────────────────────────────────────────┤
│     Feature Modules (28 catégories)     │
│  ├── Maps (28 fichiers de cartographie) │
│  ├── Navigation (vitesse, trajets)      │
│  ├── Fuel (stations, carburant)         │
│  ├── Settings (réglages iPad modern)    │
│  ├── Media (photos, musique, jeux)      │
│  ├── System (diagnostics, entretien)    │
│  └── ...                                │
├─────────────────────────────────────────┤
│     Service Layer (APIs, Cache)         │
│  ├── service-worker.js (offline mode)   │
│  └── LocalStorage (favoris, prefs)      │
└─────────────────────────────────────────┘
```

## 📁 Structure des fichiers

```
accueil2008/
├── sources_assets/
│   ├── index.html                 (Entry point)
│   ├── core-*.js                  (Fondations: 4 fichiers)
│   ├── ui-*.js                    (UI: 9 fichiers)
│   ├── vehicle-*.js               (Véhicule: 4 fichiers)
│   ├── nav-*.js                   (Navigation: 7 fichiers)
│   ├── fuel-*.js                  (Carburant: 3 fichiers)
│   ├── settings-*.js              (Réglages: 5 fichiers)
│   ├── media-*.js, fun-*.js       (Contenu: 7 fichiers)
│   ├── system-*.js                (Maintenance: 5 fichiers)
│   ├── decor-*.js                 (Décor: 6 fichiers)
│   ├── config-*.js                (Config: 1 fichier)
│   ├── map-*.js                   (Cartes: 28 fichiers)
│   ├── service-worker.js          (Offline support)
│   ├── lib/                        (Librairies externes)
│   │   ├── leaflet.css
│   │   ├── maplibre-gl.css
│   │   ├── suncalc-1.9.0.js
│   │   └── qrcode-generator.js
│   ├── fonts/                      (Polices)
│   └── lib/                        (Assets)
│
├── tests/
│   ├── run-tests.js               (Test runner)
│   ├── unit/
│   │   ├── settings.test.js
│   │   └── nav.test.js
│   └── integration/
│       └── ipad-view.test.js
│
├── scripts/
│   └── build.js                   (Build script)
│
├── .eslintrc.json                 (Linting config)
├── .prettierrc.json               (Format config)
├── package.json                   (Dépendances)
├── ARCHITECTURE.md                (This file)
├── README.md                       (Documentation publique)
└── CHANGELOG.md                    (Historique des versions)
```

## 🔄 Data Flow

```
User Interaction
    ↓
UI Layer (ui-*.js)
    ↓
App Router (core-app.js)
    ↓
Feature Modules (nav-*, settings-*, etc.)
    ↓
Service Worker / Cache / LocalStorage
    ↓
APIs (Mapbox, TomTom, OpenStreetMap)
    ↓
Offline Fallback (cached data)
```

## ⚡ Performance Optimizations (v7.96+)

### 1. Service Worker
- **Offline mode**: Fonctionne sans connexion
- **Cache assets**: CSS, JS, librairies en cache
- **Network first pour API**: Données fraîches prioritaire
- **Cache fallback**: Données en cache si offline

### 2. ESLint & Prettier
- **Code quality**: No unused variables, proper formatting
- **Consistency**: Tous les fichiers dans le même style
- **Pre-commit hooks**: Lint avant chaque commit

### 3. Modular Architecture
- **Clean separation**: Chaque catégorie independante
- **Lazy loading**: Maps chargés seulement si accédés
- **Easy to maintain**: Trouvez un fichier en 3 secondes

## 🧪 Testing

### Tests Unitaires
```javascript
// tests/unit/settings.test.js
describe('Settings iPad View', () => {
  test('Search filters settings correctly', () => {
    // Test recherche
  });
  test('Favorites persist in localStorage', () => {
    // Test localStorage
  });
});
```

### Tests d'Intégration
```javascript
// tests/integration/ipad-view.test.js
describe('iPad Split-View Integration', () => {
  test('Tab switching updates sidebar', () => {
    // Test onglets
  });
  test('Status displays correctly', () => {
    // Test statut
  });
});
```

## 📊 Modules par catégorie

| Catégorie | Fichiers | Description |
|-----------|----------|-------------|
| Core | 4 | Fondations: app, performance, version |
| UI | 9 | Interface: home, display, colors, walls, bars |
| Vehicle | 4 | Véhicule 3D, décor, driver view |
| Navigation | 7 | Vitesse, trajets, statistiques, volumes |
| Fuel | 3 | Stations, carburant, réseaux autoroute |
| Settings | 5 | Réglages main, profiles, ipad-modern |
| Media | 7 | Photos, musique, jeux, notes, tickets |
| System | 5 | Diagnostics, entretien, files, transfer |
| Decor | 6 | Saisons, network, details, construction |
| Maps | 28 | Leaflet, Mapbox, TomTom, OpenStreetMap |
| Config | 1 | Configuration Mapbox |
| **TOTAL** | **96** | **Tous les modules** |

## 🔐 Security Considerations

- **LocalStorage**: Seulement données non-sensibles (favoris, prefs)
- **API Keys**: Mapbox stocké dans config-mapbox-key.js (peut être vide)
- **HTTPS**: Toutes les connexions externes en HTTPS
- **Input Validation**: Search et settings validés avant utilisation

## 🚀 Deployment

### Build
```bash
npm run build
```

### Test
```bash
npm test
```

### Lint
```bash
npm run lint
npm run format
```

### Serve locally
```bash
npm run serve
# Ouvre http://localhost:8000
```

## 📈 Future Improvements

- [ ] TypeScript migration
- [ ] Bundling with esbuild
- [ ] PWA full implementation
- [ ] E2E tests with Playwright
- [ ] Performance monitoring
- [ ] Analytics integration

## 🤝 Contributing

1. Create feature branch
2. Make changes (follow ESLint)
3. Run tests: `npm test`
4. Lint code: `npm run lint:fix`
5. Commit with descriptive message
6. Create PR

---

**Version**: 7.96  
**Last Updated**: Décembre 2026  
**Maintained by**: Roudousa-67
