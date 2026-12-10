# Mise à jour 8.27

Demande : « filtrer les restaurants : halal ou pas, fast-food, pizzeria, etc., et en fonction du budget ».

## Filtres des restos (`sources_assets/activites826.js`)

- Dans Applis › Activités sur la carte, dès que la recherche donne des restos, deux rangées de filtres apparaissent au-dessus de la carte.
- **Type** (seulement ceux présents autour de toi, avec leur nombre) : fast-food, restaurant assis, pizzeria, burger, kebab, tacos, poulet, asiatique / sushi, oriental / libanais, indien, italien, français / alsacien, sandwich / snack, végétarien.
- **☪️ Halal** : restos marqués halal sur OpenStreetMap (`diet:halal=yes/only`) ou avec « halal » dans le nom. Beaucoup de restos halal ne l’indiquent pas sur OpenStreetMap : le filtre en rate forcément.
- **Budget** : « € petit » ou « jusqu’à €€ ». Le prix réel est pris s’il est renseigné (`price_range`), sinon il est **estimé** d’après le type (fast-food, kebab, pizza, tacos… = €, restaurant = €€, gastronomique = €€€) et affiché « estimé ».
- Dans la liste : « halal » en vert et le budget à côté de chaque resto. La carte n’affiche que les restos filtrés.
- Taper « kebab halal pas cher », « pizzeria », « sushi »… règle les filtres tout seul. Les filtres sont gardés pour la prochaine fois ; « Enlever les filtres » si rien ne correspond.

## Tests

`tests/v827.cjs` : mots → filtres, types avec leur nombre, halal (tag et nom), pizzeria, fast-food, petit budget, €€€ exclu, prix réel vs estimé, liste filtrée, Waze sur la liste filtrée, « Enlever les filtres ».
