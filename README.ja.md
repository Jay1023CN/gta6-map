<div align="center">

<a href="https://gta6.jay23.cn/?lang=ja"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — 自分のサーバーで公開できる、レオニダの非公式マップです。98 か所のスポットと 2 つのコースを 2D・3D で巡り、自分だけのピンを残せます。画面は 9 言語に対応しています。"></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# GTA 6 マップ

自分のサーバーで公開できる、レオニダの非公式マップです。98 か所のスポットと 2 つのコースを 2D・3D で巡り、自分だけのピンを残せます。画面は 9 言語に対応しています。

**[↗ オンライン版を開く](https://gta6.jay23.cn/?lang=ja)** &nbsp; · &nbsp; [地図づくりに参加](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## バイスビーチからカラガ山へ

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="場所を探す"></a><br><strong>01 &nbsp; 場所を探す</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="メモを残す"></a><br><strong>03 &nbsp; メモを残す</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="地形を見る"></a><br><strong>02 &nbsp; 地形を見る</strong></td>
</tr>
</table>

1. **場所を探す** — `/` キーを押して `Conch King` を検索します。検索結果を選ぶと周辺のスポットを確認でき、リンクをコピーして場所を共有できます。
2. **地形を見る** — 北部を **3D** で開き、カラガ山のコースを選択します。山頂から歩道橋を経てレオニダ湖へ。立ち寄り先だけが表示されるので、道順は自由に決められます。
3. **メモを残す** — スマホでは地図を長押し、パソコンでは右クリックしてピンに名前やメモを付けます。記録はこのブラウザー内でサイトごとに保存され、サイトデータの消去とともに失われます。

> オンライン版には追加コンテンツがあります。この版はコミュニティ地図 Yanis V17 を使用し、公式地図、第三者の攻略記事やチート集、アクセス解析、クラウド同期を含みません。地点はコミュニティによる推定です。

## ローカルで起動する

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Vite が表示するアドレスを開きます。`npm run build` でビルドし、`npm run preview` で確認します。`dist/` の中身を HTTPS サイトのルートに配置してください。地図、地形、フォントを同梱しており、アカウント、API キー、データベースは不要です。北部の表示例は `?lang=ja&view=3d&region=north` です。

## 地図づくりに参加

位置のずれを見つけたら、地点のリンクと確認した内容をお知らせください。地名の翻訳や、ご自身の言葉で書いた説明も歓迎します。

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## クレジットとライセンス

コードは AGPL-3.0-only、加工した地図、地形、コミュニティデータは CC BY 4.0 です。変更点と第三者の権利については NOTICE をご覧ください。Rockstar Games および Take-Two Interactive とは無関係のファンプロジェクトです。

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
