<div align="center">

<a href="https://gta6.jay23.cn/?lang=en"><img src="docs/assets/cover.png" width="100%" alt="GTA 6 Map · Leonida Atlas — An unofficial, self-hostable atlas of Leonida. Explore 98 community places in 2D or 3D, follow two itineraries and keep your own pins. Nine interface languages."></a>

<p><b>English</b> · <a href="README.zh.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# GTA 6 Map

An unofficial, self-hostable atlas of Leonida. Explore 98 community places in 2D or 3D, follow two itineraries and keep your own pins. Nine interface languages.

**[↗ Open the hosted map](https://gta6.jay23.cn/?lang=en)** &nbsp; · &nbsp; [Contribute](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## From Vice Beach to Mount Kalaga

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Find a place"></a><br><strong>01 &nbsp; Find a place</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Keep a field note"></a><br><strong>03 &nbsp; Keep a field note</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Read the terrain"></a><br><strong>02 &nbsp; Read the terrain</strong></td>
</tr>
</table>

1. **Find a place** — Press `/` and enter `Conch King`. Select the result to see nearby places. Copy its link to share the same view.
2. **Read the terrain** — Choose the northern region, switch to **3D** and pick the Mount Kalaga itinerary. Follow the footbridge down to Lake Leonida. The stops are suggestions, not turn-by-turn directions.
3. **Keep a field note** — Long-press the map on a phone or right-click on desktop. Name your pin and add a note. Pins and completion marks stay in this browser on this origin. Clearing site data removes them.

> The hosted site has additional content. This edition uses the Yanis V17 community map and excludes official tiles, third-party guide and cheat collections, analytics and cloud sync. Locations are community estimates.

## Run your own copy

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm run build` to create `dist/` and `npm run preview` to check it. Serve the contents of `dist/` at the root of an HTTPS site. Tiles, terrain and fonts are included. No account, API key or database is required. Use `?lang=en&view=3d&region=north` to start in the northern hills.

## Contribute

Spot a misplaced pin? [Send its map link and your observation](https://github.com/Jay1023CN/gta6-map/issues/new?template=place.md). For a first patch, translate a place name or improve a description in your own words.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Credits and licence

Code is licensed under AGPL-3.0-only. The adapted map, terrain and community data carry separate CC BY 4.0 attribution. See NOTICE for modifications, fonts and third-party rights. Independent fan project, unaffiliated with Rockstar Games or Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
