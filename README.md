# Ulanzi-YuiWeather

Ulanzi Deck / Dial 天气插件 —— 免 API key，内置 **349 个城市**离线表，键面直接显示实时天气。

> 适用于 Ulanzi Studio 3.0.11+（JS 插件协议 V2.1.2）。作者：Hirasawa_Yui

---

## ✨ 特性

- **免 API key**：直接使用 [Open-Meteo](https://open-meteo.com) 免费接口。
- **349 城市离线表**（中国 268 + 国际 81）：城市名 → 经纬度在本地解析，**不依赖 geocoding 服务**。
- **强制 IPv4**：用 `node:https` 而非 `fetch()`，避开 Node 20 undici 在 IPv6 不可达时不回退的问题（这正是 Studio 里显示「无数据」的根因）。
- **离线缓存**：取数成功写 `cache.json`；网络异常时自动降级为上次缓存，并在设置页标注「离线缓存」。
- **限流保护**：遇到 429 进入 5 分钟冷却，冷却期内一律用缓存。
- **设置页**：13 个常用城市 + 13 个国际城市快捷按钮，输入框带 349 候选（中文/英文均可）。
- **时区自适应**：`timezone=auto`，国外城市（东京、伦敦…）的日期与昼夜正确。

---

## 📦 安装

### 方式一：本机 Ulanzi Studio（开发用）

```bash
npm install     # 或 npm ci
npm run build   # 生成 dist/app.js
node install.mjs
```

装完重启 Ulanzi Studio，把「Yui Weather」拖到键位上即可。

### 方式二：官方 SDK 模拟器

```bash
ULANZI_SIM_DIR=/path/to/UlanziDeckSimulator/plugins node install.mjs --sim
```

### 手动安装

把仓库根目录的 `manifest.json`、`package.json`、`zh_CN.json`、`en.json`、`settings.json`、`dist/`、`assets/`、`libs/`、`property-inspector/` 复制到：

| 平台 | 路径 |
| --- | --- |
| Windows | `%APPDATA%\Ulanzi\UlanziDeck\Plugins\com.ulanzi.ulanzistudio.weather.ulanziPlugin\` |
| macOS | `~/Library/Application Support/Ulanzi/UlanziDeck/Plugins/com.ulanzi.ulanzistudio.weather.ulanziPlugin/` |

---

## 🛠️ 开发

```bash
npm run build               # esbuild 打包 src/main.js -> dist/app.js
npm start                   # 本地直连模拟器 deck (127.0.0.1:39069)
node test/deck-check.cjs    # 连 deck 抓一次键面 SVG
```

`dist/app.js` 是构建产物，**不要直接改**；改 `src/` 后重新 `npm run build`。

### 目录结构

```text
Ulanzi-YuiWeather/
├── src/
│   ├── main.js       # 主服务：注册 action、取数、推送状态
│   ├── cities.mjs    # 349 城市离线表 + lookupCity()
│   └── render.mjs    # 键面 SVG 渲染
├── property-inspector/weather/   # 设置页
├── assets/icons/     # 图标
├── libs/             # SDK 公共库
├── dist/app.js       # 构建产物（gitignore）
├── build.mjs         # esbuild 打包脚本
├── install.mjs       # 安装到 Studio / 模拟器
└── manifest.json     # 插件清单
```

---

## 🌍 发行

插件 UUID 为 `com.ulanzi.ulanzistudio.weather`（身份标识，改名不改 UUID）。

- **Ulanzi 官方创作平台**（Ulanzi Workshop）：<https://ugc.ulanzistudio.com/> —— 官方审核后上架。
- **Ulanzi Community Store**（社区商店，第三方开源）：<https://github.com/narlei/ulanzicommunitystore> —— 提交仓库地址即可开 PR，合并后自动随 Release 更新。

打 tag 发 Release 即可：

```bash
git tag v0.2.0 && git push origin v0.2.0
```

---

## 📄 License

MIT © Hirasawa_Yui
