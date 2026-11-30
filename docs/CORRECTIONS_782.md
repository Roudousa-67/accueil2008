# 7.82 — monuments et masque Waze

## Monuments

Le panneau ajouté par Village774 sous le repère touristique est supprimé. Le choix tournant du catalogue n’est plus utilisé pour imposer une grande image dans le paysage. Seuls les monuments disposant d’un dessin détouré intégré apparaissent, dans leur direction relative au cap GPS. Aucun cadre de photographie n’est ajouté à l’horizon.

La projection dépend de la distance (jusqu’à 30 km, taille minimale visible de 2,5 px) et l’opacité diminue avec l’éloignement. Les petites constructions lointaines ne sont pas artificiellement agrandies. Le pied de l’image reste au voisinage de l’horizon. Les fiches gardent leur rayon choisi de 1 ou 2 km et leur option de masquage. Aucun cap fiable ou GPS périmé : pas de monument supposé devant le véhicule.

## Waze

Le déclenchement précédent dépendait uniquement d’un changement d’onglet et du mode cadre déjà reconnu. Il manquait notamment les anciens panneaux Réglages et Applications ouverts par-dessus l’accueil, et les fenêtres gardées après redémarrage avec un mode non encore reconnu.

Le masque est maintenant synchronisé avec les pages, les menus et les préférences du cadre conservées. Les réponses JSON natives sont analysées au lieu d’être reconnues par une expression exigeant une mise en forme précise. Le retour du GPS attend que l’écran noir et son retour au premier plan soient terminés ; un retour devenu obsolète est annulé. L’option de désactivation reste respectée.

L’appel à l’application compagnon est explicite. Une recherche préalable de résolution ne bloque plus le lancement ; la réponse confirme l’acceptation réelle par Android au lieu de masquer une exception sur le fil principal. Aucune autorisation nouvelle ni changement des réglages système de l’autoradio n’est introduit. L’application compagnon déjà installée est réutilisée.

Les tests JavaScript simulent les changements de pages et menus, les réponses du pont, et les retours rapides. La compilation native est vérifiée dans GitHub Actions. La présence effective de la fenêtre Waze sur le système propriétaire de l’autoradio reste à valider sur cet appareil ; les tests simulés ne la prouvent pas.

## Proposition de mise à jour

Une vérification en roulant ne marque plus la proposition comme déjà affichée. Elle peut être présentée lorsque le véhicule s’arrête sur l’accueil ; le choix Plus tard et la vérification manuelle sont conservés.

Version Android 7.82 (code 152), même signature que la base vérifiée. Annonce uniquement après publication et contrôle du téléchargement.
