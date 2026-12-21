// 测试专用预加载：把插件的 https 请求转到本机假 Open-Meteo，并在指定时刻制造一次事件循环停顿（模拟睡眠唤醒）。
// 仅由 test/protocol.mjs 通过 node -r 引入，不参与打包，不影响生产。
const https = require('node:https');
const http = require('node:http');
const fs = require('node:fs');
const orig = https.request;
https.request = function patched(options, callback) {
  if (options && typeof options === 'object' && process.env.YUI_WEATHER_MOCK_PORT &&
      (options.host === 'api.open-meteo.com' || options.host === 'geocoding-api.open-meteo.com')) {
    const target = Object.assign({}, options, {
      protocol: 'http:', hostname: '127.0.0.1', host: '127.0.0.1',
      port: Number(process.env.YUI_WEATHER_MOCK_PORT),
      path: '/__mock/' + options.host + options.path
    });
    return http.request(target, callback);
  }
  return orig.apply(this, arguments);
};
const stallFile = process.env.YUI_WEATHER_TEST_STALL_FILE;
if (stallFile) {
  const ms = Number(process.env.YUI_WEATHER_TEST_STALL_MS) || 450;
  setInterval(() => {
    if (!fs.existsSync(stallFile)) return;
    try { fs.unlinkSync(stallFile); } catch (e) { return; }
    const end = Date.now() + ms;
    while (Date.now() < end) { /* 故意堵住事件循环，模拟系统睡眠期间定时器停摆 */ }
  }, 15);
}
