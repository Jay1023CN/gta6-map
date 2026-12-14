<div align="center">

<a href="https://gta6.jay23.cn/?lang=de"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — Ein inoffizieller Atlas von Leonida zum Selbsthosten. Erkunde 98 Orte in 2D oder 3D, folge zwei Touren und setze eigene Markierungen. Die Oberfläche bietet neun Sprachen."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# GTA 6 Karte

Ein inoffizieller Atlas von Leonida zum Selbsthosten. Erkunde 98 Orte in 2D oder 3D, folge zwei Touren und setze eigene Markierungen. Die Oberfläche bietet neun Sprachen.

**[↗ Onlinekarte öffnen](https://gta6.jay23.cn/?lang=de)** &nbsp; · &nbsp; [Mitmachen](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## Von Vice Beach zum Mount Kalaga

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Orte suchen"></a><br><strong>01 &nbsp; Orte suchen</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Notizen"></a><br><strong>03 &nbsp; Notizen</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Gelände erkunden"></a><br><strong>02 &nbsp; Gelände erkunden</strong></td>
</tr>
</table>

1. **Orte suchen** — Drücke `/` und suche nach `Conch King`. Wähle den Treffer aus, um die Umgebung zu erkunden oder einen Link zum Ort zu kopieren.
2. **Gelände erkunden** — Öffne den Norden in **3D** und wähle die Tour am Mount Kalaga. Sie führt über den Steg zum Lake Leonida. Die Stationen dienen als Orientierung, der Weg wird nicht berechnet.
3. **Notizen** — Halte die Karte auf dem Handy gedrückt oder klicke am Computer mit der rechten Maustaste. Notizen und Fortschritt bleiben in diesem Browser für diese Website gespeichert. Beim Löschen der Websitedaten gehen sie verloren.

> Die Onlinekarte bietet zusätzliche Inhalte. Diese Ausgabe verwendet die Community-Karte Yanis V17. Offizielle Karten, fremde Guide- und Cheat-Sammlungen, Besuchsstatistiken und Cloud-Synchronisierung sind nicht enthalten. Die Positionen sind Schätzungen der Community.

## Lokal starten

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Öffne die von Vite angezeigte Adresse. Erstelle die Website mit `npm run build` und prüfe sie mit `npm run preview`. Lade den Inhalt von `dist/` ins Stammverzeichnis einer HTTPS-Website. Karten, Gelände und Schriften sind enthalten. Du brauchst weder Konto noch API-Schlüssel oder Datenbank. Probiere `?lang=de&view=3d&region=north`.

## Mitmachen

Ein Punkt liegt falsch? Schick uns den Link und deine Beobachtung. Auch Übersetzungen von Ortsnamen und eigene Beschreibungen helfen.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Quellen und Lizenzen

Code unter AGPL-3.0-only. Bearbeitete Karte, Gelände und Community-Daten unter CC BY 4.0. Änderungen und Rechte Dritter stehen in NOTICE. Unabhängiges Fanprojekt ohne Verbindung zu Rockstar Games oder Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
