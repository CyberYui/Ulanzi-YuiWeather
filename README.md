<div align="center">

<img src="resources/readme/zh-CN/cover.png" width="100%" alt="Yui Weather — Ulanzi Deck 键面天气插件，v0.4.0" />

<p><a href="README.md"><img alt="简体中文" src="https://img.shields.io/badge/简体中文-ZH-D99A3D?style=flat-square"></a> <a href="docs/readme/zh-HK.md"><img alt="繁體中文" src="https://img.shields.io/badge/繁體中文-HK-2E3B50?style=flat-square"></a> <a href="docs/readme/en.md"><img alt="English" src="https://img.shields.io/badge/English-EN-2E3B50?style=flat-square"></a> <a href="docs/readme/de.md"><img alt="Deutsch" src="https://img.shields.io/badge/Deutsch-DE-2E3B50?style=flat-square"></a> <a href="docs/readme/es.md"><img alt="Español" src="https://img.shields.io/badge/Español-ES-2E3B50?style=flat-square"></a> <a href="docs/readme/pt.md"><img alt="Português" src="https://img.shields.io/badge/Português-PT-2E3B50?style=flat-square"></a> <a href="docs/readme/ja.md"><img alt="日本語" src="https://img.shields.io/badge/日本語-JA-2E3B50?style=flat-square"></a> <a href="docs/readme/ko.md"><img alt="한국어" src="https://img.shields.io/badge/한국어-KO-2E3B50?style=flat-square"></a></p>

