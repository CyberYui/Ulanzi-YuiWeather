<div align="center">

<img src="resources/cover-2x1.png" width="100%" alt="Yui Weather — Ulanzi Deck key-face weather" />

#### &nbsp;把天气直接放上 Ulanzi Deck 的键面

**一行两行，抬头即见。** 上行图标 + 温度，下行「天气 · 城市」；点一下按键，设置页给出完整体报。

```text
免 API key   ·   352 城市离线表   ·   断网缓存降级   ·   三语键面   ·   Open-Meteo
```

[![版本](https://img.shields.io/badge/版本-0.3.1-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](LICENSE)
[![CI](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/ci.yml/badge.svg)](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/ci.yml)
[![Release](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/release.yml/badge.svg)](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/release.yml)
[![平台](https://img.shields.io/badge/平台-Windows%2010%20%2B%20%2F%20macOS%2010.11%20%2B-9AA3C4)](#安装)
[![商店](https://img.shields.io/badge/Ulanzi%20Community%20Store-已提交-F5B942)](https://ugc.ulanzistudio.com/home/1)

&nbsp;[键面样张](#-键面样张) · [功能](#-功能) · [安装](#-安装) · [设置项](#-设置项) · [二次开发](#-二次开发) · [常见问题](#-常见问题)

</div>

> **English** — A Ulanzi Deck Studio plugin that renders the current weather (icon + temperature + condition + city) as a 256×256 key face, and pushes the full forecast — feels-like, humidity, wind, precipitation, source and last-updated — into the settings panel. Data comes from **Open-Meteo**: free, keyless, with an offline 352-city table so it still works without internet.

---

## 📸 键面样张

| 晴 · 北京 | 小雨 · 广州 | 小雪 · 哈尔滨 | 雷暴 · 重庆（夜间） |
|---|---|---|---|
| ![](resources/screenshots/keyface-sunny.png) | ![](resources/screenshots/keyface-rain.png) | ![](resources/screenshots/keyface-snow.png) | ![](resources/screenshots/keyface-storm.png) |

| 局部多云 · 上海 | 阴 · London | 离线缓存降级 | 无数据 |
|---|---|---|---|
| ![](resources/screenshots/keyface-partly.png) | ![](resources/screenshots/keyface-overcast-en.png) | ![](resources/screenshots/keyface-offline.png) | ![](resources/screenshots/keyface-nodata.png) |

键面底图**随天气主题变化**（晴暖、雨冷、夜暗），白字始终保持可读；不想要背景可在设置里切「纯色」或「关闭」。

---

## ✨ 功能

| | 能力 | 说明 |
|---|---|---|
| 🌤️ | **两行键面** | 上行图标 + 温度（°C / °F 可切），下行「天气 · 城市」，字号加大后不挤 |
| 📋 | **完整预报** | 设置页展示：天气 / 温度 / 体感 / 最高 / 最低 / 湿度 / 风速 / 降水 / 地点 / 数据来源 / 更新时间 |
| 🗺️ | **离线城市表** | 内置 **352** 个城市（中国 269 + 国际 83）的经纬度，**断网也能定位**；支持中文 / 拼音 / 首字母 / 别名搜索 |
| 💾 | **缓存降级** | 取数成功写 `cache.json`；失败或限流时自动用上一次结果，并在设置页标注「离线缓存」 |
| 🛡️ | **限流保护** | 遇到 HTTP 429 自动冷却 **5 分钟**，冷却期内一律读缓存，不继续打接口 |
| 🌐 | **三语键面** | 随启动参数在 简体中文 / 繁體中文 / English 之间切换，设置页同步本地化 |
| 🎨 | **主题背景** | 9 张天气主题 256×256 底图，`auto` 随天气、`plain` 纯色、`off` 纯黑 |
| 🔓 | **无密钥** | Open-Meteo 免费且不需要 API key；插件**不联网上报任何数据** |

---

## 🚀 安装

### 途径一 · Ulanzi Community Store（推荐）

在 Ulanzi Deck Studio 的插件市场搜索 **`Yui Weather`** 一键安装。

Ulanzi 创作工坊（UGC）已提交审核，提交信息与素材见 [resources/STORE-SUBMISSION.md](resources/STORE-SUBMISSION.md)。

### 途径二 · GitHub Release 手动安装

```bash
# 1) 下载并解压
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# 2) 解压到插件目录（二选一）
#    Windows
unzip -o com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip \
  -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
#    macOS
unzip -o com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip \
  -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"

# 3) 重启 Ulanzi Deck Studio，插件进程由 Studio 自动拉起
```

| 系统 | 插件目录 |
|---|---|
| Windows | `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` |
| macOS | `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/` |

> ⚠️ 需要 **Ulanzi Deck Studio ≥ 3.4.16**。旧版可能不识别 `sendToPropertyInspector`，设置页会收不到数据。

---

## ⚙️ 设置项

在按键上点一下打开设置页：

| 项 | 可选值 | 默认 | 说明 |
|---|---|---|---|
| 城市 | 输入即搜（中文 / 拼音 / 首字母） | 北京 | 命中 0 时可用「使用自定义城市」手工提交 |
| 刷新间隔 | 5 / 10 / 15 / 30 / 60 分钟 | 15 | 主进程按这个间隔刷新所有已激活键 |
| 温度单位 | °C / °F | °C | 华氏自动换算并保留整数 |
| 显示城市 | 显示 / 隐藏 | 显示 | 隐藏时下行只显示天气 |
| 键面背景 | 自动 / 纯色 / 关闭 | 自动 | 自动 = 随天气主题变化 |

设置改动**立即生效**并写回 `settings.json`，不需要重启 Studio。

---

## 🛠️ 二次开发

### 目录结构

```text
Ulanzi-YuiWeather/
├── com.ulanzi.ulanzistudio.weather.ulanziPlugin/   # 插件本体（Release 打包的就是它）
│   ├── src/
│   │   ├── main.js         # WebSocket 服务 + 取数 + 缓存 + 定时刷新
│   │   ├── render.mjs      # 键面 SVG 渲染（图标 / 排版 / 背景 / 单位换算）
│   │   ├── i18n.mjs        # 三语文案与 WMO 天气码文案
│   │   ├── cities.mjs      # 离线城市表（gen-city-index.mjs 生成）
│   │   └── backgrounds.mjs # 主题底图（gen-backgrounds.mjs 生成）
│   ├── property-inspector/weather/   # 设置页（inspector.html + inspector.js + city-index.js）
│   ├── assets/{icons,backgrounds}    # 图标与底图素材
│   ├── libs/js/            # Elgato UI 库
│   ├── dist/app.js         # 打包产物（构建生成，不入库）
│   ├── build.mjs           # esbuild 打包
│   ├── install.mjs         # 安装到 Studio / 模拟器（--sim）
│   ├── gen-city-index.mjs  # 生成 city-index.js
│   ├── gen-backgrounds.mjs # 生成 backgrounds.mjs
│   └── test/               # smoke / deck-check / render-preview / make-screenshots
├── resources/
│   ├── cover-2x1.png       # 商店封面（2:1）
│   ├── banner-3x2.png      # 商店 Banner（3:2）
│   └── screenshots/        # README / 商店样张
├── scripts/package.mjs     # 打 Release 用 zip
├── .github/workflows/{ci,release}.yml
├── store.json              # Ulanzi Community Store 收录信息
└── Makefile
```

### 常用命令

```bash
npm install            # 安装 esbuild（ws 会被打包进 dist）
npm run build          # 生成 city-index.js / backgrounds.mjs，再打包 dist/app.js
npm test               # 生成背景 + 跑 smoke.mjs（87 项）
npm run install:studio # 安装到真实 Ulanzi Deck Studio
npm run install:sim    # 安装到 SDK 自带模拟器
npm run screenshots    # 重新生成 resources/screenshots/*.svg
```

### 约定

- **不要手改** `src/cities.mjs` 与 `src/backgrounds.mjs` —— 它们是生成物，改 `gen-*.mjs` 后重新构建。
- **不要手改** `dist/app.js` —— 它不入库，改 `src/` 后 `npm run build`。
- 新增天气码文案改 `src/i18n.mjs`，中英文案都要补。
- 键面改动请用 `node test/render-preview.mjs` 目视确认排版。

<details>
<summary><b>插件 ↔ Studio 协议</b>（给二次开发者）</summary>

插件是一个连到 Studio 的 WebSocket 服务：

- 启动：`node dist/app.js <ws-ip> <ws-port> <lang>`（Studio 传 `127.0.0.1 3906 zh-CN`）
- 连接成功后先发 `{ "code": 0, "cmd": "connected", "uuid": "com.ulanzi.ulanzistudio.weather" }`

| Studio → 插件 | 插件 → Studio |
|---|---|
| `add` / `setactive`：键被放到面板上，立刻渲染一次 | `state`：`{statelist:[{uuid,key,type:1,actionid,data}]}`，`data` 是 `data:image/svg+xml;base64,...` |
| `run` / `paramfromapp` / `paramfromplugin`：设置变更 | `paramfromplugin`：`{param: cfg}` 回读当前设置 |
| `getSettings`：设置页打开 | `didReceiveSettings`：`{settings: cfg}` |
| `sendToPlugin`（`payload.action === "weatherDetail"`）：设置页要详情 | `sendToPropertyInspector`：`{payload:{weather, cfg, lang, tz}}` |
| `clear` / `init`：忽略 | — |

> Studio 对每条消息都会回一份带 `code` 的回执（replay），插件按 `if (m.code !== undefined) return` 丢弃，避免把回执当新指令。

</details>

---

## ❓ 常见问题

<details>
<summary><b>键面显示「无数据」</b></summary>

说明从未成功取到数：检查插件进程是否被 Studio 拉起、`cache.json` 是否存在。用模拟器（`npm run install:sim`）可以隔离 Studio 因素。

</details>

<details>
<summary><b>设置页显示「离线缓存」</b></summary>

取数失败但本地有旧数据，属正常降级；等下一个刷新周期或检查网络。

</details>

<details>
<summary><b>改了设置没生效</b></summary>

设置页写的是插件目录下的 `settings.json`，由插件进程读取；确认插件进程用的是新代码（重启 Studio）。

</details>

<details>
<summary><b>Deck 上字体和别家插件不一样</b></summary>

见 `src/render.mjs` 的字号常量；键面只有 256×256，两行信息的字号是权衡结果。

</details>

---

## 📄 许可证

[MIT](LICENSE) © 2026 Hirasawa_Yui
