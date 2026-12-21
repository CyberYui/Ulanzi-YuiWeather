<div align="center">

<img src="../../resources/readme/zh-HK/cover.png" width="100%" alt="Yui Weather — Ulanzi Deck 鍵面天氣外掛，v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-D99A3D?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![版本](https://img.shields.io/badge/版本-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![平台](https://img.shields.io/badge/平台-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#-安裝)
[![語言](https://img.shields.io/badge/介面-8%20種語言-E3B063?style=flat-square)](#-八種語言)

**繁體中文** · [简体中文（主文檔）](../../README.md) · [English](en.md) · [Deutsch](de.md) · [Español](es.md) · [Português](pt.md) · [日本語](ja.md) · [한국어](ko.md)

</div>

> **Yui Weather** 將即時天氣直接放上 Ulanzi Deck 鍵面：圖示、溫度、天氣與城市一眼看清。選取鍵位，設定頁會顯示體感溫度、濕度、風速、降水量、地點、來源及更新時間。數據來自 **Open-Meteo**，免費且無需 API key；內置 352 個城市的離線索引，八種 Studio 介面語言全部本地化。

## 📸 鍵面與介面

<img src="../../resources/readme/zh-HK/showcase.png" width="100%" alt="Yui Weather v0.4.0 繁體中文展示圖：六種天氣鍵面及每鍵獨立快取" />

| 晴 · 北京 | 多雲 · 香港 | 小雨 · 上海 | 小雪 · 北京 |
|---|---|---|---|
| ![](../../resources/screenshots/zh-HK/sunny.png) | ![](../../resources/screenshots/zh-HK/partly.png) | ![](../../resources/screenshots/zh-HK/rain.png) | ![](../../resources/screenshots/zh-HK/snow.png) |

| 雷陣雨 · 南京（夜間） | 陰 · 成都 | 多雲 · 香港（離線） | 無資料 |
|---|---|---|---|
| ![](../../resources/screenshots/zh-HK/storm.png) | ![](../../resources/screenshots/zh-HK/cloudy.png) | ![](../../resources/screenshots/zh-HK/offline.png) | ![](../../resources/screenshots/zh-HK/nodata.png) |

每塊鍵面是 256×256 的暗色天氣卡：背景隨天氣而變，夜間自動調暗，白字保持清晰。短句單行顯示；德語、西班牙語、葡語等較長的天氣警告會按詞自然換成兩行，保留易讀大字，不會縮到看不清。

## ✨ 功能

- **兩行鍵面、自動排版**：圖示、溫度（°C／°F）及「天氣 · 城市」。過長描述按詞換行，字號維持可讀。
- **完整體感資訊**：目前天氣、溫度、體感、最高／最低、濕度、風速、降水量、地點、來源及更新時間。
- **352 城離線索引**：269 個內地城市及 83 個國際城市；支援中文、拼音、首字母及英文別名搜尋，離線亦能定位。
- **每個鍵獨立設定**：城市、更新間隔、單位、是否顯示城市及背景模式分開儲存，改一個鍵不會影響其他鍵。
- **每個鍵獨立持久快取**：每次成功取數都會把該鍵的快照按鍵存入 <code>cache.json</code>（v2），與顯示語言無關。重新啟動、切換語言或由睡眠喚醒時，先畫出本鍵自己的快照。
- **克制的網絡請求與自動恢復**：同一城市的多個鍵共用一個在途請求；失敗按指數退避重試，HTTP 429 遵守 <code>Retry-After</code>（預設冷卻 5 分鐘），恢復後自動更新。
- **八種介面語言**：简体中文、繁體中文、English、Deutsch、Español、Português、日本語、한국어。鍵面、天氣描述、設定頁與時間格式同步跟隨 Studio。
- **天氣主題背景**：晴、局部多雲、陰、雨、雪、雷暴及霧等暗色底圖；可選 <code>auto</code> 隨天氣、<code>plain</code> 純漸變或 <code>off</code> 關閉。
- **無需密鑰、不上報使用資料**：Open-Meteo 免費、無需 API key；外掛不會向第三方回報使用情況。

## 🌍 八種語言

| Studio 介面語言 | 文檔 | 介面、天氣描述、時間 | 鍵面城市名 |
|---|---|---|---|
| 简体中文 | [中文主文檔](../../README.md) | 简体中文 | 中文正式名 |
| 繁體中文 | 本頁 | 繁體中文 | 中文正式名 |
| English | [English](en.md) | English | English |
| Deutsch | [Deutsch](de.md) | Deutsch | English international name |
| Español | [Español](es.md) | Español | English international name |
| Português (歐洲) | [Português](pt.md) | Português | English international name |
| 日本語 | [日本語](ja.md) | 日本語 | English international name |
| 한국어 | [한국어](ko.md) | 한국어 | English international name |

每種語言都有獨立的本地化封面、展示圖、8 張鍵面樣張及對應 README；上方語言徽章互相連結，並全部連回簡體中文主文檔。

城市名的處理保持一致：中文介面顯示中文名，其餘六種語言顯示離線表已有的國際英文名；介面欄位、天氣描述、時間格式及 Studio 元資料均按八種語言本地化。本文樣張只作顯示語言示範，並非即時天氣。

## 🚀 安裝

### Ulanzi Community Store

此版本上載並通過審核後，可在 Ulanzi Deck Studio 的插件市場搜尋 **Yui Weather**。商店文案及素材見 [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md)。

### 由 GitHub Release 手動安裝

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows（Git Bash）
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

亦可直接把 zip 解壓到所屬系統的插件資料夾，然後完全退出並重新開啟 Ulanzi Deck Studio：

| 系統 | 插件資料夾 |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> 需要 **Windows 10+ / macOS 10.11+** 及 **Ulanzi Deck Studio ≥ 3.4.16**。更新前請完全退出 Studio。發佈包只含執行時檔案，不會覆蓋你原有的 <code>settings.json</code> 與 <code>cache.json</code>；手動解壓更新時請保留這兩個資料檔。

## ⚙️ 設定

| 項目 | 可選值 | 預設 | 說明 |
|---|---|---|---|
| 城市 | 中文、拼音、首字母或英文別名搜尋 | 北京（新鍵首次繼承） | 找不到時可手動輸入自訂城市；儲存正式名，顯示跟隨介面語言 |
| 更新間隔 | 5／10／15／30／60 分鐘 | 15 分鐘 | 每個鍵獨立計時；間隔越短，請求越多 |
| 溫度單位 | °C／°F | °C | 自動換算，取整顯示 |
| 顯示城市 | 顯示／隱藏 | 顯示 | 隱藏後下行只顯示天氣描述，長句仍然自動換行 |
| 鍵面背景 | 自動／純色／關閉 | 自動 | 自動即按天氣選擇暗色主題底圖 |

設定改動即時生效並寫入 <code>settings.json</code>，毋須重啟 Studio。

### 設定與快取如何隔離

- <code>settings.json</code> 以 <code>uuid___key___actionid</code> 為鍵儲存；舊版單一全域設定保留在 <code>legacy</code> 作後備，升級不會遺失城市。只有數值真正改變才寫入磁碟。
- <code>cache.json</code> v2 結構為 <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>。快照只保存與語言無關的數值、WMO 天氣碼、時區、日夜標記及觀測時間；每次繪製才按目前介面語言重算描述、城市名及時間。
- 新鍵、重啟、重新選取、切換語言、離線重連或睡眠喚醒時，有快照就先立即重畫本鍵畫面。是否需要聯網由該鍵的 <code>refreshMin</code> 決定；有需要才發請求。已切換城市的晚到回應會被丟棄，不會寫進新城市快取。
- 取數失敗只回退到本鍵自己的快照，詳情標示離線；退避重試，成功後清除標記並更新快照。沒有快照的新鍵顯示「載入中／無資料」，絕不借用其他城市的天氣。
- 舊版全域快照只會借給城市相符的鍵作初始快取，不會套到別城。移除鍵時逐項清理其計時器、退避、記憶體狀態及快取。

## 🛠️ 二次開發

~~~bash
npm install
npm run build          # 生成城市索引、底圖並用 esbuild 產出 dist/app.js
npm test               # 全套自動測試
npm run install:studio # 安裝到 Ulanzi Deck Studio（保留原 settings/cache）
npm run screenshots    # 生成 8 語 × 8 場景 = 64 張本地化 SVG 樣張
npm run package        # 只打包執行時檔案到 dist/ 的 zip
~~~

自動測試共 **1,064 項**：smoke 113、config 40、cache 44、多語言審計 679、產物審計 19、通訊協議 169。協議測試以本機模擬 Studio 及模擬 Open-Meteo 驗證八語熱切換、每鍵快取、連續換城競態、斷網、退避、429、喚醒、重連、殺進程重啟與 clear。

介面文字在 <code>src/i18n.mjs</code> 與設定頁 <code>inspector.js</code> 的八份字典維護；Studio 元資料檔為 <code>en.json</code>、<code>zh_CN.json</code>、<code>zh_HK.json</code>、<code>de_DE.json</code>、<code>es_ES.json</code>、<code>pt_PT.json</code>、<code>ja_JP.json</code>、<code>ko_KR.json</code>。完整技術指南、目錄樹與協議表見[簡體中文主文檔的二次開發章節](../../README.md#-二次开发)。

## ❓ 常見問題

<details>
<summary><b>切換 Studio 語言後，部分插件鍵面或詳情空白</b></summary>

Studio 切換語言會要求重新啟動；部分版本的自动重啟與舊進程的退出清理存在競態，可能把新啟動的天氣、貨幣等多個插件 worker 一併終止。進程被終止後，外掛本身無法自行復活。請完全退出 Studio（檢查系統匣，確認工作管理員已沒有 <code>UlanziDeck</code>），再手動重新開啟。worker 仍在運行時，本版外掛會立即用各鍵自己的快照重畫，毋須點鍵，亦不會套用別城天氣。此問題已整理並提交 Ulanzi 跟進驅動端。

</details>

<details>
<summary><b>鍵面顯示「無資料」或一直在載入</b></summary>

新鍵尚未有快照，需要成功向 Open-Meteo 取數一次。請檢查 Studio 有否啟動外掛 worker，以及網絡能否連到 Open-Meteo。佔位畫面是刻意設計，不會借用別城讀數。

</details>

<details>
<summary><b>詳情顯示離線快取</b></summary>

本次取數失敗或遇上 HTTP 429 冷卻，關卡改用自己較舊但屬於本城的快照；外掛會按退避自動重試。其他鍵的狀態互不影響。

</details>

<details>
<summary><b>為何長描述會變兩行？非中文鍵面的城市為何用英文？</b></summary>

鍵面只有 256×256。句子無法以可讀字號放入一行時，會按詞自然分成兩行，保持足夠大的字，而不是越縮越細。離線城市表存有中文正式名、拼音及英文國際別名；中文介面用中文，其餘六語統一用英文國際名。介面標籤、天氣描述、時間格式及 Studio 元資料則八語齊備。

</details>

## 📄 授權

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
