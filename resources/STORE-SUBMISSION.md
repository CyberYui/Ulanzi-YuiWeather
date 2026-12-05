# UGC 创作工坊提交信息（v0.3.1）

站点：https://ugc.ulanzistudio.com/home/1 → 「Upload Works」→ /home/upload（需登录）

## 主文件（必填，.zip，≤50MB）

`dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip`（383,266 B / 37 文件）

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
- **Version number**：0.3.1（必须是 x.x.x）
- **Unique ID (UUID)**：com.ulanzi.ulanzistudio.weather（必须与 manifest 一致）
- **Additional link**：https://github.com/CyberYui/Ulanzi-YuiWeather
- **Supported languages**：简体中文、繁體中文、English
- **Supported devices**：Deck
- **Supported systems**：macOS 10.11 及以上、Windows 10 及以上

### Detailed introduction（站点支持 7 种语言，简中 + 英必填即可）

**简体中文**

> Yui Weather 把天气直接放到 Ulanzi Deck 的键面上：一行显示城市、温度与天气，无需打开任何应用。
>
> 数据来自 Open-Meteo（免费、无需 key），内置 352 个城市的离线经纬度表（中国 269 + 国际 83），设置页支持中文 / 拼音 / 英文 / 首字母搜索。取数失败时自动降级到本地缓存并在设置页标注，不会因为一次网络抖动就显示空白。
>
> - 完全离线可用：城市定位走内置表，不依赖地理编码服务
> - 自动缓存：成功取数后写 cache.json，断网时显示上一次结果
> - 限流保护：遇到 429 自动冷却 5 分钟
> - 三语键面：随系统在 简体中文 / 繁體中文 / English 之间切换
> - 天气主题背景：键面铺随天气变化的 256×256 暗色底图，夜间自动压暗
> - 设置页含风速、降水量、体感温度、最高 / 最低温

**English**

> Yui Weather puts the weather straight onto your Ulanzi Deck key face: city, temperature and condition on one line — no app needed.
>
> Data comes from Open-Meteo (free, no API key). A built-in offline table covers 352 cities (269 in China, 83 international), and the settings panel searches by Chinese name, pinyin, initials or alias. If a fetch fails it falls back to the local cache and says so, so one network hiccup never leaves a blank key.
>
> - Works fully offline for city lookup
> - Automatic cache (cache.json) for offline display
> - 429 cooldown protection (5 minutes)
> - Trilingual key face: 简体中文 / 繁體中文 / English
> - Weather-themed 256×256 key backgrounds, dimmed at night
> - Settings panel shows wind, precipitation, feels-like, high / low

## 提交后

状态流转：提交审核 → 审核中 → 已发布 / 未通过（可「重新提交审核」）。有疑问发 ustudioservice@ulanzi.com。
