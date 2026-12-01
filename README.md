# Ulanzi-YuiWeather

Ulanzi Deck 天气插件 —— 免 API key，内置 **349 个城市**离线表，键面直接显示实时天气。

> 适用于 Ulanzi Studio 3.0.11+（JS 插件协议 V2.1.2）。作者：Hirasawa_Yui

[![Available on Ulanzi Community Store](https://raw.githubusercontent.com/narlei/ulanzicommunitystore/main/docs/badges/ulanzi-community-store.svg)](https://ulanzicommunitystore.narlei.com)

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
npm install          # 安装 esbuild / ws
npm run build        # 打包 src/main.js -> 插件文件夹/dist/app.js
npm run install:studio  # 装到本机 Ulanzi Studio
npm run install:sim  # 装到官方 SDK 模拟器（需自备，见下）
npm run package      # 打 dist/com.ulanzi.ulanzistudio.weather.ulanziPlugin.zip
```

`dist/app.js` 是构建产物，**不要直接改**；改 `src/` 后重新 `npm run build`。

本地模拟器（可选）：仓库不附带官方 SDK。需要时把 [UlanziDeckPlugin-SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK) 克隆到 `ulanzi_plugin_example/`，或设 `ULANZI_SIM_DIR` 指向模拟器的 `plugins` 目录。

### 目录结构

```text
Ulanzi-YuiWeather/
├── com.ulanzi.ulanzistudio.weather.ulanziPlugin/   # 插件本体（商店打包的就是它）
│   ├── src/
│   │   ├── main.js       # 主服务：注册 action、取数、推送状态
│   │   ├── cities.mjs    # 349 城市离线表 + lookupCity()
│   │   └── render.mjs    # 键面 SVG 渲染
│   ├── property-inspector/weather/   # 设置页
│   ├── assets/icons/     # 图标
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
git add -A && git commit -m "..."
git push
git tag v0.2.0 && git push origin v0.2.0
```

---

## 📄 License

MIT © Hirasawa_Yui