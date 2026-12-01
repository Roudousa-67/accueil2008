# Prototype de plan géométrique du widget

Réponse à la demande du 1 décembre 2026 : voir de vrais rendus du code, et non des images générées. Le plan dessine les géométries de Road723.cache, avec les branches d’intersection et les ruelles de service. Il ne prédit pas la branche à prendre : la position et le cap GPS déplacent/orientent la voiture. Le nord reste en haut.

Sélection : Widgets → Vue voiture et route → Dessin des vraies rues → Plan. Le mode Décor reste celui par défaut. Les vues de revue sont exécutées avec des géométries et positions de test, explicitement légendées. Elles ne constituent pas une capture de l’autoradio ou une preuve de réception en direct de données cartographiques.

Statut : prototype exécutable, pas publié dans l’APK 7.88. Le moteur dessine le plan et masque le sprite de voiture du décor. Le raccord de tous les éléments HTML du widget, la fluidité du cap et le comportement complet sur autoradio restent à valider avant publication. Aucune modification du module Android, de la signature, de version.json, des jeux ou de la clé TomTom.

Contrôle ciblé : node tests/plan789.cjs. Les images du widget actuel utilisent le moteur du décor de l’application et le vrai sprite de voiture, composés comme dans le contrôle visuel du dépôt ; les couches HTML de vitesse/météo ne font pas partie de cette capture du composant.
