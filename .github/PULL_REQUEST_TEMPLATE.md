## 改了什么

<!-- 一两句话说清楚这次改动的范围，不要只写 "fix bug" -->

## 为什么

<!-- 对应哪个 issue（Fixes #N），或者说明触发这次改动的现象 -->

## 怎么验证的

- [ ] `npm install`
- [ ] `npm run build`
- [ ] `node com.ulanzi.ulanzistudio.weather.ulanziPlugin/test/smoke.mjs`
- [ ] `node com.ulanzi.ulanzistudio.weather.ulanziPlugin/test/verify-i18n.mjs`
- [ ] `node com.ulanzi.ulanzistudio.weather.ulanziPlugin/test/verify-bundle.mjs`
- [ ] 在真实 Deck / 模拟器上看了一眼键面与设置页

## 版本号

- [ ] 改了功能 → manifest.json 的 Version 与两处 package.json 已同步
- [ ] 只是修文档 / 测试 → 版本号未动

## 注意

- 本仓库禁止提交任何密钥、token、个人地址（verify.yml 会扫）
- 插件坚持无 API key、不上报数据；新增外部请求前请先说明
