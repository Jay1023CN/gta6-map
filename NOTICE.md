# Leonida Atlas · Credits and licensing

Copyright © 2026 Jay1023CN and contributors. This independent fan project is unaffiliated with Rockstar Games and Take-Two Interactive. All game names and marks belong to their respective owners. No trademark rights or endorsement are granted.

## Code

Original application and tooling code is distributed under [GNU AGPL version 3 only](LICENSE) (SPDX `AGPL-3.0-only`). Keep the notices with your copy. If you modify this program and make it available for remote interaction, prominently offer those users the corresponding source for your version under section 13. Change the GitHub link in [src/main.tsx](src/main.tsx) to the repository containing the version you serve.

## Map, terrain and places

**© 2025–2026 GTADB.ORG and contributors** · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Upstream notice](public/map/LICENSE-DATA.txt)

- [GTA VI Landmarks Data (CC BY 4.0)](https://map.gtadb.org) and [GTA VI Map Tiles (CC BY 4.0)](https://map.gtadb.org). See the [Yanis V17 credits](https://gta6-map.com/map-credits.html) and [pinned data licence](https://github.com/rolux/gtadb.org/blob/6acc1b555ed68255078b850f5d4a984610fa1910/LICENSE-DATA).
- The community raster was cropped, tiled, colour-adjusted and compressed for the web. Locations were selected, mapped to local pixel coordinates, translated and annotated. Per-place sources are recorded in [markers.json](src/data/markers.json).
- The [elevation grid](https://github.com/rolux/gtadb.org/blob/b79b580b0c0ed5b9edb5e09bc9589e1ed6ac9a71/maps/data/6/elevation.bin) was aligned, cropped and resampled. Elevations below sea level were clamped and relief exaggerated 1.65×. See [terrain credits](public/terrain/credits.html) and the [data licence](https://github.com/rolux/gtadb.org/blob/b79b580b0c0ed5b9edb5e09bc9589e1ed6ac9a71/LICENSE-DATA).
- To the extent we hold rights, our contributions to the map data, route lists, terrain, documentation, cover and screenshots are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Retain attribution, link the licence and identify changes. The cover uses a cropped, rotated V17 map with original typography and a marker overlay. Screenshots show this community build. Separate third-party rights remain with their holders.

## Fonts and libraries

[Google Sans](public/fonts/OFL-google-sans.txt), [Noto Sans SC](public/fonts/OFL-noto-sans-sc.txt) and [Overpass](public/fonts/OFL-overpass.txt) are distributed under the SIL Open Font License. Retain their licence files. [Third-party notices](public/THIRD-PARTY.txt) accompany the browser bundle.

## 简体中文

本项目由玩家独立维护，与 Rockstar Games、Take-Two Interactive 无隶属关系。自研代码采用 AGPL-3.0-only。修改后提供网络服务时，请按第 13 条向使用者显著提供相应版本的源码。发布自己的版本时，请同步更新地图页脚的源码链接。

社区底图、地标和地形保留 GTADB.ORG 及贡献者署名。我们对地图进行了裁切、调色、切片、坐标换算及翻译，并重采样高程、放大地形起伏。我们有权授权的数据、路线与文档按 CC BY 4.0 共享。再分发时请保留来源、协议链接和修改说明。字体、依赖和第三方商标分别遵循各自条款。
