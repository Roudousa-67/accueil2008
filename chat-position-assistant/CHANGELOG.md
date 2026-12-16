# Changelog — Chat Position Assistant

## 1.0.0 (versionCode 3) — 2026-12-16
**Fonctionnement automatique**
- Retour automatique, protection des vocaux, mode « conversation seulement » et surveillance activés par défaut (nouvelle clé `auto_return_v1` : activé même après une 0.x).
- Bouton « ↩ Back » / « ↩ Try again » gardé seulement comme secours (échec ou anti-boucle).

**Fiabilité (causes probables de l'arrêt intermittent)**
- Toutes les entrées du service (événements, minuteries, boutons) protégées contre les exceptions : Android coupe un service d'accessibilité qui plante.
- Entrée en conversation détectée aussi sur `TYPE_WINDOW_CONTENT_CHANGED` (limité à 1 vérification / 2 s hors conversation) : Snapchat n'annonce pas toujours l'ouverture d'une conversation comme une nouvelle fenêtre.
- Point de départ lu directement sur la liste (`collectionInfo` / `collectionItemInfo`) dès l'ouverture, sans attendre un défilement.
- Liste recréée par Snapchat retrouvée automatiquement (`findContainer`).
- Cycle de vie : `onUnbind` / `onDestroy` nettoient tout ; reconnexion propre ; compteur de déconnexions affiché.

**Détection**
- `JumpDetector` à confiance : message ajouté, appui dans la zone de saisie (envoi), rafale courte, saut instantané ; pénalité pour un geste long (doigt).
- Bord « bas » appris : arriver en haut n'est jamais pris pour un saut.
- Chargement d'historique et insertions avant la zone lue : repères décalés (`FocusTracker.shift`).

**Restauration**
- `RestorationEngine` : aller-à-la-position si possible, sinon pas à pas ; vérification que le repère est visible ; 2e passe si besoin ; 60 pas / passe, 2 passes, 8 s maximum.
- `RecoveryController` : 3 retours automatiques maximum par 30 s.
- Aucun clic dans Snapchat : seulement du défilement et `ACTION_SHOW_ON_SCREEN`.

**Conversation seulement**
- `ScreenDetector` multi-signaux : champ de saisie + grande liste (ou identifiants chat/message), refus en présence d'un aperçu caméra ou lecteur plein écran.
- Point vert masqué dès la première vérification hors conversation ; repères oubliés après 2 vérifications (changement de conversation) ; arrêt complet après 2 (hors Snapchat) ou 3.

**Interface**
- Nouveau tableau de bord : voyant vert / gris / jaune / rouge, état du service, de Snapchat, de la conversation, du retour automatique et de la protection vocale, statistiques persistantes.
- 9 réglages, procédure batterie Samsung, boutons de test A à J, export du journal.
- Nouveau logo (aussi icône de l'appli).

**Tests**
- 32 tests JVM / Robolectric (logique, simulation d'événements, service réel sans Snapchat). Tests sur Snapchat réel : en attente.

## 0.2.0
Actif seulement en conversation, point vert, repère vocal / message, clignotement, textes anglais.

## 0.1.0
Prototype : détection du saut, bouton de retour, journal.
