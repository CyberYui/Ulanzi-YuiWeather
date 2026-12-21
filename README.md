<div align="center">

<img src="resources/cover-2x1.png" width="100%" alt="Yui Weather — Ulanzi Deck key-face weather" />

#### &nbsp;把天气直接放上 Ulanzi Deck 的键面

**一行两行，抬头即见。** 上行图标 + 温度，下行「天气 · 城市」；点一下按键，设置页给出完整体报。

```text
免 API key   ·   352 城市离线表   ·   每键独立缓存与离线降级   ·   五语键面   ·   Open-Meteo
```

[![版本](https://img.shields.io/badge/版本-0.3.2-4D6BFE)](#)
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
| 💾 | **每键独立缓存** | 每个键成功取数后，把自己的城市快照写进 `cache.json`（与界面语言无关）；重启、切换语言、休眠唤醒先立即画自己的快照，失败或限流也只回退自己的数据，不借用别城 |
| 🛡️ | **限流保护** | 遇到 HTTP 429 自动冷却 **5 分钟**，冷却期内一律读缓存，不继续打接口 |
| 🌐 | **五语键面** | 简体中文 / 繁體中文 / English / 日本語 / 한국어，键面、天气短语、设置页一起跟随 Studio 界面语言；其他语言回退 English |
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
| 城市 | 输入即搜（中文 / 拼音 / 首字母 / 别名） | 北京 | 命中 0 时可用「使用自定义城市」手工提交；存的是中文正式名，显示跟随界面语言 |
| 刷新间隔 | 5 / 10 / 15 / 30 / 60 分钟 | 15 | 每个键按自己的间隔刷新，互不干扰 |
| 温度单位 | °C / °F | °C | 华氏自动换算并保留整数 |
| 显示城市 | 显示 / 隐藏 | 显示 | 隐藏时下行只显示天气 |
| 键面背景 | 自动 / 纯色 / 关闭 | 自动 | 自动 = 随天气主题变化 |

设置改动**立即生效**并写回 `settings.json`，不需要重启 Studio。

**每个键一份配置。** 同一个面板上放几个键，就各有各的城市、单位与刷新间隔：在 A 键上改成东京，不会动 B 键的北京。`settings.json` 里按 `uuid___key___actionid` 分份存放，旧版本的单份全局配置会被读成兜底值（没单独配过的键继续用它），升级不丢设置。

**每个键一份持久缓存，刷新不靠用户点键。** `cache.json` 的 v2 格式按 `uuid___key___actionid` 存 `{city, savedAt, data}`，`data` 只有温度、天气码、时区等数值，城市名与天气短语在绘制时按当前语言重算。进程启动、切回某个键、切换界面语言或系统唤醒时，先用该键自己的磁盘快照立刻画键面，再在后台按 TTL 刷新；同一城市的多个键只发一次请求。网络失败时该键保留自己的快照并标「离线缓存」，按退避间隔重试，恢复后自动清除标记并落盘；新键没有快照时显示「加载中」或「无数据」，绝不套用别的城市。旧版单份全局 `cache.json` 只在城市匹配时借给对应键作初始快照。

**「常用城市」给哪些。** 设置页顶部那一行 chips 按界面语言给，不按 IP 猜：简体中文给国内高频城市，繁體中文给港澳与国际城市，English 给 13 个国际城市（纽约 / 伦敦 / 东京 / 巴黎 / 新加坡 / 悉尼 / 洛杉矶 / 旧金山 / 柏林 / 多伦多 / 首尔 / 香港 / 迪拜）；日本語 / 한국어 用同一组国际城市（城市名沿用英文别名）。插件上架的是海外社区，英文界面里摆一列国内小城没有意义。

---

## 🛠️ 二次开发

### 目录结构

```text
Ulanzi-YuiWeather/
├── com.ulanzi.ulanzistudio.weather.ulanziPlugin/   # 插件本体（Release 打包的就是它）
│   ├── src/
│   │   ├── main.js         # WebSocket 服务 + 取数 + 定时/退避刷新 + 休眠唤醒重画
│   │   ├── cache.mjs       # v2 每键缓存：读写、同城匹配、旧单份快照迁移
│   │   ├── render.mjs      # 键面 SVG 渲染（图标 / 排版 / 背景 / 单位换算）
│   │   ├── i18n.mjs        # 五语文案与 WMO 天气码文案
│   │   ├── config.mjs      # 配置分键存取（旧扁平格式自动升级为 legacy 兜底）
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
│   └── test/               # smoke / config / cache / verify-i18n / verify-bundle / protocol（mock-net 为测试预加载）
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
npm test               # smoke(98) + config(40) + cache(44) + verify-i18n(406) + verify-bundle(19) + protocol(145)
npm run install:studio # 安装到真实 Ulanzi Deck Studio
npm run install:sim    # 安装到 SDK 自带模拟器
npm run screenshots    # 重新生成 resources/screenshots/*.svg
```

### 约定

- **不要手改** `src/cities.mjs` 与 `src/backgrounds.mjs` —— 它们是生成物，改 `gen-*.mjs` 后重新构建。
- **不要手改** `dist/app.js` —— 它不入库，改 `src/` 后 `npm run build`。
- 新增界面文案或天气码改 `src/i18n.mjs`，五种语言（zh_CN / zh_HK / en / ja / ko）都要补，`node test/verify-i18n.mjs` 会检查键位与覆盖。
- 设置页新增文案改 `property-inspector/weather/inspector.js` 里的 `S_EN / S_HK / S_CN / S_JA / S_KO`，**五份都要补**；`test/verify-i18n.mjs` 会校验五份字典与常用城市表的一致性。
- 配置相关的行为改 `src/config.mjs`，不要往 `main.js` 里塞；`test/config.mjs` 覆盖分键隔离与旧格式升级。
- 缓存格式或回退规则改 `src/cache.mjs`（`test/cache.mjs` 单测）；请求去重、退避、语言切换、唤醒、`clear` 等协议行为由 `test/protocol.mjs` 用本机假 Studio 与假 Open-Meteo 驱动构建产物验证。
- 键面改动请用 `node test/render-preview.mjs` 目视确认排版。

<details>
<summary><b>插件 ↔ Studio 协议</b>（给二次开发者）</summary>

插件是一个连到 Studio 的 WebSocket 服务：

- 启动：`node dist/app.js <ws-ip> <ws-port> <lang>`（Studio 传 `127.0.0.1 3906 zh-CN`）
- 连接成功后先发 `{ "code": 0, "cmd": "connected", "uuid": "com.ulanzi.ulanzistudio.weather" }`

| Studio → 插件 | 插件 → Studio |
|---|---|
| `add` / `setactive`：键被放到面板上，立刻从本键缓存渲染（无缓存则画占位），随后仅在缓存过期时刷新 | `state`：`{statelist:[{uuid,key,type:1,actionid,data}]}`，`data` 是 `data:image/svg+xml;base64,...` |
| `run` / `paramfromapp` / `paramfromplugin`：`run` 主动刷新；参数有实际变化时立即按该键缓存重画，只有换城市才需要重新取数 | `paramfromplugin`：`{param: cfg}` 回读**该键**当前设置 |
| `getSettings`：设置页打开 | `didReceiveSettings`：`{settings: cfg}`（该键的配置） |
| `sendToPlugin`（`payload.action === "weatherDetail"`）：设置页要详情 | `sendToPropertyInspector`：`{payload:{weather, cfg, lang, tz}}`，**只发给该键自己的设置页** |
| `clear`：键被移除（真实报文 `param` 是数组），逐键清掉定时器、退避、重放与该键自己的缓存 | — |
| `init`：忽略 | — |

> Studio 对每条消息都会回一份带 `code` 的回执（replay），插件按 `if (m.code !== undefined) return` 丢弃，避免把回执当新指令。

</details>

---

## ❓ 常见问题

<details>
<summary><b>键面显示「无数据」</b></summary>

说明这个键从未成功取到数：检查插件进程是否被 Studio 拉起、网络是否可达 Open-Meteo。`cache.json` 按 `uuid___key___actionid` 存快照，新键不会借用其他城市的记录；连上网络后会自动从「无数据」刷新为天气。

</details>

<details>
<summary><b>设置页显示「离线缓存」</b></summary>

取数失败但该键本地有旧数据，属正常降级；插件会按退避间隔自动重试，成功后清除标记。若只有一个键显示离线、其余正常，检查该键自己的网络请求是否被限流。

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
