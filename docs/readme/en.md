<div align="center">

<img src="../../resources/readme/en/cover.png" width="100%" alt="Yui Weather — weather for every Ulanzi Deck key, v0.4.0" />

<p><a href="../../README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-2E3B50?style=flat-square"></a> <a href="../../docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="../../docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-D99A3D?style=flat-square"></a> <a href="../../docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="../../docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="../../docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="../../docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![Version](https://img.shields.io/badge/version-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](../../LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%2B%20%2F%20macOS%2010.11%2B-9AA3C4)](#installation)
[![Languages](https://img.shields.io/badge/interface-8%20languages-E3B063?style=flat-square)](#-eight-languages)

**English** · [简体中文（主文档）](../../README.md) · [Deutsch](de.md) · [Español](es.md) · [Português](pt.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-HK.md)

</div>

> **Yui Weather** puts live weather on your Ulanzi Deck key faces: an icon, temperature, condition and city at a glance. Select a key and the settings panel shows feels-like temperature, humidity, wind, precipitation, place, source and update time. Powered by **Open-Meteo** — free, no API key. A built-in offline table covers 352 cities, and all eight Studio interface languages are localized.

## 📸 Key faces

<img src="../../resources/readme/en/showcase.png" width="100%" alt="Yui Weather v0.4.0 English showcase: six weather key faces and per-key cache benefits" />

| Clear · Sydney | Partly cloudy · London | Rain · Singapore | Light snow · Toronto |
|---|---|---|---|
| ![](../../resources/screenshots/en/sunny.png) | ![](../../resources/screenshots/en/partly.png) | ![](../../resources/screenshots/en/rain.png) | ![](../../resources/screenshots/en/snow.png) |

| Thunderstorm · New York (night) | Overcast · Singapore | Partly cloudy · London (OFFLINE) | NO DATA |
|---|---|---|---|
| ![](../../resources/screenshots/en/storm.png) | ![](../../resources/screenshots/en/cloudy.png) | ![](../../resources/screenshots/en/offline.png) | ![](../../resources/screenshots/en/nodata.png) |

Each key is a 256×256 dark weather card. The backdrop follows the condition and is dimmed at night so white type stays readable. Short labels stay on one line; long phrases such as German or Portuguese precipitation warnings wrap naturally onto two lines at a readable size.

## ✨ Features

- **Two-line key face, adaptive type** — icon, temperature (°C or °F), condition and city. Overlong phrases wrap by word instead of shrinking into illegibility.
- **Full conditions panel** — current weather, temperature, feels-like, high / low, humidity, wind speed, precipitation, place and update time.
- **352-city offline index** — 269 cities in China and 83 international cities. Search by Chinese name, pinyin, initials or English alias, even offline.
- **Per-key configuration** — city, refresh interval, unit, show-city toggle and background mode are stored separately for every key. Changing one key never changes another.
- **Per-key persistent cache** — each successful fetch saves that key's snapshot to <code>cache.json</code> (v2), independent of display language. Restarts, language switches and wake-from-sleep repaint the key's own snapshot first.
- **Polite networking and recovery** — keys for the same city share one in-flight request. Failures back off; HTTP 429 honors <code>Retry-After</code> (five-minute cooldown by default). Refresh resumes automatically.
- **Eight interface languages** — 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語 and 한국어. Key faces, weather phrases, settings and time formats follow Studio.
- **Weather-themed backgrounds** — clear, partly cloudy, overcast, rain, snow, thunderstorm and fog variants. Choose <code>auto</code>, <code>plain</code> or <code>off</code>.
- **No API key, no telemetry** — Open-Meteo is free to use without a key; the plugin reports no usage data.

## 🌍 Eight languages

| Studio language | README | Interface, weather phrases, time | City label on key |
|---|---|---|---|
| 简体中文 | [中文主文档](../../README.md) | 简体中文 | Chinese canonical name |
| 繁體中文 | [繁體中文](zh-HK.md) | 繁體中文 | Chinese canonical name |
| English | this page | English | English |
| Deutsch | [Deutsch](de.md) | Deutsch | English international name |
| Español | [Español](es.md) | Español | English international name |
| Português (European) | [Português](pt.md) | Português | English international name |
| 日本語 | [日本語](ja.md) | 日本語 | English international name |
| 한국어 | [한국어](ko.md) | 한국어 | English international name |

Every language has its own localized cover, showcase image, eight key-face samples and README. The badges at the top cross-link them and lead back to the Chinese main document.

City naming is deliberately consistent: Chinese locales show Chinese names; the other six languages show the international English alias already stored in the offline table. These fixtures are display-language samples, not live readings.

## 🚀 Installation

### Ulanzi Community Store

After this version is uploaded and approved, search for **Yui Weather** in Ulanzi Deck Studio. Store copy and artwork are listed in [STORE-SUBMISSION.md](../../resources/STORE-SUBMISSION.md).

### Manual installation from a GitHub Release

~~~bash
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows (Git Bash)
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

Or unpack the zip into the plugin folder for your OS, then fully quit and reopen Ulanzi Deck Studio:

| OS | Plugin folder |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> Requires **Windows 10+ / macOS 10.11+** and **Ulanzi Deck Studio ≥ 3.4.16**. Quit Studio before replacing plugin files. Release packages contain runtime files only and never overwrite your existing <code>settings.json</code> or <code>cache.json</code>; if upgrading by manual extraction, keep those two files.

## ⚙️ Settings

| Setting | Choices | Default | Notes |
|---|---|---|---|
| City | Chinese name, pinyin, initials or English alias | Beijing (inherited by a new key) | Free text is accepted when no match is found. Canonical name is stored; label follows interface language. |
| Refresh interval | 5 / 10 / 15 / 30 / 60 minutes | 15 minutes | Timers are independent per key. Shorter intervals mean more traffic. |
| Unit | °C / °F | °C | Converted automatically, displayed as whole degrees. |
| Show city | On / Off | On | When hidden the second line shows the condition only; wrapping still applies. |
| Key background | Auto / Plain / Off | Auto | Auto selects the dark illustration matching the weather. |

Changes apply immediately and are written to <code>settings.json</code>. No Studio restart is needed.

### How keys stay isolated

- <code>settings.json</code> stores each key under <code>uuid___key___actionid</code>. An older single shared configuration is kept as <code>legacy</code> fallback, so upgrading loses nothing. Disk writes happen only when a value actually changes.
- <code>cache.json</code> v2 uses <code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>. The snapshot is language-neutral (numbers, WMO code, timezone, day/night flag and observation time). Each repaint localizes phrase, city label and time.
- On add, restart, reselect, language change, reconnect or wake from sleep, the key's own snapshot paints immediately when present. Whether it needs a network refresh is decided by that key's refresh interval. Only when a fetch is needed is a request sent; a late response for an old city is discarded instead of contaminating the new city.
- Fetch failures fall back only to that key's own snapshot and mark the detail panel offline. Backoff retries automatically; success clears the flag and saves a fresh snapshot. A new key without a snapshot shows loading / no data and never borrows another city's weather.
- A legacy global snapshot is only offered to keys whose city matches. Removing a key clears its timers, backoff state, memory and cache.

## 🛠️ Development

~~~bash
npm install
npm run build          # generated indices/backgrounds + esbuild dist/app.js
npm test               # full automated suite
npm run install:studio # install for Ulanzi Deck Studio, preserving user data
npm run screenshots    # 8 languages × 8 scenes = 64 localized SVG samples
npm run package        # runtime-only plugin zip in dist/
~~~

The suite currently has **1,064 assertions**: smoke 113, config 40, cache 44, i18n audit 679, bundle audit 19 and protocol 169. Protocol tests run a fake Studio WebSocket server and a fake Open-Meteo endpoint: eight-language hot switches, per-key cache, city-change races, outage, backoff, 429, wake, reconnect, process restart and clear.

To contribute copy, edit the eight dictionaries in <code>src/i18n.mjs</code> and the eight <code>S_*</code> tables in <code>property-inspector/weather/inspector.js</code>. Studio metadata files are named <code>en.json</code>, <code>zh_CN.json</code>, <code>zh_HK.json</code>, <code>de_DE.json</code>, <code>es_ES.json</code>, <code>pt_PT.json</code>, <code>ja_JP.json</code> and <code>ko_KR.json</code>. The full technical reference, protocol table and directory tree are in the [Chinese main README](../../README.md#-二次开发).

## ❓ FAQ

<details>
<summary><b>After changing Studio's language, some plugin keys or the panel are blank</b></summary>

Studio restarts itself to apply the new language. On some versions its automatic restart races with cleanup of the old process: freshly spawned plugin workers — weather, currency and others — can all be terminated together. A process cannot recover after it has been killed. Fully quit Studio (check the tray and that no <code>UlanziDeck</code> process remains), then reopen it manually. While our worker is alive, the new build repaints every key from its own snapshot without a click. Reported to Ulanzi for the driver-side fix.

</details>

<details>
<summary><b>A key shows “No data” or remains loading</b></summary>

A new key has no snapshot yet and needs one successful network fetch to Open-Meteo. Check that Studio started the plugin worker and that the network can reach Open-Meteo. The placeholder is intentional instead of showing another city's reading.

</details>

<details>
<summary><b>The panel says the data is cached offline</b></summary>

The latest fetch failed or is cooling down after HTTP 429, so the key shows its own older snapshot. Refresh is retried automatically. Other keys keep their own state.

</details>

<details>
<summary><b>Why do long phrases take two lines, and why are city names English outside Chinese?</b></summary>

The key is only 256×256. When a phrase cannot fit legibly, we keep a readable font and balance it onto two lines rather than squeezing it smaller. The offline city table contains canonical Chinese names, pinyin and an English international alias; Chinese locales display Chinese, the other six consistently display the English international name. UI labels, weather phrases, time formats and Studio metadata are localized in all eight languages.

</details>

## 📄 License

[MIT](../../LICENSE) © 2026 Hirasawa_Yui
