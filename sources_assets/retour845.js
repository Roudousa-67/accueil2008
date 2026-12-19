/* 8.45 : retour au thème d'avant, les 100 visuels sont enlevés.
   Demande Roudousa : « remets juste mon thème comme avant et enlève
   les 100 ». Donc :
   - visuels843.js (100 visuels dans Réglages › Apparence, bleu n°12
     par défaut) et onglets100.js (comparateur des 100) ne sont plus
     chargés du tout : plus de page « 100 visuels », plus de bandeau
     dans Thèmes et couleurs, plus de palette forcée par-dessus le
     thème du profil.
   - Les choix 8.43 déjà enregistrés (visuel843_0/1/2) sont effacés
     une fois, pour qu'aucun ancien visuel ne revienne.
   - Chaque profil retrouve son thème d'avant, ses couleurs perso et
     son fond, exactement comme avant la 8.43 (palette() d'origine,
     sans surcouche).
   - La solution barre du haut / recadrage Waze 8.44 (waze844.js) est
     gardée telle quelle, inchangée.
   Paquet 8.45 préparé ici, pas poussé dans l'APK. */
(function () {
  'use strict';
  var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };

  /* ---------- effacer les anciens choix des 100 visuels ---------- */
  var effaces = 0;
  for (var i = 0; i < 3; i++) {
    var k = 'a08_visuel843_' + i;
    if (safe(function () { return localStorage.getItem(k); }, null) !== null) effaces++;
    safe(function () { localStorage.removeItem(k); });
  }
  /* le cache du store doit relire le stockage, sans les clés effacées */
  safe(function () { if (typeof store !== 'undefined' && store.invalidate) store.invalidate(); });

  /* ---------- aucune trace visuelle de la 8.43 ---------- */
  safe(function () {
    document.body.classList.remove('vis843-on');
    for (var j = 0; j < 10; j++) document.body.classList.remove('vis843-f' + j);
    var r = document.documentElement.style;
    ['--v843-acc', '--v843-wacc', '--v843-card', '--v843-mut', '--v843-border']
      .forEach(function (v) { r.removeProperty(v); });
  });

  /* ---------- thème d'avant réappliqué ---------- */
  function themeActuel() {
    var p = safe(function () { return palette(); }, null);
    if (!p) return null;
    return { id: p.tid || p.id || '', nom: p.name || '', accent: p.acc || '',
             visuel843: p.visuel843 || null };
  }
  function reappliquer() { safe(function () { render(); }); }
  reappliquer();
  setTimeout(reappliquer, 700);
  setTimeout(reappliquer, 1800);

  /* ---------- bouton ℹ️ : ouvrir Thèmes et couleurs ---------- */
  var b = document.getElementById('infoTheme845Open');
  if (b) b.addEventListener('click', function () {
    var info = document.getElementById('info830');
    if (info) info.classList.remove('on');
    safe(function () {
      tab = 'settings';
      var cat = null;
      if (typeof SETCATS !== 'undefined') {
        var c = SETCATS.find(function (x) {
          return x[1].some(function (su) { return su[0] === 'Apparence'; });
        });
        if (c) cat = c[0];
      }
      if (cat) openSet(cat, 'Apparence');
    });
    reappliquer();
  });

  window.Retour845 = {
    effaces: effaces,
    themeActuel: themeActuel,
    /* vrai si plus rien des 100 visuels n'est actif ni enregistré */
    propre: function () {
      var t = themeActuel();
      var restes = 0;
      for (var n = 0; n < 3; n++) {
        if (safe(function () { return localStorage.getItem('a08_visuel843_' + n); }, null) !== null) restes++;
      }
      return {
        visuels843Charge: typeof window.Visuels843 !== 'undefined',
        onglets100Charge: typeof window.Onglets100 !== 'undefined',
        choixRestants: restes,
        classe843: document.body.classList.contains('vis843-on'),
        theme: t
      };
    }
  };
})();
