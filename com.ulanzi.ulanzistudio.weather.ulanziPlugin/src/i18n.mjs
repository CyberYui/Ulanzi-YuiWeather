// 多语表 + 语言归一 + 天气码短语 + 城市名/时间本地化
// 纯 ESM、无 node 依赖：既被主进程（经 esbuild 打进 dist/app.js）用，也被渲染层用。
//
// 只收录四种写法：zh_CN / zh_HK / en / ja / ko。
// 其它语言（fr/de/es/...）一律归一到 en —— 插件上架的是海外社区，
// 没翻译过的界面退回英文比退回中文合适。

const LANGS = ["zh_CN", "zh_HK", "en", "ja", "ko"];
export const LANGS_SUPPORTED = LANGS;

export function normalizeLang(raw) {
  const s = String(raw == null ? "" : raw).replace(/_/g, "-").trim().toLowerCase();
  if (!s) return "zh_CN";
  if (s === "zh" || s === "zh-cn" || s === "zh-hans" || s === "zh-sg") return "zh_CN";
  if (s === "zh-hk" || s === "zh-tw" || s === "zh-hant" || s === "zh-mo") return "zh_HK";
  if (s.indexOf("zh") === 0) return "zh_CN";
  const base = s.split("-")[0];
  if (base === "en" || base === "ja" || base === "ko") return base;
  return "en";
}

const T = {
  zh_CN: { offline: "离线", nodata: "无数据", loading: "加载中", updated: "更新", feels: "体感", unknown: "未知", live: "Open-Meteo" },
  en:    { offline: "OFFLINE", nodata: "NO DATA", loading: "LOADING", updated: "UPD", feels: "FEELS", unknown: "Unknown", live: "Open-Meteo" },
  zh_HK: { offline: "離線", nodata: "無資料", loading: "載入中", updated: "更新", feels: "體感", unknown: "未知", live: "Open-Meteo" },
  ja:    { offline: "オフライン", nodata: "データなし", loading: "読み込み中", updated: "更新", feels: "体感", unknown: "不明", live: "Open-Meteo" },
  ko:    { offline: "오프라인", nodata: "데이터 없음", loading: "불러오는 중", updated: "업데이트", feels: "체감", unknown: "알 수 없음", live: "Open-Meteo" }
};

export function strings(lang) { return T[lang] || T.en; }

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
  },
  ja: {
    0: "晴れ", 1: "晴れ時々くもり", 2: "くもり", 3: "曇り",
    45: "霧", 48: "霧氷",
    51: "弱い霧雨", 53: "霧雨", 55: "強い霧雨",
    56: "凍結霧雨", 57: "強い凍結霧雨",
    61: "弱い雨", 63: "雨", 65: "強い雨",
    66: "凍雨", 67: "強い凍雨",
    71: "弱い雪", 73: "雪", 75: "強い雪", 77: "雪粒",
    80: "弱いにわか雨", 81: "にわか雨", 82: "激しいにわか雨",
    85: "弱いにわか雪", 86: "強いにわか雪",
    95: "雷雨", 96: "雷雨とひょう", 99: "激しい雷雨とひょう"
  },
  ko: {
    0: "맑음", 1: "대체로 맑음", 2: "구름 많음", 3: "흐림",
    45: "안개", 48: "빙안개",
    51: "약한 이슬비", 53: "이슬비", 55: "강한 이슬비",
    56: "어는 이슬비", 57: "강한 어는 이슬비",
    61: "약한 비", 63: "비", 65: "강한 비",
    66: "어는 비", 67: "강한 어는 비",
    71: "약한 눈", 73: "눈", 75: "강한 눈", 77: "눈알",
    80: "약한 소나기", 81: "소나기", 82: "강한 소나기",
    85: "약한 진눈깨비", 86: "강한 진눈깨비",
    95: "뇌우", 96: "뇌우와 우박", 99: "강한 뇌우와 우박"
  }
};

export function condText(code, lang) {
  const t = WMO[lang] || WMO.en;
  return t[code] || strings(lang).unknown;
}

// 城市名本地化。
// 中文界面用中文正式名；其余语言（含日/韩）用 cities.mjs 的 al 首项英文名 ——
// 表里没有日文名/韩文名，硬翻中文会让日文界面出现「北京」这类简中字形。
// 注意 hit 必须带 al：cities.mjs 的 toLocation() 以前把 al 丢掉了，
// 结果所有走本地表的城市都退回中文名，英文界面键面照样是「西宁」。
const ZH = { zh_CN: 1, zh_HK: 1 };
export function cityName(hit, lang) {
  if (!hit) return "";
  if (!ZH[lang] && Array.isArray(hit.al) && hit.al.length) return hit.al[0];
  return hit.name || hit.n || "";
}

// 时间本地化：优先用接口返回的 timezone，没有就按语言给默认时区
const LOCALE = { en: "en-US", ja: "ja-JP", ko: "ko-KR", zh_HK: "zh-HK", zh_CN: "zh-CN" };
export function fmtTime(iso, tz, lang) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "--";
    const zone = tz || (lang === "zh_CN" || lang === "zh_HK" ? "Asia/Shanghai" : "UTC");
    return d.toLocaleTimeString(LOCALE[lang] || "en-US", {
      hour12: false, hour: "2-digit", minute: "2-digit", timeZone: zone
    });
  } catch (e) {
    return "--";
  }
}
