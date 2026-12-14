<div align="center">

<a href="https://gta6.jay23.cn/?lang=pt"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — Atlas não oficial de Leonida para hospedar por conta própria. Explore 98 locais em 2D ou 3D, percorra dois roteiros e salve seus marcadores. Interface em nove idiomas."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ru.md">Русский</a></p>

# Mapa de GTA 6

Atlas não oficial de Leonida para hospedar por conta própria. Explore 98 locais em 2D ou 3D, percorra dois roteiros e salve seus marcadores. Interface em nove idiomas.

**[↗ Abrir o mapa online](https://gta6.jay23.cn/?lang=pt)** &nbsp; · &nbsp; [Como contribuir](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## De Vice Beach ao Monte Kalaga

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="Buscar locais"></a><br><strong>01 &nbsp; Buscar locais</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="Anotações"></a><br><strong>03 &nbsp; Anotações</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="Ver o relevo"></a><br><strong>02 &nbsp; Ver o relevo</strong></td>
</tr>
</table>

1. **Buscar locais** — Pressione `/` e procure `Conch King`. Selecione o resultado para ver locais próximos ou copie o link para compartilhar o ponto.
2. **Ver o relevo** — Abra a região norte em **3D** e escolha o roteiro do Monte Kalaga. Passe pela passarela até o Lago Leonida. O roteiro sugere paradas e não calcula trajetos.
3. **Anotações** — Toque e segure no celular ou clique com o botão direito no computador. As notas e o progresso ficam neste navegador para este site. Limpar os dados do site apaga os registros.

> O site tem conteúdo extra. Esta edição usa o mapa comunitário Yanis V17 e exclui mapas oficiais, coletâneas de guias e códigos de terceiros, análise de visitas e sincronização na nuvem. As posições são estimativas da comunidade.

## Executar localmente

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Use `npm run build` e confira com `npm run preview`. Publique o conteúdo de `dist/` na raiz de um site HTTPS. Mapas, relevo e fontes estão incluídos. Dispensa conta, chave de API e banco de dados. Experimente `?lang=pt&view=3d&region=north`.

## Como contribuir

Para corrigir um ponto, envie o link e descreva o que observou. Você também pode traduzir um nome ou escrever uma descrição com suas palavras.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## Créditos e licenças

Código sob AGPL-3.0-only. Mapa, relevo e dados comunitários adaptados sob CC BY 4.0. Consulte NOTICE para ver alterações e direitos de terceiros. Projeto independente sem vínculo com a Rockstar Games ou a Take-Two Interactive.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
