# Contributing · 参与地图维护

[Report a place · 提交点位](https://github.com/Jay1023CN/gta6-map/issues/new?template=place.md) · [Other feedback · 其他反馈](https://github.com/Jay1023CN/gta6-map/issues/new)

## English

**A correction needs no code.** Open a place, copy its link and tell us what you observed. A nearby landmark, an original observation or a source URL makes a correction easier to reproduce. Remove private notes and account details.

- **Places** belong in [markers.json](src/data/markers.json). Preserve IDs when moving a pin so saved progress and links survive. Coordinates are pixels on the 6,656 × 9,216 V17 grid, measured from the top left, with x increasing east and y south. Use the crosshair tool to read a point.
- **Itineraries** in [routes.json](src/data/routes.json) are ordered lists of existing IDs. Check that every stop appears in both views.
- **Languages** live in [src/locales](src/locales). Use the English strings for the shape of the UI. Supply both English and Chinese place names in the marker record. The other seven dictionaries can add a local name and description keyed by ID.
- **Code** needs Node.js 22. Run `npm ci`, then `npm run dev`. Before a pull request, run `npm run build` and test the interaction you changed. Include the language, viewport and steps to reproduce a UI change.

Use your own words and submit only material you can license under the terms in [NOTICE](NOTICE.md). Do not copy guide text, proprietary tiles, game files or third-party screenshots. Mark community estimates as such. A link tells us where to look, but does not grant redistribution rights.

## 简体中文

**纠错不需要写代码。** 点开位置，复制链接，说明你观察到的情况。附近地标、亲自核实的过程或资料链接都很有帮助。提交前请去掉私人笔记和账号信息。

- **点位**在 [markers.json](src/data/markers.json)。移动点位时保留原 ID，已有进度和分享链接才能继续使用。V17 坐标系为 6,656 × 9,216 像素，从左上角起算，向右、向下分别为 x、y 的正方向。用地图的十字准星读取坐标。
- **路线**在 [routes.json](src/data/routes.json)。按顺序填写已有点位 ID，在平面和立体视图中分别检查各站。
- **翻译**在 [src/locales](src/locales)。界面字段以英文版为准。中英文地名写入点位记录，其他七种语言按 ID 补充名称和描述。
- **代码**使用 Node.js 22。先运行 `npm ci`，再用 `npm run dev` 本地预览。提交前运行 `npm run build` 并检查改动涉及的交互。界面改动请说明语言、窗口尺寸和复现步骤。

请用自己的话描述，仅提交你有权按 [NOTICE](NOTICE.md) 所列协议分享的材料。保留社区估算标记，避免搬运攻略原文、未授权底图、游戏文件和第三方截图。引用链接只能说明出处。
