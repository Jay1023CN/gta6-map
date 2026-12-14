<div align="center">

<a href="https://gta6.jay23.cn/?lang=ru"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — Неофициальный атлас Леониды для собственного сервера. Исследуйте 98 мест в 2D и 3D, пройдите два маршрута и добавьте свои метки. Интерфейс доступен на девяти языках."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <b>Русский</b></p>

# Карта GTA 6

Неофициальный атлас Леониды для собственного сервера. Исследуйте 98 мест в 2D и 3D, пройдите два маршрута и добавьте свои метки. Интерфейс доступен на девяти языках.

**[↗ Открыть онлайн-карту](https://gta6.jay23.cn/?lang=ru)** &nbsp; · &nbsp; [Помочь проекту](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## От Вайс-Бич до горы Калага

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Найти место"></a><br><strong>01 &nbsp; Найти место</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Заметки"></a><br><strong>03 &nbsp; Заметки</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Изучить рельеф"></a><br><strong>02 &nbsp; Изучить рельеф</strong></td>
</tr>
</table>

1. **Найти место** — Нажмите `/` и введите `Conch King`. Выберите результат, чтобы увидеть соседние места или скопировать ссылку на точку.
2. **Изучить рельеф** — Откройте север в режиме **3D** и выберите маршрут по горе Калага. От вершины можно пройти через мостик к озеру Леонида. Карта показывает остановки, а путь между ними выбираете вы.
3. **Заметки** — Удерживайте палец на карте или нажмите правую кнопку мыши. Метки и прогресс сохраняются в этом браузере для текущего сайта. Очистка данных сайта удалит их.

> В онлайн-версии есть дополнительные материалы. Эта сборка использует карту сообщества Yanis V17 и не включает официальные карты, сторонние сборники руководств и кодов, аналитику и облачную синхронизацию. Координаты приблизительные.

## Локальный запуск

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Откройте адрес, который покажет Vite. Выполните `npm run build` и проверьте сборку командой `npm run preview`. Поместите содержимое `dist/` в корень HTTPS-сайта. Карта, рельеф и шрифты уже включены. Аккаунт, ключ API и база данных не требуются. Для севера добавьте `?lang=ru&view=3d&region=north`.

## Помочь проекту

Нашли неточность? Пришлите ссылку на место и опишите наблюдение. Также можно перевести название или написать описание своими словами.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Авторы и лицензии

Код распространяется по AGPL-3.0-only, адаптированные карты, рельеф и данные сообщества по CC BY 4.0. Изменения и права третьих лиц описаны в NOTICE. Независимый фанатский проект, не связанный с Rockstar Games или Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
