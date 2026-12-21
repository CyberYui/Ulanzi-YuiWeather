<div align="center">

<img src="../../resources/readme/ja/cover.png" width="100%" alt="Yui Weather — Ulanzi Deck のキーに天気を表示するプラグイン v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-D99A3D?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![バージョン](https://img.shields.io/badge/バージョン-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![対応環境](https://img.shields.io/badge/環境-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-インストール)
[![言語](https://img.shields.io/badge/インターフェース-8言語-E3B063?style=flat-square)](#-8つの言語)

**日本語** · [English](en.md) · [简体中文（メイン文書）](../../README.md) · [繁體中文](zh-HK.md) · [Deutsch](de.md) · [Español](es.md) · [Português](pt.md) · [한국어](ko.md)

</div>

> **Yui Weather** は、Ulanzi Deck のキーに天気をそのまま表示します。アイコン、気温、天気、都市名がひと目で分かります。キーを選ぶと、設定パネルに体感温度、湿度、風速、降水量、場所、データ元、更新時刻が並びます。データは無料・API キー不要の **Open-Meteo** から取得。352 都市のオフライン表を内蔵し、Studio の既定 8 言語すべてに対応しています。

## 📸 キー表示

<img src="../../resources/readme/ja/showcase.png" width="100%" alt="Yui Weather v0.4.0 日本語紹介画像：6種の天気キーとキー別キャッシュの特長" />

| 晴れ · Tokyo | くもり · Seoul | 雨 · Singapore | 弱い雪 · Harbin |
|---|---|---|---|
| ![](../../resources/screenshots/ja/sunny.png) | ![](../../resources/screenshots/ja/partly.png) | ![](../../resources/screenshots/ja/rain.png) | ![](../../resources/screenshots/ja/snow.png) |

| 雷雨 · New York（夜間） | 曇り · London | くもり · Tokyo（オフライン） | データなし |
|---|---|---|---|
| ![](../../resources/screenshots/ja/storm.png) | ![](../../resources/screenshots/ja/cloudy.png) | ![](../../resources/screenshots/ja/offline.png) | ![](../../resources/screenshots/ja/nodata.png) |

キーは 256×256 の暗い天気カードです。背景は天気に合わせて変わり、夜間は白い文字が読みやすいよう暗くなります。短い文は 1 行。長い天気表現は読みやすい文字サイズを保ったまま、二つの行へ自然に分かれます。表示例は見た目を確認するためのもので、実際の観測値ではありません。

## ✨ 主な機能

- **2 行キーと自動レイアウト** — アイコン、気温（°C / °F）、天気、都市名。長い文は読みにくく縮小せず、単語の切れ目で 2 行に整えます。
- **詳しい天気パネル** — 現在の天気、気温、体感温度、最高・最低、湿度、風速、降水量、場所、データ元、更新時刻。
- **352 都市のオフライン表** — 中国 269 都市、海外 83 都市。中国語名、ピンイン、頭文字、英語別名で検索でき、都市の特定には通信不要です。
- **キーごとの設定** — 都市、更新間隔、単位、都市名の表示、背景をキーごとに保存。別のキーを変更しても影響しません。
- **キーごとの永続キャッシュ** — 取得に成功するたび、表示言語に依存しない形で <code>cache.json</code>（v2）に保存。再起動、言語切替、スリープ復帰では、まずそのキー自身のスナップショットを描画します。
- **通信を抑え、自動で復帰** — 同じ都市の複数キーは実行中の取得を共有します。失敗は指数的に間隔を延ばして再試行。HTTP 429 では <code>Retry-After</code> に従い、既定では 5 分待機したのち自動で再開します。
- **8 言語のインターフェース** — 简体中文、繁體中文、English、Deutsch、Español、Português、日本語、한국어。キー表示、天気表現、設定画面、時刻形式が Studio に追従します。
- **天気テーマの背景** — 晴れ、薄曇り、曇り、雨、雪、雷雨、霧の暗色背景。背景は <code>auto</code>、<code>plain</code>、<code>off</code> から選べます。
- **API キー不要・利用データ送信なし** — Open-Meteo は無料・キー不要。プラグインは利用状況を第三者へ送信しません。

## 🌍 8 つの言語

| Studio の言語 | README | 画面・天気表現・時刻 | キーの都市名 |
|---|---|---|---|
| 简体中文 | [中国語メイン文書](../../README.md) | 简体中文 | 中国語の正式名 |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | 中国語の正式名 |
| English | [English](en.md) | English | 英語の国際名 |
| Deutsch | [Deutsch](de.md) | Deutsch | 英語の国際名 |
| Español | [Español](es.md) | Español | 英語の国際名 |
| Português（ポルトガル） | [Português](pt.md) | Português | 英語の国際名 |
| 日本語 | このページ | 日本語 | 英語の国際名 |
| 한국어 | [한국어](ko.md) | 한국어 | 英語の国際名 |

言語ごとに専用のカバー画像、紹介画像、8 枚のキー見本、README を用意しています。上部の言語バッジは相互にリンクし、すべて中国語のメイン文書へ戻れます。

都市名は一貫した方針です。中国語の画面では中国語名を表示し、その他の 6 言語ではオフライン表にある英語の国際名を表示します。画面のラベル、天気の言い回し、時刻形式、Studio 用メタデータはすべて 8 言語に対応しています。

## 🚀 インストール

### Ulanzi Community Store

このバージョンのアップロードと審査通過後、Ulanzi Deck Studio で **Yui Weather** を検索してインストールできます。ストア向けの文章と素材は [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md) にあります。

### GitHub Release から手動でインストール

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows（Git Bash）
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

または、zip を OS のプラグインフォルダーへ展開し、Ulanzi Deck Studio を完全に終了してから開き直します。

| OS | プラグインフォルダー |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> **Windows 10 以降 / macOS 10.11 以降**と **Ulanzi Deck Studio 3.4.16 以降**が必要です。ファイルを差し替える前に Studio を終了してください。配布パッケージには実行に必要なファイルだけが入り、既存の <code>settings.json</code> と <code>cache.json</code> は上書きしません（手動展開で更新する場合はこの 2 ファイルを残してください）。

## ⚙️ 設定

| 項目 | 選択肢 | 既定値 | 説明 |
|---|---|---|---|
| 都市 | 中国語名・ピンイン・頭文字・英語別名で検索 | Beijing（新しいキーが引き継ぐ初期値） | 該当なしの場合は都市名を直接入力できます。設定には正式名を保存し、表示は画面の言語に合わせます。 |
| 更新間隔 | 5 / 10 / 15 / 30 / 60 分 | 15 分 | キーごとに独立したタイマー。短いほど通信量が増えます。 |
| 単位 | °C / °F | °C | 自動換算し、整数で表示。 |
| 都市名を表示 | 表示 / 非表示 | 表示 | 非表示では下の行が天気だけになります。長文の折返しはそのまま働きます。 |
| キー背景 | 自動 / 単色 / オフ | 自動 | 自動は天気に合う暗色テーマを選択します。 |

変更はすぐに反映され <code>settings.json</code> に保存されます。Studio の再起動は不要です。

### キーごとの設定とキャッシュ

- <code>settings.json</code> は <code>uuid___key___actionid</code> ごとに保存します。以前の単一設定は <code>legacy</code> のフォールバックとして残るため、更新で都市を失いません。値が実際に変わったときだけ書き込みます。
- <code>cache.json</code> v2 は <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>。スナップショットには数値、WMO コード、タイムゾーン、昼夜の印、観測時刻だけを保存し、言語には依存しません。描画のたびに天気表現、都市名、時刻を現在の言語で作ります。
- キー追加、再起動、再選択、言語切替、再接続、スリープ復帰では、そのキーのスナップショットがあれば直ちに描画します。通信が必要かどうかは、そのキーの更新間隔で決まります。都市を変えた後に届いた古い応答は破棄し、新しいキャッシュへ書き込みません。
- 取得に失敗した場合は、そのキー自身の古いスナップショットだけを表示し、詳細にオフラインの印を付けます。待機時間を延ばしながら自動再試行し、成功すれば印を消して保存します。スナップショットのない新しいキーは「読み込み中 / データなし」となり、別の都市の天気は決して借りません。
- 旧版の全体スナップショットは、同じ都市のキーにだけ初期データとして提供します。キーの削除時にはタイマー、再試行状態、メモリ、キャッシュを個別に片付けます。

## 🛠️ 開発

~~~bash
npm install
npm run build          # 都市索引と背景を生成し、esbuild で dist/app.js を作成
npm test               # 自動テスト一式
npm run install:studio # Ulanzi Deck Studio にインストール（設定とキャッシュは保持）
npm run screenshots    # 8 言語 × 8 場面 = 64 枚のローカライズ SVG 見本を生成
npm run package        # 実行ファイルだけを dist/ の zip にまとめる
~~~

テストは全 **1,064 項目**。smoke 113、設定 40、キャッシュ 44、多言語監査 679、バンドル監査 19、プロトコル 169 です。プロトコル試験は Studio を模擬する WebSocket サーバーと Open-Meteo の模擬サーバーを使い、8 言語の実行時切替、キー別キャッシュ、連続する都市変更の競合、切断、指数バックオフ、429、復帰、再接続、プロセス再起動、clear を確認します。

文言は <code>src/i18n.mjs</code> の 8 言語テーブルと、設定画面 <code>inspector.js</code> の <code>S_*</code> 8 表で管理します。Studio 用メタデータは <code>en.json</code>、<code>zh_CN.json</code>、<code>zh_HK.json</code>、<code>de_DE.json</code>、<code>es_ES.json</code>、<code>pt_PT.json</code>、<code>ja_JP.json</code>、<code>ko_KR.json</code>。ディレクトリ構成、技術資料、通信表は[中国語メイン文書の開発者向け章](../../README.md#-二次开发)にあります。

## ❓ よくある質問

<details>
<summary><b>Studio の言語を変えたあと、プラグインのキーや詳細が空になる</b></summary>

Studio は言語変更の反映のため自動で再起動します。一部のバージョンでは、この自動再起動と旧プロセスの終了処理が競合し、新しく起動した天気・通貨などのプラグイン worker がまとめて終了することがあります。終了したプロセスをプラグイン側で復活させることはできません。Studio を完全に終了し（タスクトレイとタスクマネージャーに <code>UlanziDeck</code> が残っていないことを確認）、手動で開き直してください。worker が動いていれば、本バージョンはクリックなしで各キー自身のスナップショットから全キーを描き直します。この現象はドライバー側の修正依頼として Ulanzi へ共有しました。

</details>

<details>
<summary><b>キーが「データなし」のまま、または読み込み中のまま</b></summary>

新しいキーにはまだスナップショットがなく、Open-Meteo からの取得成功が必要です。Studio がプラグインの worker を起動しているか、Open-Meteo へ接続できるかを確認してください。別の都市で埋めることは意図的にしていません。

</details>

<details>
<summary><b>詳細にオフラインキャッシュと出る</b></summary>

最近の取得が失敗したか、HTTP 429 で待機中です。そのキー自身の古いスナップショットを表示しており、自動で再試行します。ほかのキーの状態には影響しません。

</details>

<details>
<summary><b>長い文が 2 行になる理由と、中国語以外で都市名が英語な理由</b></summary>

キーは 256×256 と小さいため、読みやすい大きさで 1 行に収まらない文は、無理に縮小せず単語の切れ目で 2 行に分けます。オフライン表には中国語の正式名、ピンイン、英語の国際別名を収録しています。中国語画面は中国語、そのほかは英語の国際名に統一しています。ラベル、天気表現、時刻形式、Studio のメタデータは 8 言語そろっています。

</details>

## 📄 ライセンス

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
