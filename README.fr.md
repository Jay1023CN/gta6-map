<div align="center">

<a href="https://gta6.jay23.cn/?lang=fr"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — Un atlas non officiel de Leonida à héberger vous-même. Explorez 98 lieux en 2D ou en 3D, suivez deux itinéraires et posez vos repères. Interface en neuf langues."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# Carte GTA 6

Un atlas non officiel de Leonida à héberger vous-même. Explorez 98 lieux en 2D ou en 3D, suivez deux itinéraires et posez vos repères. Interface en neuf langues.

**[↗ Ouvrir la carte en ligne](https://gta6.jay23.cn/?lang=fr)** &nbsp; · &nbsp; [Contribuer](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## De Vice Beach au mont Kalaga

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Trouver un lieu"></a><br><strong>01 &nbsp; Trouver un lieu</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Mes notes"></a><br><strong>03 &nbsp; Mes notes</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Lire le relief"></a><br><strong>02 &nbsp; Lire le relief</strong></td>
</tr>
</table>

1. **Trouver un lieu** — Appuyez sur `/` et saisissez `Conch King`. Sélectionnez le résultat pour découvrir les alentours ou copiez le lien pour partager le lieu.
2. **Lire le relief** — Affichez le nord en **3D** et choisissez le parcours du mont Kalaga. Suivez la passerelle vers le lac Leonida. Le parcours propose des étapes sans calculer le chemin.
3. **Mes notes** — Sur mobile, appuyez longuement sur la carte. Sur ordinateur, faites un clic droit. Vos notes et votre progression restent dans ce navigateur pour ce site. Effacer les données du site les supprime.

> Le site hébergé propose des contenus supplémentaires. Cette édition utilise la carte communautaire Yanis V17. Elle exclut les fonds officiels, les guides et codes de tiers, les statistiques de visite et la synchronisation en ligne. Les positions sont approximatives.

## Exécution locale

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Ouvrez l’adresse affichée par Vite. Lancez `npm run build`, puis `npm run preview` pour vérifier le résultat. Publiez le contenu de `dist/` à la racine d’un site HTTPS. Cartes, relief et polices sont inclus. Aucun compte, aucune clé API ni base de données nécessaires. Essayez `?lang=fr&view=3d&region=north`.

## Contribuer

Un repère mal placé ? Envoyez le lien du lieu avec vos observations. Vous pouvez aussi traduire un nom ou rédiger votre propre description.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Crédits et licences

Code sous AGPL-3.0-only. Carte, relief et données communautaires adaptés sous CC BY 4.0. Voir NOTICE pour les modifications et droits de tiers. Projet indépendant sans lien avec Rockstar Games ou Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
