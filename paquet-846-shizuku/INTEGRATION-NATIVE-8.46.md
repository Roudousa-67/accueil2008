# Intégration native 8.46 — Shizuku, barre du haut seulement

**Pas poussé.** Ce document décrit le code natif à ajouter dans le pont
(GpsDockInit / module natif) quand Roudousa dira de publier la 8.46.
L'aperçu web contient déjà la page complète
(Réglages › GPS et Waze › ⚡ Plan C n°2 — Shizuku) et appelle les
méthodes ci-dessous si elles existent ; sinon il copie les commandes.

## Règle produit (correction Roudousa, non négociable)

- Shizuku cache **uniquement la barre de tâche du haut**.
- **Waze reste dans son cadre**, même taille. Jamais de plein écran
  grand, jamais `immersive.full`, jamais de resize vers l'écran entier.
- Après écriture du réglage : relire les bounds réels de Waze,
  comparer au cadre ; écart > 16 px → recadrage 8.44 immédiat
  (mode libre + resizeTask sur le cadre), relances 0/400/1 200 ms,
  écart avant/après journalisé dans le diagnostic.
- Si le firmware ignore `policy_control` (valeur relue correcte mais
  barre toujours visible), le diagnostic le dit tel quel et la bande
  d'accessibilité 8.45 / le compagnon Force Barre restent actifs.

## Dépendances (API officielle RikkaApps)

```gradle
implementation 'dev.rikka.shizuku:api:13.1.5'
implementation 'dev.rikka.shizuku:provider:13.1.5'
```

(Vérifier la dernière version stable de l'API au moment de publier ;
le serveur Shizuku officiel est en 13.6.0.)

## Manifeste

```xml
<uses-permission android:name="moe.shizuku.manager.permission.API_V23" />

<provider
    android:name="rikka.shizuku.ShizukuProvider"
    android:authorities="${applicationId}.shizuku"
    android:enabled="true"
    android:exported="true"
    android:multiprocess="false"
    android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />
```

Attention au patch de manifeste existant (outils/axml.py) : le
provider doit être inséré **dans `<application>`**, comme le clone du
service d'accessibilité corrigé en 8.41 — rien après `</application>`.
Test de structure du manifeste à étendre (provider présent, dans
l'application, permission API_V23 avant `<application>`).

## Pont JS exposé (noms déjà appelés par l'aperçu)

- `GpsDock.shizuku846Etat()` → JSON :
  `{ installe, serviceDemarre, uid, version, autorise, policy,
     barreVisible, boundsWaze, cadre, ecart, derniereErreur }`
  - `installe` : package `moe.shizuku.privileged.api` présent.
  - `serviceDemarre` : `Shizuku.pingBinder()`.
  - `uid` : `Shizuku.getUid()` (2000 = shell ADB, 0 = root).
  - `autorise` : `Shizuku.checkSelfPermission() == PERMISSION_GRANTED`.
  - `policy` : relecture `Settings.Global.getString(policy_control)`.
- `GpsDock.shizuku846Demander()` → bool :
  si binder présent et pas autorisé, `Shizuku.requestPermission(846)` ;
  résultat via `Shizuku.addRequestPermissionResultListener`.
  Si Shizuku absent/non démarré, ouvrir l'application Shizuku
  (ou la page d'installation officielle) et le dire à l'écran.
- `GpsDock.shizuku846ForcerBarre()` → JSON `{ ok, avant, apres,
  boundsAvant, boundsApres, ecart, erreur }` :
  1. vérifier binder + autorisation (sinon demander, ne rien écrire) ;
  2. écrire via le binder Shizuku (UserService ou
     `ShizukuBinderWrapper` sur `ISettings`/`Settings.Global` avec
     identité shell) :
     `policy_control = immersive.status=com.waze,fr.gtline.accueil2008`
     — **status seulement, jamais full** ;
  3. relire la valeur, relire les bounds Waze, recadrer si écart
     > 16 px, journaliser ;
  4. ne jamais toucher à la taille du cadre ni passer Waze en
     plein écran.
- `GpsDock.shizuku846Retirer()` → écrit `policy_control = null`,
  relit, journalise. La barre revient, rien d'autre ne change.

## Cycle de vie

- `Shizuku.addBinderReceivedListener` / `addBinderDeadListener` :
  mettre à jour l'état affiché dans la page Plan C n°2, sans
  réécrire le réglage tout seul sans autorisation.
- Après redémarrage du poste, Shizuku peut être arrêté : la page
  affiche « Shizuku pas démarré » + le parcours de démarrage
  (débogage sans fil / PC), elle ne promet pas un redémarrage auto
  que le poste ne permet peut-être pas (auto-start Wi-Fi de
  confiance Android 13+ / Shizuku 13.6 seulement si disponible).
- La bande d'accessibilité 8.45 reste posée en parallèle : Shizuku
  est un renfort pour faire disparaître la vraie barre, pas un
  remplacement qui laisserait un trou si le firmware l'ignore.

## Tests à ajouter avant publication

1. Manifeste : provider Shizuku dans `<application>`, permission
   API_V23 présente, rien après la racine (même garde que v841).
2. Sources : `immersive.status` présent, **`immersive.full` absent**
   du chemin Shizuku 8.46 (garde explicite anti-plein-écran).
3. Page Plan C n°2 présente dans GPS et Waze, boutons installation
   officielle / démarrage / autorisation / forcer / diagnostic /
   retour arrière, recherche « Shizuku » et « barre » la retrouve.
4. Diagnostic copiable : installé, démarré, uid, autorisé, policy
   relue, bounds Waze vs cadre, écart, dernière erreur.
5. Aucune régression : recadrage 8.44, bande 72 px, compagnon
   Force Barre, thème d'avant (8.45), les 100 toujours absents.

## Publication

Seulement sur ordre de Roudousa : pousser, laisser le workflow
construire/publier, vérifier `version.json` annonce 8.46 avant de
dire « en ligne ». Tant que ce n'est pas fait : paquet prêt, pas
poussé, et la page de l'aperçu le dit honnêtement.

## Surveillance continue des bounds (adaptation écran/cadre)

- Surveillance continue, pas seulement à l'ouverture : toutes les
  500 ms côté page, et en natif sur chaque changement de fenêtre,
  Waze est comparé au cadre cible.
- À chaque mouvement ou redimensionnement de l'écran/du cadre
  (rotation, plein écran, barre cachée/réaffichée, cadre déplacé ou
  retaillé) : nouvelle cible relue, Waze recadré dedans
  immédiatement, relances 0/400/1 200 ms, bounds relus après.
- Si les bounds réels de Waze dépassent le cadre de plus de 8 px
  (il a grandi, bougé, ou le poste l'a restauré en grand) :
  recadrage immédiat dans le cadre, jamais vers l'écran entier.
- Anti-boucle : tentatives espacées d'au moins 1 200 ms, cache
  `gbLastRect` périmé effacé avant chaque recadrage forcé.
- Diagnostic : surveillance active/coupée, nombre d'adaptations,
  dernière adaptation (raison, cible, bounds avant), écart actuel.
- Coupable par l'utilisateur dans la page Plan C n°2
  (« Surveillance continue du cadre »), bouton manuel toujours là.
