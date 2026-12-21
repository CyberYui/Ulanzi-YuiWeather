# UGC 创作工坊提交信息（v0.3.2）

站点：https://ugc.ulanzistudio.com/home/1 → 「Upload Works」→ /home/upload（需登录）

## 主文件（必填，.zip，≤50MB）

`dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip`（以重新打包后的实际大小与文件数为准）

- 解压后第一层必须是 `.ulanziPlugin` 文件夹 → 本包第一层即 `com.ulanzi.ulanzistudio.weather.ulanziPlugin/`
- 上传后站点会解析 manifest 并预填 Name / Version / UUID / Description
- 包内只含运行所需文件：`manifest.json`、`package.json`、`settings.json`（默认城市）、`dist/app.js`、`libs/`、`assets/`、`property-inspector/`、`en.json`、`zh_CN.json`
- **不含** `cache.json`、`src/`、`test/`、`build.mjs`、`gen-*.mjs`、`install.mjs`

## 素材（比例不对会被拒）

| 字段 | 文件 | 实际比例 |
|---|---|---|
| 封面图（必填） | `resources/cover-2x1.png` | 1440×720 = **2:1** |
| 插件 Banner（至少 1 张） | `resources/banner-3x2.png` | 1440×960 = **3:2** |
| 插件 Icon | `assets/icons/pluginIcon.png` | 144×144 = 1:1 |
| 详情截图（选填） | `resources/screenshots/keyface-*.png` | 256×256，8 张 |

## 表单字段（可直接照抄）

- **Name**：Yui Weather
- **Author**：Hirasawa_Yui
- **Summary**：免 API key 的 Ulanzi Deck 天气插件，键面直接显示城市 / 温度 / 天气
- **Category**：Tools
- **Version number**：0.3.2（必须是 x.x.x）
- **Unique ID (UUID)**：com.ulanzi.ulanzistudio.weather（必须与 manifest 一致）
- **Additional link**：https://github.com/CyberYui/Ulanzi-YuiWeather
- **Supported languages**：简体中文、繁體中文、English、日本語、한국어
- **Supported devices**：Deck
- **Supported systems**：macOS 10.11 及以上、Windows 10 及以上

### Detailed introduction（站点支持 7 种语言，简中 + 英必填即可）

**简体中文**

> Yui Weather 把天气直接放到 Ulanzi Deck 的键面上：一行显示城市、温度与天气，无需打开任何应用。
>
> 数据来自 Open-Meteo（免费、无需 key），内置 352 个城市的离线经纬度表（中国 269 + 国际 83），设置页支持中文 / 拼音 / 英文 / 首字母搜索。每个键成功取数后把自己的城市快照计入本地缓存；取数失败、限流或系统睡眠唤醒时，自动用该键自己的缓存显示并在设置页标注，不会因为一次网络抖动就空白，也不会把别的城市天气套到这个键。
>
> - 完全离线可用：城市定位走内置表，不依赖地理编码服务
> - 每键独立缓存：成功取数后按按键写 cache.json，重启、切换语言或唤醒立刻显示自己的快照；断网只回退自己的数据
> - 限流保护：遇到 429 自动冷却 5 分钟，失败按退避间隔重试，恢复后自动刷新
> - 五语键面：简体中文 / 繁體中文 / English / 日本語 / 한국어，设置页同步切换
> - 天气主题背景：键面铺随天气变化的 256×256 暗色底图，夜间自动压暗
> - 设置页含风速、降水量、体感温度与湿度

**English**

> Yui Weather puts the weather straight onto your Ulanzi Deck key face: city, temperature and condition on one line — no app needed.
>
> Data comes from Open-Meteo (free, no API key). A built-in offline table covers 352 cities (269 in China, 83 international), and the settings panel searches by Chinese name, pinyin, initials or alias. Each key keeps its own persistent snapshot of the city it last fetched successfully. On a failed fetch, rate limit, or after system sleep/wake, that key falls back to its own cache and says so — never to another city's weather.
>
> - Works fully offline for city lookup
> - Per-key persistent cache (cache.json): each key repaints its own snapshot immediately on restart, language switch or wake, then refreshes in the background
> - Rate-limit protection: backs off after failures, honors Retry-After on 429, and recovers automatically
> - Five-language key face and settings: 简体中文 / 繁體中文 / English / 日本語 / 한국어
> - Weather-themed 256×256 key backgrounds, dimmed at night
> - Settings panel shows wind, precipitation, feels-like and humidity

## 提交后

状态流转：提交审核 → 审核中 → 已发布 / 未通过（可「重新提交审核」）。有疑问发 ustudioservice@ulanzi.com。
