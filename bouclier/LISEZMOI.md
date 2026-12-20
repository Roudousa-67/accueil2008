# درع (Bouclier) — حاجب المحتوى الإباحي

Appli Android (7.0 et plus) qui bloque les sites pornographiques dans toutes les applis et tous les navigateurs.

## Fonctionnement

- VPN **local** qui ne transporte que le DNS (adresse fictive 10.111.222.1). Le trafic web ne passe pas par l'appli.
- Chaque nom demandé passe par `Filtre` : liste perso, mots-clés (porn, xxx, xvideo, hentai, onlyfans…, avec exceptions comme essex/sussex), domaines DoH connus et domaine canari de Firefox.
- Ce qui n'est pas bloqué est résolu par un DNS familial : Cloudflare Family 1.1.1.3 / 1.0.0.3 ou CleanBrowsing Family 185.228.168.168 / 185.228.169.168. Pas de repli vers un DNS non filtré : en cas de panne, réponse SERVFAIL.
- SafeSearch forcé : Google → forcesafesearch.google.com, YouTube → restrict.youtube.com, Bing → strict.bing.com, DuckDuckGo → safe.duckduckgo.com.
- Les adresses des DNS publics connus (8.8.8.8, 1.1.1.1, 9.9.9.9…) sont aussi routées dans le tunnel : le DNS en clair vers eux est filtré, le DNS chiffré vers eux est coupé.
- PIN optionnel (haché + salé) pour arrêter la protection ou changer les réglages. Relance au démarrage du téléphone.

## Protection intelligente (2.0)

Service d'accessibilité `ServiceVision` : modèle d'images embarqué (GantMan/nsfw_model 1.2.0, MIT, téléchargé et vérifié par SHA-256 au moment du build), TensorFlow Lite 2.16.1 (Apache 2.0), blocage de Reels/Shorts par identifiants de vues, mots interdits, garde des réglages. Règles testables dans `Regles.java`.

## Limites connues

- Le modèle d'images se trompe parfois (précision de validation annoncée par son auteur : environ 92 %).
- Les identifiants de vues de YouTube, Instagram et Facebook peuvent changer à une mise à jour de ces applis.
- Le démarrage en mode sans échec désactive les services d'accessibilité tiers.

- Un autre VPN remplace celui-ci (Android n'en garde qu'un). Parade : réglages VPN → « VPN permanent » + « Bloquer les connexions sans VPN ».
- Sans compte « propriétaire de l'appareil », l'appli peut être désinstallée.
- Le DNS ne voit que le nom du site : les images adultes hébergées sur des réseaux sociaux (X, Reddit…) ne sont pas bloquées sans bloquer tout le réseau.
- Le mot « sex » peut bloquer des sites d'éducation sexuelle : à ajouter dans la liste autorisée.

## Construire

`outils/construire_bouclier.sh <sortie>` (tests Java purs, puis APK). La CI `.github/workflows/bouclier.yml` signe avec la même clé que les autres applis du dépôt.
