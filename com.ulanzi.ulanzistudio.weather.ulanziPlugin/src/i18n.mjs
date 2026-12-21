// 多语表 + 语言归一 + 天气码短语 + 城市名/时间本地化
// 纯 ESM、无 node 依赖：既被主进程（经 esbuild 打进 dist/app.js）用，也被渲染层用。
//
// 收录 Ulanzi Studio 的八种界面语言：zh_CN / zh_HK / en / de / ja / pt / es / ko。
// 其它语言（fr/it/...）一律归一到 en —— 插件上架的是海外社区，
// 没翻译过的界面退回英文比退回中文合适。

const LANGS = ["zh_CN", "zh_HK", "en", "de", "ja", "pt", "es", "ko"];
export const LANGS_SUPPORTED = LANGS;

export function normalizeLang(raw) {
  const s = String(raw == null ? "" : raw).replace(/_/g, "-").trim().toLowerCase();
  if (!s) return "zh_CN";
  if (s === "zh" || s === "zh-cn" || s === "zh-hans" || s === "zh-sg") return "zh_CN";
  if (s === "zh-hk" || s === "zh-tw" || s === "zh-hant" || s === "zh-mo") return "zh_HK";
  if (s.indexOf("zh") === 0) return "zh_CN";
  const base = s.split("-")[0];
  if (LANGS.indexOf(base) >= 0) return base;
  return "en";
}

const T = {
  zh_CN: { offline: "离线", nodata: "无数据", loading: "加载中", updated: "更新", feels: "体感", unknown: "未知", live: "Open-Meteo" },
  en:    { offline: "OFFLINE", nodata: "NO DATA", loading: "LOADING", updated: "UPD", feels: "FEELS", unknown: "Unknown", live: "Open-Meteo" },
  zh_HK: { offline: "離線", nodata: "無資料", loading: "載入中", updated: "更新", feels: "體感", unknown: "未知", live: "Open-Meteo" },
  ja:    { offline: "オフライン", nodata: "データなし", loading: "読み込み中", updated: "更新", feels: "体感", unknown: "不明", live: "Open-Meteo" },
  ko:    { offline: "오프라인", nodata: "데이터 없음", loading: "불러오는 중", updated: "업데이트", feels: "체감", unknown: "알 수 없음", live: "Open-Meteo" },
  de:    { offline: "OFFLINE", nodata: "KEINE DATEN", loading: "LÄDT", updated: "AKTUALISIERT", feels: "GEFÜHLT", unknown: "Unbekannt", live: "Open-Meteo" },
  pt:    { offline: "SEM LIGAÇÃO", nodata: "SEM DADOS", loading: "A CARREGAR", updated: "ATUALIZADO", feels: "SENSAÇÃO", unknown: "Desconhecido", live: "Open-Meteo" },
  es:    { offline: "SIN CONEXIÓN", nodata: "SIN DATOS", loading: "CARGANDO", updated: "ACTUALIZADO", feels: "SENSACIÓN", unknown: "Desconocido", live: "Open-Meteo" }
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
  de: {
    0: "Klar", 1: "Meist klar", 2: "Teils wolkig", 3: "Bedeckt",
    45: "Nebel", 48: "Reifnebel",
    51: "Leichter Niesel", 53: "Nieselregen", 55: "Starker Niesel",
    56: "Gefrierender Niesel", 57: "Gefrierender Niesel",
    61: "Leichter Regen", 63: "Regen", 65: "Starker Regen",
    66: "Eisregen", 67: "Starker Eisregen",
    71: "Leichter Schnee", 73: "Schnee", 75: "Starker Schnee", 77: "Schneegriesel",
    80: "Leichte Schauer", 81: "Schauer", 82: "Heftige Schauer",
    85: "Schneeschauer", 86: "Starke Schneeschauer",
    95: "Gewitter", 96: "Gewitter mit Hagel", 99: "Gewitter mit Hagel"
  },
  pt: {
    0: "Limpo", 1: "Quase limpo", 2: "Parcialmente nublado", 3: "Encoberto",
    45: "Nevoeiro", 48: "Nevoeiro gelado",
    51: "Chuvisco fraco", 53: "Chuvisco", 55: "Chuvisco forte",
    56: "Chuvisco gelado", 57: "Chuvisco gelado",
    61: "Chuva fraca", 63: "Chuva", 65: "Chuva forte",
    66: "Chuva gelada", 67: "Chuva gelada",
    71: "Neve fraca", 73: "Neve", 75: "Neve forte", 77: "Grãos de neve",
    80: "Aguaceiros fracos", 81: "Aguaceiros", 82: "Aguaceiros fortes",
    85: "Aguaceiros de neve", 86: "Aguaceiros de neve fortes",
    95: "Trovoada", 96: "Trovoada com granizo", 99: "Trovoada forte com granizo"
  },
  es: {
    0: "Despejado", 1: "Casi despejado", 2: "Poco nublado", 3: "Nublado",
    45: "Niebla", 48: "Niebla helada",
    51: "Llovizna ligera", 53: "Llovizna", 55: "Llovizna densa",
    56: "Llovizna helada", 57: "Llovizna helada",
    61: "Lluvia ligera", 63: "Lluvia", 65: "Lluvia fuerte",
    66: "Lluvia helada", 67: "Lluvia helada",
    71: "Nieve ligera", 73: "Nieve", 75: "Nieve fuerte", 77: "Granos de nieve",
    80: "Chubascos ligeros", 81: "Chubascos", 82: "Chubascos fuertes",
    85: "Chubascos de nieve", 86: "Chubascos de nieve",
    95: "Tormenta", 96: "Tormenta con granizo", 99: "Tormenta con granizo"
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
// 中文界面用中文正式名；其余七种语言用 cities.mjs 的 al 首项国际通用名 ——
// 离线表只维护中文正式名与国际名称，不硬翻中文，也不会在日/韩/德/西/葡界面冒出简中字形。
// 注意 hit 必须带 al：cities.mjs 的 toLocation() 以前把 al 丢掉了，
// 结果所有走本地表的城市都退回中文名，英文界面键面照样是「西宁」。
const ZH = { zh_CN: 1, zh_HK: 1 };
export function cityName(hit, lang) {
  if (!hit) return "";
  if (!ZH[lang] && Array.isArray(hit.al) && hit.al.length) return hit.al[0];
  return hit.name || hit.n || "";
}

// 时间本地化：优先用接口返回的 timezone，没有就按语言给默认时区
const LOCALE = { en: "en-US", ja: "ja-JP", ko: "ko-KR", zh_HK: "zh-HK", zh_CN: "zh-CN", de: "de-DE", pt: "pt-PT", es: "es-ES" };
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
