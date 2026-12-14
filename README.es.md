<div align="center">

<a href="https://gta6.jay23.cn/?lang=es"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — Atlas no oficial de Leonida para alojar en tu propio servidor. Explora 98 lugares en 2D o 3D, sigue dos itinerarios y guarda tus marcadores. Interfaz en nueve idiomas."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <b>Español</b> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# Mapa de GTA 6

Atlas no oficial de Leonida para alojar en tu propio servidor. Explora 98 lugares en 2D o 3D, sigue dos itinerarios y guarda tus marcadores. Interfaz en nueve idiomas.

**[↗ Abrir el mapa en línea](https://gta6.jay23.cn/?lang=es)** &nbsp; · &nbsp; [Colaborar](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## De Vice Beach al monte Kalaga

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Buscar lugares"></a><br><strong>01 &nbsp; Buscar lugares</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Mis notas"></a><br><strong>03 &nbsp; Mis notas</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Ver el relieve"></a><br><strong>02 &nbsp; Ver el relieve</strong></td>
</tr>
</table>

1. **Buscar lugares** — Pulsa `/`, escribe `Conch King` y elige el resultado. Consulta los lugares cercanos o copia el enlace para compartir la ubicación.
2. **Ver el relieve** — Abre el norte en **3D** y elige el recorrido del monte Kalaga. Sigue la pasarela hasta el lago Leonida. Los puntos sugieren paradas sin calcular el camino.
3. **Mis notas** — Mantén pulsado el mapa en el móvil o haz clic derecho en el ordenador. Tus notas y el progreso se guardan en este navegador para este sitio. Al borrar sus datos se perderán.

> La web tiene contenido adicional. Esta edición usa el mapa comunitario Yanis V17 y deja fuera los mapas oficiales, las colecciones de guías y trucos de terceros, las estadísticas y la sincronización en la nube. Las posiciones son aproximadas.

## Ejecutar en local

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Abre la URL que muestra Vite. Ejecuta `npm run build` y revisa el resultado con `npm run preview`. Publica el contenido de `dist/` en la raíz de un sitio HTTPS. Incluye mapas, relieve y fuentes. No necesitas cuenta, clave de API ni base de datos. Prueba `?lang=es&view=3d&region=north`.

## Colaborar

Si ves un error, comparte el enlace del lugar y explica qué observaste. También puedes traducir un nombre o redactar una descripción original.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Créditos y licencias

Código bajo AGPL-3.0-only. Mapa, relieve y datos comunitarios adaptados bajo CC BY 4.0. Consulta NOTICE para ver los cambios y los derechos de terceros. Proyecto independiente sin afiliación con Rockstar Games ni Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
