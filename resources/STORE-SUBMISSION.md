# UGC 创作工坊提交信息（v0.4.0）

站点：https://ugc.ulanzistudio.com/home/1 → 「Upload Works」→ /home/upload（需登录）
本文件是待上传用的表单底稿；实际提交前先确认打包产物与截图都已人工审阅。

## 主文件（必填，.zip，≤50MB）

<code>dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip</code>（以 \`npm run package\` 的实际输出为准）

- 解压后第一层必须是 <code>com.ulanzi.ulanzistudio.weather.ulanziPlugin/</code> 文件夹。
- 站点解析 <code>manifest.json</code> 后预填 Name / Version / UUID / Description。
- 包内只含运行时白名单：<code>manifest.json</code>、<code>package.json</code>、<code>settings.json</code>（全新安装的默认配置）、<code>dist/app.js</code>、<code>assets/</code>、<code>libs/</code>、<code>property-inspector/</code>，以及八份 Studio 元数据 <code>en.json</code>、<code>zh_CN.json</code>、<code>zh_HK.json</code>、<code>de_DE.json</code>、<code>es_ES.json</code>、<code>pt_PT.json</code>、<code>ja_JP.json</code>、<code>ko_KR.json</code>。
- **不含**用户数据 <code>cache.json</code>，也不含 <code>src/</code>、<code>test/</code>、<code>build.mjs</code>、<code>gen-*.mjs</code>、<code>install.mjs</code>、<code>node_modules/</code> 或 source map。

## 素材（比例不对会被拒）

| 字段 | 文件 | 规格 | 说明 |
|---|---|---|---|
| 封面图（必填） | <code>resources/cover-2x1.png</code> | 1440×720 = **2:1** | 全局封面：深空蓝、暖金强调色、真实键面拼贴；<code>resources/cover.png</code> 是同字节副本 |
| 插件 Banner | <code>resources/banner-3x2.png</code> | 1440×960 = **3:2** | 全局介绍：八语、逐键缓存、离线可读 |
| 插件 Icon | <code>assets/icons/pluginIcon.png</code> | 144×144 = 1:1 | 既有图标 |
| 详情/展示图 | <code>resources/readme/&lt;code&gt;/showcase.png</code> | 1440×960，8 张 | 八种语言各一张，1440×960 六块天气键面；可用于多语言商品详情 |
| 本地化封面 | <code>resources/readme/&lt;code&gt;/cover.png</code> | 1440×720，8 张 | 八种语言各一张，与 README 对应 |
| 键面样张 | <code>resources/screenshots/&lt;code&gt;/&lt;scene&gt;.png</code> | 256×256，64 张 | 8 语 × 8 场景，均由插件真实渲染层生成 |

语言代码：<code>zh-CN</code>、<code>zh-HK</code>、<code>en</code>、<code>de</code>、<code>es</code>、<code>pt</code>、<code>ja</code>、<code>ko</code>。场景：<code>sunny</code>、<code>partly</code>、<code>rain</code>、<code>snow</code>、<code>storm</code>、<code>cloudy</code>、<code>offline</code>、<code>nodata</code>；每语目录内另有同名 SVG 源。样张的温度与天气是演示数据，不是实时读数。若商店详情只能放一组图，推荐用八语 <code>showcase.png</code> 或挑其中四张；不要只放中文、英文两套。

## 表单字段（可直接照抄）

- **Name**：Yui Weather
- **Author**：Hirasawa_Yui
- **Summary**：免 API key 的 Ulanzi Deck 天气插件，键面直显城市、温度与天气；八语、逐键快照缓存
- **Category**：Tools
- **Version number**：0.4.0（必须是 x.x.x）
- **Unique ID (UUID)**：com.ulanzi.ulanzistudio.weather（必须与 manifest 一致）
- **Additional link**：https://github.com/CyberYui/Ulanzi-YuiWeather
- **Supported languages**：简体中文、繁體中文、English、Deutsch、Español、Português、日本語、한국어
- **Supported devices**：Deck
- **Supported systems**：Windows 10 及以上、macOS 10.11 及以上（Studio 推荐 3.4.16+）

## Detailed introduction

下表是可直接粘贴的详介。插件根目录的八份元数据 JSON 另有对应语言的 Name / Overview / Description / Action；商店表单若只提供部分语言栏，中文、英文必填，其余按后台实际提供的栏位选择。

### 简体中文（zh_CN）

> Yui Weather 把天气直接放到 Ulanzi Deck 的键面上：图标、温度、天气与城市一眼可读，无需打开任何应用。
>
> 数据来自 Open-Meteo（免费、无需 API key），内置 352 个城市的离线经纬度表（中国 269 + 国际 83），设置页支持中文、拼音、英文、首字母与别名搜索。每个键保存自己的设置和独立快照：成功取数后按按键写入 cache.json（v2），重启、切换语言、断线重连或睡眠唤醒时先显示本键的快照，再按本键的刷新间隔更新；失败、限流或唤醒后只回退自己的缓存并在设置页标注，不会把别的城市天气套到这个键。
>
> - 八种界面语言：简体中文 / 繁體中文 / English / Deutsch / Español / Português / 日本語 / 한국어；键面天气、城市名、设置页、推荐城市与时刻格式随 Studio 语言切换
> - 两行键面：天气主题 256×256 底图，夜间自动压暗；长天气短语在可读字号下自然折成两行
> - 设置页显示体感温度、湿度、风速、降水量与更新时间；支持 °C / °F 与 5–60 分钟刷新间隔
> - 请求去重与省电：新鲜缓存不联网，同城多键共享请求，失败按退避重试，HTTP 429 遵守 Retry-After
> - 移除键时清理对应的定时器、重试与缓存；无数据时显示明确占位，不借用别城天气

### English（en）

> Yui Weather puts the weather straight onto every Ulanzi Deck key: condition icon, temperature, sky and city at a glance, with no app to open.
>
> Current conditions come from Open-Meteo (free, no API key). A built-in offline table covers 352 cities (269 in China, 83 international), with Chinese name, pinyin, initials and alias search. Every key owns its city, refresh interval, unit, label and background. After each successful fetch its language-neutral snapshot is persisted per key in cache.json (v2). On restart, language switch, reconnect or wake from sleep the key paints its own snapshot first and refreshes on its own schedule. A failed fetch or rate limit falls back only to that key's cache and marks it offline — never to another city's weather.
>
> - Eight Studio languages: 简体中文, 繁體中文, English, Deutsch, Español, Português, 日本語, 한국어 — key labels, condition phrases, settings, suggestions and time formats follow Studio
> - Two-line weather keys with weather-themed 256×256 backgrounds, dimmed at night; long condition phrases wrap naturally at a readable size
> - Detail panel with feels-like temperature, humidity, wind, precipitation, source and update time; °C / °F and 5–60 minute intervals
> - Quiet by design: fresh cache avoids requests, keys for the same city coalesce, failures back off exponentially, HTTP 429 respects Retry-After
> - Clean removal of timers, retries and cache; a new key without data shows an explicit placeholder instead of borrowing another city

## 提交前检查

- [ ] 人工审阅八份 README、八语本地化图片、封面、Banner 与商店文案。
- [ ] 更新本文件顶部的版本/路径，保持与打包产物一致。
- [ ] 先完成 GitHub push / release 与 CI 调整；本仓库当前阶段不自动执行这些操作。
- [ ] 上传 zip 后核对后台解析的版本 0.4.0、UUID 与八份元数据；提交审核后，在微信群反馈中写明 GitHub 与社区待审核包已上传。
