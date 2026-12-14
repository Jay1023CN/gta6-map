<div align="center">

<a href="https://gta6.jay23.cn/?lang=zh"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — 一张可以自己搭建的 GTA 6 非官方互动地图。收录 98 个社区点位、两条探索路线，支持平面地图、3D 地形和九种界面语言。"></a>

<p><a href="README.en.md">English</a> · <b>简体中文</b> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# GTA 6 互动地图

一张可以自己搭建的 GTA 6 非官方互动地图。收录 98 个社区点位、两条探索路线，支持平面地图、3D 地形和九种界面语言。

**[↗ 打开在线地图](https://gta6.jay23.cn/?lang=zh)** &nbsp; · &nbsp; [参与共建](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## 从海滩壁画走到北部山地

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="查找地点"></a><br><strong>01 &nbsp; 查找地点</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="随手记一站"></a><br><strong>03 &nbsp; 记一站</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="查看山势"></a><br><strong>02 &nbsp; 查看山势</strong></td>
</tr>
</table>

1. **查找地点** — 按 `/` 聚焦搜索框，输入「海螺餐厅」或 `Conch King`。点开结果就能查看附近地点，复制链接可以把同一个位置发给朋友。
2. **查看山势** — 切换到「看北部」，打开 **3D**，选择「卡拉加山到雷奥尼达湖」。从山顶、步桥一路看到湖边。路线提供建议停靠点，实际走法由你决定。
3. **随手记一站** — 手机长按地图，电脑点击鼠标右键，给私人标记起名、写备注。打卡和标记只保存在当前浏览器的当前站点中，清除站点数据会一并删除。

> 在线站另有扩展内容。开源版使用 Yanis V17 社区底图，不包含官方地图切片、第三方攻略与秘籍合集、访问统计或云同步。点位由社区整理，位置可能有偏差。

## 在自己的电脑上运行

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

打开终端中 Vite 显示的本地地址。运行 `npm run build` 生成 `dist/`，用 `npm run preview` 预览。将 `dist/` 里的内容放在 HTTPS 网站根目录即可部署。底图、地形和字体都在仓库里，无需账号、API 密钥或数据库。地址后加 `?lang=zh&view=3d&region=north` 可直接进入北部立体地图。

## 参与共建

发现位置偏了？[把点位链接和你观察到的情况发给我们](https://github.com/Jay1023CN/gta6-map/issues/new?template=place.md)，不需要写代码。也欢迎补充地名翻译、用自己的话描述路线，或改进手机操作体验。

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## 来源与许可

自研代码按 AGPL-3.0-only 开放，社区地图、地形和点位数据单独遵循 CC BY 4.0。修改说明、字体和依赖许可见 NOTICE。本项目由玩家独立维护，与 Rockstar Games、Take-Two Interactive 无隶属关系。

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