[![版本](https://img.shields.io/badge/版本-0.4.0-4D6BFE)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-2F7D5B)](LICENSE)
[![CI](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/ci.yml/badge.svg)](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/ci.yml)
[![Release](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/release.yml/badge.svg)](https://github.com/CyberYui/Ulanzi-YuiWeather/actions/workflows/release.yml)
[![平台](https://img.shields.io/badge/平台-Windows%2010%20%2B%20%2F%20macOS%2010.11%20%2B-9AA3C4)](#-安装)
[![语言](https://img.shields.io/badge/界面-8%20种语言-E3B063?style=flat-square)](#-八种语言)

**[English](docs/readme/en.md)** · 简体中文（主文档） · [键面与界面展示](#-键面与界面) · [功能](#-功能) · [安装](#-安装) · [设置](#-设置项) · [二次开发](#-二次开发) · [常见问题](#-常见问题)

</div>

> **Yui Weather** 把实时天气直接放上 Ulanzi Deck 的键面：图标、温度、天气与城市一眼可见；选中键位，设置页给出体感、湿度、风速、降水、地点、来源与更新时间。数据来自 **Open-Meteo**，免费且无需 API key；内置 352 座城市的离线索引，八种 Studio 界面语言同步本地化。

---

## 📸 键面与界面

<img src="resources/readme/zh-CN/showcase.png" width="100%" alt="Yui Weather v0.4.0 中文展示图：六种天气键面与每键独立缓存说明" />

| 晴 · 北京 | 多云 · 上海 | 小雨 · 广州 | 小雪 · 哈尔滨 |
|---|---|---|---|
| ![](resources/screenshots/zh-CN/sunny.png) | ![](resources/screenshots/zh-CN/partly.png) | ![](resources/screenshots/zh-CN/rain.png) | ![](resources/screenshots/zh-CN/snow.png) |

| 雷阵雨 · 重庆（夜间） | 阴 · 成都 | 多云 · 上海（离线） | 无数据 |
|---|---|---|---|
| ![](resources/screenshots/zh-CN/storm.png) | ![](resources/screenshots/zh-CN/cloudy.png) | ![](resources/screenshots/zh-CN/offline.png) | ![](resources/screenshots/zh-CN/nodata.png) |

键面是 256×256 的暗色天气主题卡片：底图随天气变化，夜间自动压暗，白字保持可读。短文案单行显示；德语、西班牙语、葡萄牙语等较长天气短语会自动排成两行，并保留清晰的大字号，不会把文字缩到难以辨认。

---

## ✨ 功能

| | 能力 | 说明 |
|---|---|---|
| 🌤️ | **两行键面，自适应排版** | 图标 + 温度（°C / °F），以及「天气 · 城市」；超长天气短语按单词换行，字号保持可读 |
| 📋 | **完整体感详情** | 当前天气、温度、体感、最高 / 最低、湿度、风速、降水量、地点、来源与更新时间 |
| 🗺️ | **352 城离线索引** | 269 座国内城市 + 83 座国际城市；断网也能定位。设置页支持中文、拼音、首字母与英文别名搜索 |
| 🧩 | **每个键一份配置** | 城市、刷新间隔、单位、是否显示城市、背景模式各自保存；改一个键不会串到别的键 |
| 💾 | **每个键独立持久缓存** | 成功取数后按键写入 <code>cache.json</code> 的 v2 快照，与界面语言无关。重启、切换语言或从休眠醒来先画本键自己的快照；缓存的新鲜度按该键的刷新间隔判断 |
| 🛡️ | **节制请求，自动恢复** | 同城多键合并请求，同键只保留一个在途请求；失败指数退避，HTTP 429 遵守 <code>Retry-After</code>（缺省冷却 5 分钟），恢复后自动更新 |
| 🌐 | **八种界面语言** | 简体中文、繁體中文、English、Deutsch、Español、Português、日本語、한국어；键面、天气短语、设置页与时间格式一起跟随 Studio |
| 🎨 | **主题背景可切换** | 晴、局部多云、阴、雨、雪、雷暴、雾等暗色主题底图；<code>auto</code> 随天气，<code>plain</code> 纯渐变，<code>off</code> 关闭 |
| 🔓 | **无需密钥** | Open-Meteo 免费、无需 API key；插件不向第三方上报使用数据 |

---

## 🌍 八种语言

| Studio 界面语言 | 文档 | 界面、天气短语与时间 | 键面城市名 |
|---|---|---|---|
| 简体中文 | [README](README.md) | 简体中文 | 中文正式名 |
| 繁體中文 | [README](docs/readme/zh-HK.md) | 繁體中文 | 中文正式名 |
| English | [README](docs/readme/en.md) | English | English |
| Deutsch | [README](docs/readme/de.md) | Deutsch | English international name |
| Español | [README](docs/readme/es.md) | Español | English international name |
| Português (europeu) | [README](docs/readme/pt.md) | Português | English international name |
| 日本語 | [README](docs/readme/ja.md) | 日本語 | English international name |
| 한국어 | [README](docs/readme/ko.md) | 한국어 | English international name |

- 八种语言各有独立的本地化封面、展示图、8 张键面样张与本语言 README；顶部的语言徽章可互相切换，并都链接回这份主文档。
- 城市名采用一致、无歧义的策略：中文界面显示中文名，其余六种语言显示离线表中已有的国际英文名；天气描述、设置标签、详情字段与时间格式均按目标语言显示。
- 设置页的 13 个常用城市按语言给出：简体中文是国内高频城市，繁體中文是港澳与国际城市，英、德、西、葡、日、韩各自给相关的国际城市。
- Studio 的八种默认语言均有官方命名的插件元数据文件（如 <code>de_DE.json</code>、<code>pt_PT.json</code>）；未支持的其他语言回退 English。

---

## 🚀 安装

### 途径一 · Ulanzi Community Store

待本版本上传并通过审核后，可在 Ulanzi Deck Studio 的插件市场搜索 **Yui Weather** 安装。商店文案与素材见 [resources/STORE-SUBMISSION.md](resources/STORE-SUBMISSION.md)。

### 途径二 · GitHub Release 手动安装

~~~bash
# 下载并解压最新发布包
ZIP=com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
curl -LO "https://github.com/CyberYui/Ulanzi-YuiWeather/releases/latest/download/$ZIP"

# Windows（Git Bash）
unzip -o "$ZIP" -d "$APPDATA/Ulanzi/UlanziDeck/Plugins/"
# macOS
unzip -o "$ZIP" -d "$HOME/Library/Application Support/Ulanzi/UlanziDeck/Plugins/"
~~~

也可以直接把 zip 解压到下面的插件目录，再完全退出并重新打开 Ulanzi Deck Studio：

| 系统 | 插件目录 |
|---|---|
| Windows | <code>%APPDATA%\Ulanzi\UlanziDeck\Plugins\</code> |
| macOS | <code>~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/</code> |

> 需要 **Windows 10+ / macOS 10.11+** 与 **Ulanzi Deck Studio ≥ 3.4.16**。更新插件时先完全退出 Studio，再替换插件目录。发布包只含运行时文件，不会覆盖你已有的 <code>settings.json</code> 与 <code>cache.json</code>（手动解压请保留原数据文件）。

---

## ⚙️ 设置项

选中一个天气键即可打开设置页：

| 项 | 可选值 | 默认 | 说明 |
|---|---|---|---|
| 城市 | 中文 / 拼音 / 首字母 / 英文别名搜索 | 北京（新键首次继承的默认值） | 搜索不到时可手工输入自定义城市；配置里存规范名，显示按界面语言 |
| 刷新间隔 | 5 / 10 / 15 / 30 / 60 分钟 | 15 分钟 | 每个键独立计时；间隔越短，网络与限流压力越大 |
| 温度单位 | °C / °F | °C | 自动换算，保留整数 |
| 显示城市 | 显示 / 隐藏 | 显示 | 隐藏时下行只显示天气；长短语仍自适应 |
| 键面背景 | 自动 / 纯色 / 关闭 | 自动 | 自动 = 按天气选暗色主题底图 |

设置改动立即生效并写回 <code>settings.json</code>，无需重启 Studio。

### 配置与缓存如何隔离

- <code>settings.json</code> 按 <code>uuid___key___actionid</code> 分键保存；旧版单一全局配置保留在 <code>legacy</code> 兜底，升级不会丢城市。只有真实值变化时才写盘。
- <code>cache.json</code> 为 v2：<code>{ version: 2, keys: { [ctx]: { city, savedAt, data } }, legacy? }</code>。快照只存与语言无关的数值、天气码、时区、白天 / 夜间标记与观测时间；每次绘制按当前界面语言重新生成天气短语、城市名与时间格式。
- 新键、重启、重新选中、切换语言、断线重连或休眠唤醒时，优先用该键自己的快照立即重画；快照是否过期由该键的 <code>refreshMin</code> 决定。真正需要联网时才请求，旧城市的晚到响应会被丢弃，不写入新城市缓存。
- 取数失败时只回退到该键自己的快照，并在详情里标注离线；失败按退避自动重试，恢复后清除标记并落盘。没有快照的新键显示「加载中 / 无数据」，绝不借用其他城市的天气。
- 旧版全局单份快照只借给城市匹配的键作初始缓存，不会套到别的城市。移除键时逐项清理它的定时器、退避、内存状态与缓存。

---

## 🛠️ 二次开发

### 目录结构

<details>
<summary><b>展开查看仓库布局</b></summary>

~~~text
Ulanzi-YuiWeather/
├── README.md                       # 中文主文档
├── docs/readme/                    # 另外七种语言 README（zh-HK / en / de / es / pt / ja / ko）
├── com.ulanzi.ulanzistudio.weather.ulanziPlugin/
│   ├── src/
│   │   ├── main.js                 # WebSocket、取数、单飞/退避、语言切换与唤醒重画
│   │   ├── cache.mjs               # v2 每键持久快照
│   │   ├── config.mjs              # 每键配置与 legacy 兼容
│   │   ├── render.mjs              # SVG 键面、图标、主题背景、长文案两行排版
│   │   ├── i18n.mjs                # 八语界面文案、WMO 天气短语、时间格式
│   │   ├── cities.mjs              # 352 城离线表（gen-city-index.mjs 生成）
│   │   └── backgrounds.mjs         # 主题底图数据（gen-backgrounds.mjs 生成）
│   ├── property-inspector/weather/ # inspector.html / inspector.js / city-index.js
│   ├── {en,zh_CN,zh_HK,de_DE,es_ES,pt_PT,ja_JP,ko_KR}.json   # Studio 本地化元数据
│   ├── assets/{icons,backgrounds}  # 插件图标与主题底图
│   ├── libs/                       # SDK 前端 UI 库
│   ├── test/                       # 纯逻辑、缓存、协议与多语言审计测试
│   ├── dist/app.js                 # esbuild 产物
│   └── *.mjs                       # build / gen-* / install
├── resources/
│   ├── cover.png / cover-2x1.png   # 八语拼贴的商店主视觉（2:1）
│   ├── banner-3x2.png              # 八语拼贴的主 Banner（3:2）
│   ├── readme/<lang>/              # 八种语言各自的 cover.png 与 showcase.png
│   ├── screenshots/<bcp47>/        # 每种语言 8 张键面样张（SVG + PNG）
│   └── STORE-SUBMISSION.md         # 商店提交流程与文案
├── scripts/package.mjs             # 按运行时白名单打 zip
├── store.json                      # Ulanzi 社区商店收录信息
└── .github/workflows/              # ci / verify / release
~~~

</details>

### 常用命令

~~~bash
npm install            # 安装开发依赖
npm run build          # 生成城市索引与底图，再打包 dist/app.js
npm test               # 全量自动测试（见下表）
npm run install:studio # 安装到真实 Ulanzi Deck Studio（保留原 settings/cache）
npm run install:sim    # 安装到 SDK 自带模拟器
npm run screenshots    # 生成 8 语 × 8 场景 = 64 张本地化 SVG 键面样张
npm run package        # 只把运行时文件打成 dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
~~~

| 测试套件 | 断言数 | 覆盖内容 |
|---|---:|---|
| <code>smoke.mjs</code> | 113 | 基础文案、WMO、时间、城市、键面 SVG、长短语自适应换行 |
| <code>config.mjs</code> | 40 | 分键配置、默认值、归一化、旧格式升级 |
| <code>cache.mjs</code> | 44 | v2 快照、legacy 迁移、键隔离、原子读写 |
| <code>verify-i18n.mjs</code> | 679 | 八语字典齐全、界面无错语种残留、8 份 Studio 元数据、常用城市可命中 |
| <code>verify-bundle.mjs</code> | 19 | 构建产物只含运行时必要内容 |
| <code>protocol.mjs</code> | 169 | 假 Studio + 假 Open-Meteo：八语热切、分键缓存、立即换城竞态、断网、退避、429、唤醒、重连、杀进程重启、clear |

> 样张生成只依赖 Node 写出 SVG；仓库同时提交了用 Chromium 栅格化的同名 PNG。需要重做 PNG 时用任意 SVG 渲染器输出到同目录。

### 约定

- **不要手改** <code>src/cities.mjs</code>、<code>src/backgrounds.mjs</code>、<code>property-inspector/weather/city-index.js</code> 与 <code>dist/app.js</code>；改生成器或源码后重新构建。
- 界面文案与 WMO 天气短语改 <code>src/i18n.mjs</code>：<code>zh_CN / zh_HK / en / de / es / pt / ja / ko</code> 八种都要补；<code>test/verify-i18n.mjs</code> 会查键位、合法文字系统与本地语言特征。
- 设置页文案改 <code>property-inspector/weather/inspector.js</code> 的 <code>S_EN / S_HK / S_CN / S_DE / S_ES / S_PT / S_JA / S_KO</code>，八份都要齐；常用城市表 <code>QUICK_BY_LANG</code> 也按八语维护，所有 chip 必须能命中离线表。
- 新增官方语言元数据时同时更新插件根目录 JSON、<code>install.mjs</code> 的 <code>FILES</code> 与 <code>scripts/package.mjs</code> 的 <code>RUNTIME_FILES</code>。
- 排版改动先跑 <code>test/smoke.mjs</code> 的 <code>layoutLabel</code> 断言，再渲染 <code>test/make-screenshots.mjs</code> 的各语长短语样张目检，不要靠把字号压小来塞进一行。
- 新增可见本地化资源时同步更新各语 README、商店文案与 <code>store.json</code>；不要只在中文或英文 README 放图。

<details>
<summary><b>插件 ↔ Studio 协议（给二次开发者）</b></summary>

插件是连到 Studio 的 WebSocket 服务：<code>node dist/app.js &lt;ws-ip&gt; &lt;ws-port&gt; &lt;lang&gt;</code>；连接成功后发送 <code>{"code":0,"cmd":"connected","uuid":"com.ulanzi.ulanzistudio.weather"}</code>。

| Studio → 插件 | 插件 → Studio |
|---|---|
| <code>add</code> / <code>setactive</code>：键上线或成为当前键；按该键配置与快照渲染，TTL 有效时不发请求 | <code>state</code>：<code>{statelist:[{uuid,key,type:1,actionid,data}]}</code>，<code>data</code> 是 <code>data:image/svg+xml;base64,...</code> |
| <code>run</code>：用户主动刷新；<code>paramfromapp</code> / <code>paramfromplugin</code>：配置同步，真实变化才写盘与重画，换城市会清旧退避并立即请求 | <code>paramfromplugin</code>：该键设置回读 |
| <code>getSettings</code>：设置页打开 | <code>didReceiveSettings</code>：该键配置；已有快照时立即补发详情 |
| <code>sendToPlugin</code>（<code>payload.action === "weatherDetail"</code>）可带 <code>lang</code>；同一 Studio 会话只切换一次全局语言，并把所有活跃键重画为新语言 | <code>sendToPropertyInspector</code>：<code>{payload:{weather, cfg, lang, tz}}</code>，只发给该键自己的设置页 |
| <code>clear</code>：键被移除，<code>param</code> 是数组，逐项清理 | — |
| <code>init</code> 与带 <code>code</code> 的回执：忽略 | — |

</details>

---

## ❓ 常见问题

<details>
<summary><b>切换 Studio 语言后，有些插件键面或详情暂时空白？</b></summary>

Studio 切换语言会请求重启；在部分版本上，它的自动重启存在竞态，新拉起的插件 worker 可能被旧进程的退出清理一并结束，表现为天气、货币等多个插件同时不显示。插件代码无法在进程被杀后自行恢复。请完全退出 Studio（确认托盘退出、任务管理器中没有 <code>UlanziDeck</code>）后手动重新打开；新版插件自身在 worker 存活时会立即按各键快照重画，不需要点键，也不会把别的城市套过来。此问题已整理给 Ulanzi 团队。

</details>

<details>
<summary><b>键面显示「无数据」或「加载中」</b></summary>

新键没有本键快照，首次取数需要网络；如果 Studio 没拉起天气插件进程或网络不可达 Open-Meteo，会停在占位。检查插件进程与网络，或在键上点一次刷新。插件不会借用其他城市的缓存来伪造数据。

</details>

<details>
<summary><b>设置页显示离线缓存</b></summary>

说明该键本次取数失败或有 429 冷却，但本地有旧快照，属正常降级。插件会按退避自动重试，成功后清除标记并更新时间。其他键的天气独立显示。

</details>

<details>
<summary><b>改了城市、单位或刷新间隔没变化</b></summary>

确认改的是当前选中的键，并完全退出、重新打开 Studio 以加载最新插件文件。正常运行时设置立即生效并只写该键配置。

</details>

<details>
<summary><b>键面字体和别的插件不一样 / 长短语换行了</b></summary>

键面只有 256×256，需要在有限空间保持可读。短文案单行 31px；放不下时优先自然断成「天气」「城市」两行，字号不低于约 20px，再不行才按单词折行。长文案下两行基线不同，属有意设计。

</details>

<details>
<summary><b>支持哪些语言？城市名为什么不全是当地文字？</b></summary>

Studio 八种默认语言全部支持。离线表保存中文规范名、拼音与英文国际别名，没有八国语言城市名表；中文界面显示中文，其他六种语言统一显示英文国际名，避免半译半拼。天气短语、界面字段、时间格式与舞台元数据均为八语本地化。

</details>

---

## 📄 许可证

[MIT](LICENSE) © 2026 Hirasawa_Yui
