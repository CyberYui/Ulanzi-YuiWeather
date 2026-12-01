// 三语表 + 语言归一 + 天气码短语 + 城市名/时间本地化
// 纯 ESM、无 node 依赖：既被主进程（经 esbuild 打进 dist/app.js）用，也被渲染层用。

// Studio/模拟器传进来的语言串形态很多：zh_CN / zh-CN / zh-HK / zh-TW / en-US / en_GB ...
// 统一归一成 T 表里的键；认不出的原样返回，由 strings() 兜底。
export function normalizeLang(raw) {
  const s = String(raw == null ? "" : raw).replace(/_/g, "-").trim().toLowerCase();
  if (!s) return "zh_CN";
  if (s === "zh" || s === "zh-cn" || s === "zh-hans" || s === "zh-sg") return "zh_CN";
  if (s === "zh-hk" || s === "zh-tw" || s === "zh-hant" || s === "zh-mo") return "zh_HK";
  if (s.indexOf("zh") === 0) return "zh_CN";
  if (s === "en" || s.indexOf("en") === 0) return "en";
  return s;
}

const T = {
  zh_CN: { offline: "离线", nodata: "无数据", updated: "更新", feels: "体感", unknown: "未知", live: "Open-Meteo" },
  en:    { offline: "OFFLINE", nodata: "NO DATA", updated: "UPD", feels: "FEELS", unknown: "Unknown", live: "Open-Meteo" },
  zh_HK: { offline: "離線", nodata: "無資料", updated: "更新", feels: "體感", unknown: "未知", live: "Open-Meteo" }
};

export function strings(lang) { return T[lang] || T.zh_CN; }

const WMO = {
  zh_CN: {
    0: "晴", 1: "晴间多云", 2: "多云", 3: "阴",
    45: "雾", 48: "雾凇",
    51: "毛毛雨", 53: "毛毛雨", 55: "毛毛雨",
    56: "冻毛毛雨", 57: "冻毛毛雨",
    61: "小雨", 63: "中雨", 65: "大雨",
    66: "冻雨", 67: "冻雨",
    71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒",
    80: "阵雨", 81: "强阵雨", 82: "暴雨",
    85: "阵雪", 86: "阵雪",
    95: "雷阵雨", 96: "雷阵雨伴冰雹", 99: "雷阵雨伴冰雹"
  },
  en: {
    0: "Clear", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Rime fog",
    51: "Light drizzle", 53: "Drizzle", 55: "Dense drizzle",
    56: "Freezing drizzle", 57: "Freezing drizzle",
    61: "Light rain", 63: "Rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Freezing rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Light showers", 81: "Showers", 82: "Violent showers",
    85: "Snow showers", 86: "Snow showers",
    95: "Thunderstorm", 96: "Thunderstorm + hail", 99: "Thunderstorm + hail"
  },
  zh_HK: {
    0: "晴", 1: "晴間多雲", 2: "多雲", 3: "陰",
    45: "霧", 48: "霧凇",
    51: "毛毛雨", 53: "毛毛雨", 55: "毛毛雨",
    56: "凍毛毛雨", 57: "凍毛毛雨",
    61: "小雨", 63: "中雨", 65: "大雨",
    66: "凍雨", 67: "凍雨",
    71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒",
    80: "陣雨", 81: "強陣雨", 82: "暴雨",
    85: "陣雪", 86: "陣雪",
    95: "雷陣雨", 96: "雷陣雨伴冰雹", 99: "雷陣雨伴冰雹"
  }
};

export function condText(code, lang) {
  const t = WMO[lang] || WMO.zh_CN;
  return t[code] || strings(lang).unknown;
}

// 城市名本地化：英文走 cities.mjs 的 al（英文别名）首项，其它语言用中文正式名
export function cityName(hit, lang) {
  if (!hit) return "";
  if (lang === "en" && Array.isArray(hit.al) && hit.al.length) return hit.al[0];
  return hit.name || hit.n || "";
}

// 时间本地化：优先用接口返回的 timezone，没有就按语言给默认时区
export function fmtTime(iso, tz, lang) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "--";
    const locale = lang === "en" ? "en-US" : (lang === "zh_HK" ? "zh-HK" : "zh-CN");
    const zone = tz || (lang === "en" ? "UTC" : "Asia/Shanghai");
    return d.toLocaleTimeString(locale, {
      hour12: false, hour: "2-digit", minute: "2-digit", timeZone: zone
    });
  } catch (e) {
    return "--";
  }
}
