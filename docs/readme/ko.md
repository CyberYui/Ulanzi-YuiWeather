<div align="center">

<img src="../../resources/readme/ko/cover.png" width="100%" alt="Yui Weather — Ulanzi Deck 키에 날씨를 표시하는 플러그인 v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-D99A3D?style=flat-square"></a></p>

[![버전](https://img.shields.io/badge/버전-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![지원 환경](https://img.shields.io/badge/환경-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-설치)
[![언어](https://img.shields.io/badge/인터페이스-8개%20언어-E3B063?style=flat-square)](#-8개-언어)

**한국어** · [English](en.md) · [简体中文(기본 문서)](../../README.md) · [繁體中文](zh-HK.md) · [Deutsch](de.md) · [Español](es.md) · [Português](pt.md) · [日本語](ja.md)

</div>

> **Yui Weather**는 Ulanzi Deck 키에 현재 날씨를 바로 띄웁니다. 아이콘, 기온, 날씨 상태, 도시 이름을 한눈에 볼 수 있습니다. 키를 선택하면 설정 패널에 체감 온도, 습도, 풍속, 강수량, 장소, 출처, 업데이트 시각이 표시됩니다. 날씨 데이터는 무료이며 API 키가 필요 없는 **Open-Meteo**에서 가져오며, 352개 도시의 오프라인 목록을 내장하고 Studio의 기본 8개 언어를 모두 지원합니다.

## 📸 키 화면

<img src="../../resources/readme/ko/showcase.png" width="100%" alt="Yui Weather v0.4.0 한국어 소개 이미지: 날씨별 키 화면 여섯 개와 키별 캐시 특징" />

| 맑음 · Seoul | 구름 많음 · Tokyo | 강한 비 · Singapore | 눈 · Harbin |
|---|---|---|---|
| ![](../../resources/screenshots/ko/sunny.png) | ![](../../resources/screenshots/ko/partly.png) | ![](../../resources/screenshots/ko/rain.png) | ![](../../resources/screenshots/ko/snow.png) |

| 뇌우 · New York(야간) | 흐림 · London | 구름 많음 · Seoul(오프라인) | 데이터 없음 |
|---|---|---|---|
| ![](../../resources/screenshots/ko/storm.png) | ![](../../resources/screenshots/ko/cloudy.png) | ![](../../resources/screenshots/ko/offline.png) | ![](../../resources/screenshots/ko/nodata.png) |

각 키는 256×256픽셀의 어두운 날씨 카드입니다. 배경은 날씨에 따라 달라지고 밤에는 흰 글씨를 읽기 좋도록 어두워집니다. 짧은 문구는 한 줄에 들어가며, 긴 문구는 글자가 너무 작아지지 않도록 단어 경계에서 두 줄로 자연스럽게 나뉩니다. 여기의 온도와 날씨는 화면 디자인을 위한 예시이며 실시간 관측값이 아닙니다.

## ✨ 주요 기능

- **2줄 키 화면과 자동 줄바꿈** — 아이콘, 기온(°C 또는 °F), 날씨, 도시. 긴 문구는 읽기 어려울 만큼 줄이지 않고 읽기 편한 크기의 두 줄로 정리합니다.
- **자세한 날씨 패널** — 현재 날씨, 기온, 체감 온도, 최고·최저 기온, 습도, 풍속, 강수량, 장소, 출처, 업데이트 시각.
- **352개 도시 오프라인 목록** — 중국 269개, 해외 83개 도시. 중국어 이름, 병음, 첫 글자, 영문 별칭으로 검색할 수 있으며 도시 찾기에는 통신이 필요 없습니다.
- **키마다 독립된 설정** — 도시, 새로고침 간격, 단위, 도시 표시, 배경을 키별로 저장합니다. 한 키를 바꾸어도 다른 키에는 영향이 없습니다.
- **키별 영구 캐시** — 성공적으로 가져올 때마다 표시 언어와 무관한 데이터를 <code>cache.json</code>(v2)에 저장합니다. 다시 시작하거나 언어를 바꾸거나 절전에서 깨어나면 먼저 그 키의 스냅샷을 그립니다.
- **통신 절약과 자동 복구** — 같은 도시의 키들은 진행 중인 요청을 함께 씁니다. 실패하면 대기 시간을 점점 늘려 재시도하고, HTTP 429는 <code>Retry-After</code>를 따르며 기본 5분 뒤 스스로 다시 시도합니다.
- **8개 언어 인터페이스** — 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語, 한국어. 키 문구, 날씨 표현, 설정 화면, 시간 형식이 Studio를 따릅니다.
- **날씨 테마 배경** — 맑음, 약간 흐림, 흐림, 비, 눈, 뇌우, 안개에 맞춘 어두운 배경. <code>auto</code>, <code>plain</code>, <code>off</code> 중에서 고릅니다.
- **API 키 불필요, 사용 기록 전송 없음** — Open-Meteo는 무료이며 키가 필요 없습니다. 플러그인은 사용 기록을 외부로 보내지 않습니다.

## 🌍 8개 언어

| Studio 언어 | README | 화면·날씨 표현·시각 | 키의 도시 이름 |
|---|---|---|---|
| 简体中文 | [중국어 기본 문서](../../README.md) | 简体中文 | 중국어 정식 이름 |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | 중국어 정식 이름 |
| English | [English](en.md) | English | 영어 국제 이름 |
| Deutsch | [Deutsch](de.md) | Deutsch | 영어 국제 이름 |
| Español | [Español](es.md) | Español | 영어 국제 이름 |
| Português(포르투갈) | [Português](pt.md) | Português | 영어 국제 이름 |
| 日本語 | [日本語](ja.md) | 日本語 | 영어 국제 이름 |
| 한국어 | 이 문서 | 한국어 | 영어 국제 이름 |

언어마다 전용 표지, 소개 이미지, 키 화면 표본 8장, README가 있습니다. 위쪽 언어 배지는 서로 연결되어 있으며 모든 문서에서 중국어 기본 문서로 돌아갈 수 있습니다.

도시 이름은 한 가지 원칙을 따릅니다. 중국어 화면은 중국어 정식 이름을 표시하고, 나머지 6개 언어는 오프라인 목록에 있는 영어 국제 이름을 일관되게 표시합니다. 화면 문구, 날씨 표현, 시간 형식, Studio용 메타데이터는 8개 언어로 모두 번역되어 있습니다.

## 🚀 설치

### Ulanzi Community Store

이 버전을 업로드하고 심사를 통과하면 Ulanzi Deck Studio에서 **Yui Weather**를 검색해 설치할 수 있습니다. 스토어 문안과 자료는 [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md)에 있습니다.

### GitHub Release에서 직접 설치

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows(Git Bash)
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

또는 zip을 해당 운영 체제의 플러그인 폴더에 풀고 Ulanzi Deck Studio를 완전히 종료한 뒤 다시 실행합니다.

| 운영 체제 | 플러그인 폴더 |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> **Windows 10 이상 / macOS 10.11 이상**, **Ulanzi Deck Studio 3.4.16 이상**이 필요합니다. 파일을 교체하기 전에 Studio를 종료하세요. 배포 패키지에는 실행에 필요한 파일만 들어 있으며 기존 <code>settings.json</code>과 <code>cache.json</code>은 덮어쓰지 않습니다. 직접 압축을 풀어 업데이트할 때는 이 두 파일을 남겨 두세요.

## ⚙️ 설정

| 항목 | 선택 값 | 기본값 | 설명 |
|---|---|---|---|
| 도시 | 중국어 이름·병음·첫 글자·영문 별칭 검색 | Beijing(새 키가 물려받는 초깃값) | 검색 결과가 없으면 도시 이름을 직접 입력할 수 있습니다. 정식 이름을 저장하고 표시는 화면 언어에 맞춥니다. |
| 새로고침 간격 | 5 / 10 / 15 / 30 / 60분 | 15분 | 키마다 별도의 타이머가 있습니다. 짧을수록 요청이 많아집니다. |
| 단위 | °C / °F | °C | 자동으로 환산해 정수로 표시합니다. |
| 도시 표시 | 표시 / 숨김 | 표시 | 숨기면 두 번째 줄에는 날씨만 나옵니다. 긴 문구의 줄바꿈은 그대로 동작합니다. |
| 키 배경 | 자동 / 단색 / 끄기 | 자동 | 자동은 날씨에 맞는 어두운 테마를 고릅니다. |

변경 사항은 즉시 적용되고 <code>settings.json</code>에 저장됩니다. Studio를 다시 시작할 필요가 없습니다.

### 키별 설정과 캐시

- <code>settings.json</code>은 <code>uuid___key___actionid</code>마다 설정을 저장합니다. 이전의 단일 설정은 <code>legacy</code> 대체 값으로 남아 있으므로 업데이트해도 도시를 잃지 않습니다. 값이 실제로 바뀔 때만 디스크에 씁니다.
- <code>cache.json</code> v2 형식은 <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>입니다. 스냅샷에는 숫자, WMO 코드, 시간대, 주야 표시, 관측 시각만 담기며 언어에 의존하지 않습니다. 그릴 때마다 현재 언어로 날씨 표현, 도시 이름, 시간을 만듭니다.
- 키 추가, 재시작, 다시 선택, 언어 변경, 재연결, 절전 해제 때 그 키의 스냅샷이 있으면 즉시 그립니다. 새로 요청할지는 그 키의 간격이 정합니다. 도시를 바꾼 뒤 늦게 도착한 이전 도시의 응답은 버리며 새 도시 캐시에 쓰지 않습니다.
- 요청이 실패하면 그 키 자체의 오래된 스냅샷만 보여 주고 패널에 오프라인이라고 표시합니다. 점점 긴 간격으로 자동 재시도하며 성공하면 표시가 사라지고 새 스냅샷을 저장합니다. 스냅샷이 없는 새 키는 불러오는 중 또는 데이터 없음으로 표시되고 다른 도시의 날씨를 절대 빌려오지 않습니다.
- 이전 버전의 전체 스냅샷은 도시가 일치하는 키에만 초기 데이터로 제공합니다. 키를 삭제하면 타이머, 재시도 상태, 메모리, 캐시를 각각 정리합니다.

## 🛠️ 개발

~~~bash
npm install
npm run build          # 도시 색인과 배경을 생성하고 esbuild로 dist/app.js 번들
npm test               # 전체 자동 테스트
npm run install:studio # Ulanzi Deck Studio에 설치(사용자 설정과 캐시는 보존)
npm run screenshots    # 8개 언어 × 8개 장면 = 64장 로컬화 SVG 표본 생성
npm run package        # 실행 파일만 dist/ zip으로 포장
~~~

테스트는 총 **1,064개**입니다. smoke 113, 설정 40, 캐시 44, 다국어 감사 679, 번들 감사 19, 프로토콜 169개입니다. 프로토콜 테스트는 Studio를 흉내 내는 WebSocket 서버와 모의 Open-Meteo 서버를 사용해 8개 언어 실시간 전환, 키별 캐시, 연속 도시 변경 경합, 네트워크 단절, 지수 백오프, 429, 절전 해제, 재연결, 프로세스 재시작, clear를 검증합니다.

문구는 <code>src/i18n.mjs</code>의 8개 언어 표와 설정 화면 <code>inspector.js</code>의 <code>S_*</code> 표 8개에서 관리합니다. Studio 메타데이터는 <code>en.json</code>, <code>zh_CN.json</code>, <code>zh_HK.json</code>, <code>de_DE.json</code>, <code>es_ES.json</code>, <code>pt_PT.json</code>, <code>ja_JP.json</code>, <code>ko_KR.json</code>입니다. 폴더 구조, 기술 자료, 통신 표는 [중국어 기본 문서의 개발자 장](../../README.md#-二次开发)에 있습니다.

## ❓ 자주 묻는 질문

<details>
<summary><b>Studio 언어를 바꾸면 일부 키나 상세 정보가 비어 보입니다</b></summary>

Studio는 언어를 적용하려고 자동으로 다시 시작합니다. 일부 버전에서는 이 자동 재시작이 이전 프로세스의 정리 작업과 겹쳐, 새로 띄운 날씨·환율 등 플러그인 worker들이 한꺼번에 종료될 수 있습니다. 이미 종료된 프로세스는 플러그인이 되살릴 수 없습니다. Studio를 완전히 종료하고(트레이와 작업 관리자에 <code>UlanziDeck</code>이 남지 않았는지 확인) 직접 다시 실행하세요. worker가 살아 있으면 이 버전은 클릭 없이 각 키의 스냅샷으로 모든 키를 다시 그립니다. 이 현상은 드라이버 수정 요청으로 Ulanzi에 전달했습니다.

</details>

<details>
<summary><b>키에 데이터 없음이 표시되거나 불러오는 중에서 멈춥니다</b></summary>

새 키에는 아직 스냅샷이 없으므로 Open-Meteo에서 한 번 성공적으로 받아와야 합니다. Studio가 플러그인 worker를 실행했는지, Open-Meteo에 연결할 수 있는지 확인하세요. 다른 도시의 데이터로 대신 채우지 않는 것은 의도된 동작입니다.

</details>

<details>
<summary><b>상세 정보에 오프라인 캐시라고 나옵니다</b></summary>

최근 요청이 실패했거나 HTTP 429로 잠시 쉬는 중입니다. 그 키 자체의 이전 스냅샷을 보여 주며 자동으로 다시 시도합니다. 다른 키의 상태에는 영향을 주지 않습니다.

</details>

<details>
<summary><b>긴 문구가 두 줄이 되는 이유와 중국어가 아닌 화면에서 도시가 영어인 이유</b></summary>

키는 256×256픽셀로 작기 때문에 읽기 좋은 크기로 한 줄에 들어가지 않는 문구는 억지로 줄이지 않고 단어 경계에서 두 줄로 나눕니다. 오프라인 목록에는 중국어 정식 이름, 병음, 영어 국제 별칭이 들어 있습니다. 중국어 화면은 중국어를, 나머지 6개 언어는 영어 국제 이름을 일관되게 사용합니다. 화면 문구, 날씨 표현, 시간 형식, Studio 메타데이터는 8개 언어로 제공됩니다.

</details>

## 📄 라이선스

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
