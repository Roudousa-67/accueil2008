# Intégration native 8.47 — autre solution barre (codée dans le paquet 8.47)

**Pas poussé.** Le pont natif est codé dans le paquet 8.47 complet
(`~/workspace/accueil2008-847-update`, sur base 8.46) :
`module_GPS_java/.../GpsDockInit.java` expose `barre847Etat/Overscan/
OverscanReset/SystemUiDesactiver/SystemUiReactiver` (voir ci-dessous),
appelés par `sources_assets/barre847.js`. Sans Shizuku démarré/autorisé
(ou en aperçu), la page copie les commandes ADB exactes, honnêtement.
Publication seulement quand Roudousa dira de pousser.

## Principe

Les boutons overscan et SystemUI ont besoin des droits shell ADB : ils
passent par **Shizuku autorisé** (plan C n°2, 8.46) — service privilégié
utilisateur `UserService` ou `rish` — jamais par root, jamais en douce.
Sans Shizuku démarré/autorisé, les boutons copient la commande ADB exacte
(comportement actuel de l'aperçu).

## Méthodes du pont `GpsDock` codées (8.47)

- `barre847Etat()` → JSON : `overscan` relu (`wm size` / insets),
  `systemUiPackage`, `systemUiActive` (enabled state user 0),
  `compagnonInstalle`, `compagnonServiceActif`, `shizukuPret`,
  `derniereErreur`.
- `barre847Overscan(px)` → exécute via Shizuku `wm overscan 0,-<px>,0,0`
  (px borné 0–120, défaut 72), relit l'état, lance le recadrage Waze dans
  le cadre, retourne `{ok, erreur}`.
- `barre847OverscanReset()` → `wm overscan 0,0,0,0` (repli `wm overscan
  reset`), relecture, recadrage.
- `barre847SystemUiDesactiver()` → **double confirmation dans l'UI avant
  l'appel**, puis via Shizuku
  `pm disable-user --user 0 com.android.systemui` ; journalise l'état
  avant/après ; si la barre est toujours visible (fenêtre StatusBar
  présente après 1,5 s), le diagnostic dit « barre probablement dessinée
  par une autre application fabricant » et propose la réactivation
  immédiate.
- `barre847SystemUiReactiver()` → `pm enable --user 0
  com.android.systemui`, relecture ; si SystemUI ne redémarre pas,
  proposer le redémarrage du poste (jamais automatique).
- Compagnon : le bouton d'installation passe par la page compagnon
  8.46 (`ForceBarre846.installer()`) ; avant publication il télécharge
  le paquet, après publication l'URL de l'APK de la release (copiée
  depuis GitHub, jamais devinée) remplacera la constante `PAQUET`.

## Garde-fous obligatoires

1. **Barre du haut seulement** : aucune commande `immersive.full`, aucune
   fenêtre Waze agrandie ; après overscan/SystemUI, recadrage Waze dans le
   cadre + surveillance continue des bounds (8.46) inchangée.
2. **Retour arrière toujours visible** : chaque bouton d'action est livré
   avec son bouton inverse sur la même page (overscan reset, SystemUI
   réactiver, désinstaller compagnon).
3. **SystemUI = dernier recours** : section rouge, double toucher pour
   armer, avertissement notifications/navigation/verrouillage, rappel
   « garde le PC branché, ne redémarre pas avant d'avoir vérifié le
   retour », vérification préalable du package qui dessine la barre.
4. **État relu, jamais supposé** : après chaque commande, relire
   (`wm size`, `dumpsys package`, fenêtre StatusBar) et écrire le résultat
   réel dans le diagnostic copiable.
5. **Tests** : interdire `immersive.full` dans les sources 8.47 ;
   vérifier la présence des commandes de retour ; vérifier que le choix
   recommandé affiché est le compagnon, puis overscan, puis SystemUI.
