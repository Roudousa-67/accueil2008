# Mise à jour 8.03

Sur la 8.02, Waze restait visible par-dessus Réglages › Système (photo de l'autoradio).
- `v740.js` `doHide783` : en plus de l'écran noir de l'appli compagnon, la fenêtre de Waze est rangée directement (`GpsDock.gpsWindowVisible(gbPk(), false)`), puis remise dans son cadre au retour sur l'accueil.
- `framed783` : le masque se déclenche aussi quand Waze a été ouvert par l'autoradio (appli GPS mémorisée), plus seulement quand l'appli l'avait placé elle-même pendant la session.
- `settings796.js` : la ligne « ‹ Retour · Accueil · heure » et le titre « Réglages » ne sont plus écrasés par l'ancienne WebView.

Vérifié : `npm test --prefix tests` (dont `tests/v803.cjs`) et simulation dans le navigateur (page Réglages : écran noir puis fenêtre com.waze rangée).
Non vérifié sur l'autoradio : le rangement réel de la fenêtre Waze par le pont natif.
