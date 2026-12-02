# Ulanzi-YuiWeather

Ulanzi Deck 天气插件 —— 免 API key，内置 **352 个城市**离线表，键面直接显示实时天气。

> 适用于 Ulanzi Studio 3.0.11+（JS 插件协议 V2.1.2）。作者：Hirasawa_Yui

[![Available on Ulanzi Community Store](https://raw.githubusercontent.com/narlei/ulanzicommunitystore/main/docs/badges/ulanzi-community-store.svg)](https://ulanzicommunitystore.narlei.com)

---

## ✨ 特性

- **免 API key**：直接使用 [Open-Meteo](https://open-meteo.com) 免费接口。
- **352 城市离线表**（中国 269 + 国际 83）：城市名 → 经纬度在本地解析，**不依赖 geocoding 服务**。
- **搜索式城市选择**：设置页输入框支持 **中文 / 全拼 / 首字母 / 英文** 混合搜索（如 `qd`、`chongqing`、`xian`、`东京` 都能命中），带高亮与键盘 ↑↓/Enter 操作。
- **三语键面**：随系统语言在 **简体中文 / 繁體中文 / English** 之间切换（天气描述、城市名、时间格式一起变）。
- **天气主题背景**：键面铺一张随天气现象变化的 **256×256 暗色底图**（晴 / 多云 / 阴 / 雾 / 雨 / 雪 / 雷雨 各一张），夜间自动压暗一档，白字始终可读；可在设置页切「自动 / 纯色 / 关闭」。
- **底图可换**：源图在 `assets/backgrounds/bg-<kind>.jpg`，改图后跑 `node gen-backgrounds.mjs` 重新生成 `src/backgrounds.mjs`（base64），无需改代码。
- **强制 IPv4**：用 `node:https` 而非 `fetch()`，避开 Node 20 undici 在 IPv6 不可达时不回退的问题（这正是 Studio 里显示「无数据」的根因）。
- **离线缓存**：取数成功写 `cache.json`；网络异常时自动降级为上次缓存，并在设置页标注「离线缓存」。
- **限流保护**：遇到 429 进入 5 分钟冷却，冷却期内一律用缓存。
- **设置页**：13 个常用城市快捷按钮 + 搜索框 + 温度单位 / 显示城市 / 背景 / 刷新间隔，并展示天气详情（含风速与降水）。
- **时区自适应**：`timezone=auto`，国外城市（东京、伦敦…）的日期与昼夜正确。

---

## 📦 安装

### 从 Ulanzi Community Store（推荐）

打开 [Community Store](https://ulanzicommunitystore.narlei.com) 搜 **Yui Weather**，一键安装。

### 手动安装

从 [Releases](https://github.com/CyberYui/Ulanzi-YuiWeather/releases) 下载 `com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip`，解压后把整个文件夹放到：

| 平台 | 路径 |
| --- | --- |
| Windows | `%APPDATA%\Ulanzi\UlanziDeck\Plugins\` |
| macOS | `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/` |

装完重启 Ulanzi Studio，把「Yui Weather」拖到键位上即可。

---

## 🛠️ 开发

```bash
npm install             # 安装 esbuild / ws
npm run build           # 生成城市索引 + 打包 src/main.js -> 插件文件夹/dist/app.js
npm test                # 跑 smoke / deck 测试
npm run install:studio  # 装到本机 Ulanzi Studio
npm run install:sim     # 装到官方 SDK 模拟器（需自备，见下）
npm run package         # 打 dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
```

`dist/app.js`、`property-inspector/weather/city-index.js` 与 `src/backgrounds.mjs` 都是构建产物，**不要直接改**；改 `src/`（或换底图）后重新 `npm run build`（`prebuild` 会自动重新生成城市索引与底图模块）。

本地模拟器（可选）：仓库不附带官方 SDK。需要时把 [UlanziDeckPlugin-SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK) 克隆到 `ulanzi_plugin_example/`，或设 `ULANZI_SIM_DIR` 指向模拟器的 `plugins` 目录。

### 目录结构

```text
Ulanzi-YuiWeather/
├── com.ulanzi.ulanzistudio.weather.ulanziPlugin/   # 插件本体（商店打包的就是它）
│   ├── src/
│   │   ├── main.js       # 主服务：注册 action、取数、推送状态
│   │   ├── cities.mjs    # 352 城市离线表（含拼音）+ lookupCity()
│   │   ├── i18n.mjs      # 三语字符串 / 语言归一 / 城市名与时间本地化
│   │   ├── render.mjs    # 键面 SVG 渲染（图标 / 温度 / 城市）
│   │   └── backgrounds.mjs # 由 gen-backgrounds.mjs 生成的底图（base64，gitignore）
│   ├── property-inspector/weather/   # 设置页（自绘搜索下拉）
│   ├── gen-city-index.mjs# 由 cities.mjs 生成设置页用的城市索引
│   ├── gen-backgrounds.mjs# 由 assets/backgrounds/*.jpg 生成 src/backgrounds.mjs
│   ├── test/             # smoke.mjs / deck-check.cjs
│   ├── assets/icons/     # 图标
│   ├── assets/backgrounds/# 7 张天气底图源图（256×256 JPG）
│   ├── libs/             # SDK 公共库
│   ├── dist/app.js       # 构建产物（gitignore）
│   ├── build.mjs         # esbuild 打包脚本
│   ├── install.mjs       # 安装到 Studio / 模拟器
│   └── manifest.json     # 插件清单
├── scripts/package.mjs   # 本地打 zip
├── resources/cover.png   # 商店封面
├── store.json            # 商店元数据（封面 / 标签 / 长描述）
└── .github/workflows/release.yml   # 推 tag 自动发 Release + zip
```

---

## 🌍 发行

插件 UUID 为 `com.ulanzi.ulanzistudio.weather`（身份标识，改名不改 UUID）。

- **Ulanzi Community Store**（第三方开源社区商店）：<https://ulanzicommunitystore.narlei.com> —— 提交仓库地址即可，合并后每次 Release 自动成为更新。
- **Ulanzi 官方创作平台**（Ulanzi Workshop）：<https://ugc.ulanzistudio.com/> —— 官方审核后上架。

发版流程（release workflow 自动打包 zip 并建 Release）：

```bash
npm run build
npm test
git add -A && git commit -m "..."
git push
git tag v0.3.0 && git push origin v0.3.0
```

---

## 📄 License

MIT © Hirasawa_Yui
