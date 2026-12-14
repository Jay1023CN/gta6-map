<div align="center">

<a href="https://gta6.jay23.cn/?lang=ko"><img src="docs/assets/banner.svg" width="100%" alt="GTA 6 Map · Leonida Atlas — 직접 호스팅할 수 있는 비공식 레오니다 지도입니다. 98개 장소와 두 가지 코스를 2D와 3D로 둘러보고 나만의 핀을 남겨 보세요. 화면 언어는 9가지를 지원합니다."></a>

<p><a href="README.en.md">English</a> · <a href="README.md">简体中文</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.ru.md">Русский</a></p>

# GTA 6 지도

직접 호스팅할 수 있는 비공식 레오니다 지도입니다. 98개 장소와 두 가지 코스를 2D와 3D로 둘러보고 나만의 핀을 남겨 보세요. 화면 언어는 9가지를 지원합니다.

**[↗ 온라인 지도 열기](https://gta6.jay23.cn/?lang=ko)** &nbsp; · &nbsp; [참여하기](CONTRIBUTING.md) &nbsp; · &nbsp; [GitHub Issues](https://github.com/Jay1023CN/gta6-map/issues)

</div>

## 바이스 비치에서 칼라가 산까지

<table>
<tr>
<td width="68%" valign="top"><a href="docs/assets/places.png"><img src="docs/assets/places.png" width="100%" alt="장소 검색"></a><br><strong>01 &nbsp; 장소 검색</strong></td>
<td rowspan="2" width="32%" valign="top"><a href="docs/assets/phone.png"><img src="docs/assets/phone.png" width="100%" alt="메모 남기기"></a><br><strong>03 &nbsp; 메모 남기기</strong></td>
</tr>
<tr>
<td valign="top"><a href="docs/assets/terrain.png"><img src="docs/assets/terrain.png" width="100%" alt="지형 보기"></a><br><strong>02 &nbsp; 지형 보기</strong></td>
</tr>
</table>

1. **장소 검색** — `/` 키를 누르고 `Conch King`을 검색하세요. 검색 결과를 선택해 주변 장소를 살펴보거나 링크를 복사해 위치를 공유할 수 있습니다.
2. **지형 보기** — 북부 지역을 **3D**로 열고 칼라가 산 코스를 선택하세요. 산에서 보행교를 지나 레오니다 호수까지 이어지는 추천 지점입니다. 이동 경로는 직접 정할 수 있습니다.
3. **메모 남기기** — 휴대폰에서는 지도를 길게 누르고 컴퓨터에서는 마우스 오른쪽 버튼을 누르세요. 핀과 방문 기록은 현재 브라우저에 사이트별로 저장되며 사이트 데이터를 지우면 함께 삭제됩니다.

> 온라인 버전에는 추가 콘텐츠가 있습니다. 이 버전은 Yanis V17 커뮤니티 지도를 사용하며 공식 지도 타일, 외부 공략과 치트 모음, 방문 통계 및 클라우드 동기화는 포함하지 않습니다. 위치는 커뮤니티가 추정한 값입니다.

## 로컬에서 실행하기

Node.js 22 · npm

```sh
git clone https://github.com/Jay1023CN/gta6-map.git
cd gta6-map
npm ci
npm run dev
```

Vite에 표시된 주소를 여세요. `npm run build`로 빌드하고 `npm run preview`로 확인합니다. `dist/`의 내용을 HTTPS 사이트 루트에 배포하세요. 지도와 지형, 글꼴이 포함되어 있어 계정이나 API 키, 데이터베이스가 필요 없습니다. 북부 지형은 `?lang=ko&view=3d&region=north`로 열 수 있습니다.

## 참여하기

위치가 잘못된 곳은 해당 링크와 직접 확인한 내용을 보내 주세요. 지명 번역이나 직접 작성한 장소 설명도 환영합니다.

[markers.json](src/data/markers.json) &nbsp; / &nbsp; [routes.json](src/data/routes.json) &nbsp; / &nbsp; [locales](src/locales) &nbsp; / &nbsp; [CONTRIBUTING.md](CONTRIBUTING.md)

## 출처 및 라이선스

코드는 AGPL-3.0-only, 가공한 지도와 지형 및 커뮤니티 데이터는 CC BY 4.0을 따릅니다. 변경 내역과 제삼자 권리는 NOTICE를 확인하세요. Rockstar Games 및 Take-Two Interactive와 무관한 독립 팬 프로젝트입니다.

[AGPL-3.0-only](LICENSE) · [GTADB.ORG & contributors](https://map.gtadb.org) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NOTICE](NOTICE.md)
