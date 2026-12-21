// 天气插件 · 设置页（Property Inspector）
// 职责：① 让用户改「显示城市」等少量配置  ② 展示主服务推来的天气详情
// 城市选择是自绘 combobox：真输入框（name="city"，SDK 的 getFormValue 照常取值）+ 浮层结果列表。
let ACTION_SETTING = {}
let form = ''
let CITY = []

// 常用城市：按界面语言给不同的一行 chips。
// 插件上架的是海外社区，英文界面里摆一列国内小城没有意义；
// 中文界面留国内高频，繁体界面给港澳与国际。
const QUICK_BY_LANG = {
  zh_CN: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆', '天津', '苏州', '长沙'],
  zh_HK: ['香港', '台北', '东京', '首尔', '新加坡', '伦敦', '巴黎', '纽约', '悉尼', '洛杉矶', '多伦多', '曼谷', '迪拜'],
  en: ['New York', 'London', 'Tokyo', 'Paris', 'Singapore', 'Sydney', 'Los Angeles', 'San Francisco', 'Berlin', 'Toronto', 'Seoul', 'Hong Kong', 'Dubai'],
  // 日/韩界面没有对应的本地城市名数据，沿用英文写法（cityLabel 对非中文一律给英文名），
  // 至少不会在日文界面摆一排简中小城。
  ja: ['Tokyo', 'London', 'Paris', 'New York', 'Singapore', 'Seoul', 'Sydney', 'Los Angeles', 'San Francisco', 'Berlin', 'Toronto', 'Hong Kong', 'Dubai'],
  ko: ['Seoul', 'Tokyo', 'London', 'Paris', 'New York', 'Singapore', 'Sydney', 'Los Angeles', 'San Francisco', 'Berlin', 'Toronto', 'Hong Kong', 'Dubai'],
  // 德/西/葡界面同样按当地常见城市排序；城市表只存国际通用名称，cityLabel 统一用该名称显示。
  de: ['Berlin', 'Hamburg', 'Paris', 'London', 'Amsterdam', 'Madrid', 'Barcelona', 'New York', 'Tokyo', 'Singapore', 'Sydney', 'Toronto', 'Dubai'],
  pt: ['Lisbon', 'São Paulo', 'Rio de Janeiro', 'Madrid', 'Barcelona', 'Paris', 'Berlin', 'New York', 'Toronto', 'Tokyo', 'Sydney', 'Singapore', 'Dubai'],
  es: ['Madrid', 'Barcelona', 'Buenos Aires', 'Bogotá', 'Lima', 'Santiago', 'Rio de Janeiro', 'New York', 'Los Angeles', 'San Francisco', 'Paris', 'Berlin', 'Tokyo']
}
function quickCities() { return QUICK_BY_LANG[LANG] || QUICK_BY_LANG.zh_CN }

const L = (typeof Utils !== 'undefined' && Utils.getLanguage) ? Utils.getLanguage() : 'zh_CN'
const LANG = normalizeLang(L)
const S_EN = {
  title: 'Weather', city: 'City', unit: 'Unit', showCity: 'Show city on key', bg: 'Key background', refresh: 'Refresh interval',
  quick: 'Frequent', detail: 'Current weather', cond: 'Condition', temp: 'Temp', feels: 'Feels like',
  hi: 'High', lo: 'Low', hum: 'Humidity', place: 'Place', src: 'Source', wind: 'Wind', precip: 'Precip',
  updated: 'Updated', offline: 'offline cache', live: 'Open-Meteo',
  hintCity: 'Type a city name (Chinese, English or pinyin); leave empty to use the default.',
  hintRefresh: 'Data from Open-Meteo - free, no API key.',
  grpFrequent: 'FREQUENT', grpAll: 'ALL CITIES',
  empty: 'No match. Use a custom name and press Enter to look it up online.',
  emptyBtn: 'Use custom name',
  saved: 'Saved',
  bgAuto: 'Auto (follows weather)', bgPlain: 'Flat (no decoration)', bgOff: 'Off (solid #14161a)',
  unitC: 'Celsius °C', unitF: 'Fahrenheit °F', waiting: 'waiting for data',
  showOn: 'Show (weather · city)', showOff: 'Hide (weather only)',
  refreshN: (n) => 'Every ' + n + ' min'
};
const S_HK = {
  title: '天氣', city: '顯示城市', unit: '溫度單位', showCity: '在鍵面顯示城市', bg: '鍵面背景', refresh: '自動更新間隔',
  quick: '常用城市', detail: '目前天氣詳情', cond: '天氣', temp: '溫度', feels: '體感',
  hi: '最高', lo: '最低', hum: '濕度', place: '城市', src: '資料來源', wind: '風速', precip: '降水',
  updated: '更新時間', offline: '離線快取', live: 'Open-Meteo',
  hintCity: '輸入城市名稱（中文 / 英文 / 拼音），留空則使用預設城市。',
  hintRefresh: '資料來自 Open-Meteo，免費、無需 API key。',
  grpFrequent: '常用', grpAll: '全部城市',
  empty: '沒有相符項目。輸入自訂名稱並按 Enter，可連網查詢。',
  emptyBtn: '使用自訂名稱',
  saved: '已儲存',
  bgAuto: '自動（隨天氣變化）', bgPlain: '純色（只留底色）', bgOff: '關閉（純黑 #14161a）',
  unitC: '攝氏 °C', unitF: '華氏 °F', waiting: '等待主服務資料',
  showOn: '顯示（天氣 · 城市）', showOff: '隱藏（只顯示天氣）',
  refreshN: (n) => '每 ' + n + ' 分鐘'
};
const S_CN = {
  title: '天气', city: '显示城市', unit: '温度单位', showCity: '在键面显示城市名', bg: '键面背景', refresh: '自动刷新间隔',
  quick: '常用城市', detail: '当前天气详情', cond: '天气', temp: '温度', feels: '体感',
  hi: '最高', lo: '最低', hum: '湿度', place: '城市', src: '数据来源', wind: '风速', precip: '降水',
  updated: '更新时间', offline: '离线缓存', live: 'Open-Meteo',
  hintCity: '输入城市名（中文 / 英文 / 拼音），留空则使用默认城市。',
  hintRefresh: '数据来自 Open-Meteo，免费、无需 API key。',
  grpFrequent: '常用', grpAll: '全部城市',
  empty: '没有匹配项。输入自定义名称并回车，可联网查询。',
  emptyBtn: '使用自定义名称',
  saved: '已保存',
  bgAuto: '自动（随天气变化）', bgPlain: '纯色（只留底色）', bgOff: '关闭（纯黑 #14161a）',
  unitC: '摄氏度 °C', unitF: '华氏度 °F', waiting: '等待主服务数据',
  showOn: '显示（天气 · 城市）', showOff: '隐藏（只显示天气）',
  refreshN: (n) => '每 ' + n + ' 分钟'
};
const S_JA = {
  title: '天気', city: '都市', unit: '温度単位', showCity: 'キーに都市名を表示', bg: 'キー背景', refresh: '更新間隔',
  quick: 'よく使う都市', detail: '現在の天気', cond: '天気', temp: '気温', feels: '体感温度',
  hi: '最高', lo: '最低', hum: '湿度', place: '都市', src: 'データ提供', wind: '風速', precip: '降水',
  updated: '更新時刻', offline: 'オフラインキャッシュ', live: 'Open-Meteo',
  hintCity: '都市名を入力（中国語 / 英語 / ピンイン）。空欄なら既定の都市を使います。',
  hintRefresh: 'データ提供: Open-Meteo — 無料、API キー不要。',
  grpFrequent: 'よく使う', grpAll: 'すべての都市',
  empty: '一致する項目がありません。任意の名前を入力して Enter を押すとオンラインで検索します。',
  emptyBtn: 'この名前を使う',
  saved: '保存しました',
  bgAuto: '自動（天気に連動）', bgPlain: 'フラット（装飾なし）', bgOff: 'オフ（#14161a）',
  unitC: '摂氏 °C', unitF: '華氏 °F', waiting: 'データ待ち',
  showOn: '表示（天気 · 都市）', showOff: '非表示（天気のみ）',
  refreshN: (n) => n + ' 分ごと'
};
const S_KO = {
  title: '날씨', city: '도시', unit: '온도 단위', showCity: '키에 도시 표시', bg: '키 배경', refresh: '갱신 주기',
  quick: '자주 쓰는 도시', detail: '현재 날씨', cond: '날씨', temp: '기온', feels: '체감 온도',
  hi: '최고', lo: '최저', hum: '습도', place: '도시', src: '데이터 출처', wind: '풍속', precip: '강수',
  updated: '업데이트', offline: '오프라인 캐시', live: 'Open-Meteo',
  hintCity: '도시 이름을 입력하세요(중국어 / 영어 / 병음). 비우면 기본 도시를 사용합니다.',
  hintRefresh: '데이터 출처: Open-Meteo — 무료, API 키 불필요.',
  grpFrequent: '자주 쓰는', grpAll: '전체 도시',
  empty: '일치하는 항목이 없습니다. 원하는 이름을 입력하고 Enter를 누르면 온라인으로 검색합니다.',
  emptyBtn: '이 이름 사용',
  saved: '저장됨',
  bgAuto: '자동 (날씨에 따라)', bgPlain: '플랫 (장식 없음)', bgOff: '끄기 (#14161a)',
  unitC: '섭씨 °C', unitF: '화씨 °F', waiting: '데이터 대기 중',
  showOn: '표시 (날씨 · 도시)', showOff: '숨김 (날씨만)',
  refreshN: (n) => n + '분마다'
};
const S_DE = {
  title: 'Wetter', city: 'Stadt', unit: 'Einheit', showCity: 'Stadt auf der Taste anzeigen', bg: 'Tastenhintergrund', refresh: 'Aktualisierungsintervall',
  quick: 'Häufig verwendet', detail: 'Aktuelles Wetter', cond: 'Wetterlage', temp: 'Temperatur', feels: 'Gefühlt',
  hi: 'Höchstwert', lo: 'Tiefstwert', hum: 'Luftfeuchtigkeit', place: 'Ort', src: 'Quelle', wind: 'Wind', precip: 'Niederschlag',
  updated: 'Aktualisiert', offline: 'Offline-Cache', live: 'Open-Meteo',
  hintCity: 'Stadtnamen eingeben (Chinesisch, Englisch oder Pinyin); leer lassen für die Standardstadt.',
  hintRefresh: 'Daten von Open-Meteo – kostenlos, kein API-Schlüssel nötig.',
  grpFrequent: 'HÄUFIG VERWENDET', grpAll: 'ALLE STÄDTE',
  empty: 'Kein Treffer. Eigene Bezeichnung eingeben und Enter drücken, um online zu suchen.',
  emptyBtn: 'Eigenen Namen verwenden',
  saved: 'Gespeichert',
  bgAuto: 'Automatisch (passend zum Wetter)', bgPlain: 'Schlicht (ohne Verzierung)', bgOff: 'Aus (einfarbig #14161a)',
  unitC: 'Celsius °C', unitF: 'Fahrenheit °F', waiting: 'warte auf Daten',
  showOn: 'Anzeigen (Wetter · Stadt)', showOff: 'Ausblenden (nur Wetter)',
  refreshN: (n) => 'Alle ' + n + ' Min.'
};
const S_PT = {
  title: 'Meteorologia', city: 'Cidade', unit: 'Unidade', showCity: 'Mostrar a cidade na tecla', bg: 'Fundo da tecla', refresh: 'Intervalo de atualização',
  quick: 'Frequentes', detail: 'Tempo atual', cond: 'Condição', temp: 'Temperatura', feels: 'Sensação térmica',
  hi: 'Máxima', lo: 'Mínima', hum: 'Humidade', place: 'Local', src: 'Fonte', wind: 'Vento', precip: 'Precipitação',
  updated: 'Atualizado', offline: 'cache offline', live: 'Open-Meteo',
  hintCity: 'Introduza o nome da cidade (chinês, inglês ou pinyin); deixe vazio para usar a cidade predefinida.',
  hintRefresh: 'Dados da Open-Meteo — gratuitos, sem chave de API.',
  grpFrequent: 'FREQUENTES', grpAll: 'TODAS AS CIDADES',
  empty: 'Sem correspondência. Introduza um nome personalizado e prima Enter para o procurar online.',
  emptyBtn: 'Usar nome personalizado',
  saved: 'Guardado',
  bgAuto: 'Automático (segue o tempo)', bgPlain: 'Plano (sem decoração)', bgOff: 'Desligado (sólido #14161a)',
  unitC: 'Celsius °C', unitF: 'Fahrenheit °F', waiting: 'a aguardar dados',
  showOn: 'Mostrar (tempo · cidade)', showOff: 'Ocultar (apenas tempo)',
  refreshN: (n) => 'A cada ' + n + ' min'
};
const S_ES = {
  title: 'Tiempo', city: 'Ciudad', unit: 'Unidad', showCity: 'Mostrar ciudad en la tecla', bg: 'Fondo de la tecla', refresh: 'Intervalo de actualización',
  quick: 'Frecuentes', detail: 'Tiempo actual', cond: 'Condición', temp: 'Temperatura', feels: 'Sensación térmica',
  hi: 'Máxima', lo: 'Mínima', hum: 'Humedad', place: 'Lugar', src: 'Fuente', wind: 'Viento', precip: 'Precipitación',
  updated: 'Actualizado', offline: 'caché sin conexión', live: 'Open-Meteo',
  hintCity: 'Escribe una ciudad (chino, inglés o pinyin); déjalo vacío para usar la predeterminada.',
  hintRefresh: 'Datos de Open-Meteo: gratis y sin clave de API.',
  grpFrequent: 'FRECUENTES', grpAll: 'TODAS LAS CIUDADES',
  empty: 'Sin coincidencias. Escribe un nombre personalizado y pulsa Intro para buscarlo en línea.',
  emptyBtn: 'Usar nombre personalizado',
  saved: 'Guardado',
  bgAuto: 'Automático (según el tiempo)', bgPlain: 'Plano (sin decoración)', bgOff: 'Desactivado (sólido #14161a)',
  unitC: 'Celsius °C', unitF: 'Fahrenheit °F', waiting: 'esperando datos',
  showOn: 'Mostrar (tiempo · ciudad)', showOff: 'Ocultar (solo tiempo)',
  refreshN: (n) => 'Cada ' + n + ' min'
};
// 没收录的语言按英文走，别退回中文
const S = LANG === 'zh_CN' ? S_CN : LANG === 'zh_HK' ? S_HK : LANG === 'ja' ? S_JA : LANG === 'ko' ? S_KO
  : LANG === 'de' ? S_DE : LANG === 'pt' ? S_PT : LANG === 'es' ? S_ES : S_EN;

function t(id, txt) { const el = document.querySelector('#' + id); if (el) el.textContent = txt }

// 城市记录的主键是中文正式名（配置里也存这个），显示层再按界面语言换写法
function cityLabel(rec) {
  if (!rec) return ''
  // 中文界面用中文正式名；其余七种界面用国际通用名（离线表的英文别名）
  if (LANG !== 'zh_CN' && LANG !== 'zh_HK' && rec.al && rec.al[0]) return rec.al[0]
  return rec.n
}

// 输入框里可能是英文/拼音/中文，统一反查回记录
function resolveChip(name) {
  const q = String(name == null ? '' : name).trim().toLowerCase()
  if (!q) return null
  return (CITY || []).find((c) => {
    if (!c) return false
    if (String(c.n).toLowerCase() === q) return true
    if (String(c.py || '').replace(/\s+/g, '').toLowerCase() === q.replace(/\s+/g, '')) return true
    return (c.al || []).some((a) => String(a).toLowerCase() === q)
  }) || null
}

// 常用城市 chips 解析成正式名，英文界面的 'New York' 也能命中「纽约」
function quickNames() {
  return quickCities().map((n) => {
    const rec = resolveChip(n)
    return rec ? rec.n : null
  }).filter(Boolean)
}

// —— 语言归一（与主进程 src/i18n.mjs 保持一致）——
function normalizeLang(raw) {
  const s = String(raw == null ? '' : raw).replace(/_/g, '-').trim().toLowerCase()
  if (!s) return 'zh_CN'
  if (s === 'zh' || s === 'zh-cn' || s === 'zh-hans' || s === 'zh-sg') return 'zh_CN'
  if (s === 'zh-hk' || s === 'zh-tw' || s === 'zh-hant' || s === 'zh-mo') return 'zh_HK'
  if (s.indexOf('zh') === 0) return 'zh_CN'
  const base = s.split('-')[0]
  if (['en', 'de', 'ja', 'pt', 'es', 'ko'].indexOf(base) >= 0) return base
  return 'en'
}

function toUnit(c, unit) {
  if (c === null || c === undefined || isNaN(c)) return '--'
  return Math.round(unit === 'f' ? c * 9 / 5 + 32 : c) + (unit === 'f' ? '°F' : '°C')
}

// 时间本地化：跟随语言 + 接口返回的 timezone
function hhmm(iso, tz) {
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return '--'
    const locale = { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', zh_HK: 'zh-HK', zh_CN: 'zh-CN', de: 'de-DE', pt: 'pt-PT', es: 'es-ES' }[LANG] || 'en-US'
    const zone = tz || ((LANG === 'zh_CN' || LANG === 'zh_HK') ? 'Asia/Shanghai' : 'UTC')
    return d.toLocaleTimeString(locale, {
      hour12: false, hour: '2-digit', minute: '2-digit', timeZone: zone
    })
  } catch (e) { return '--' }
}

// 主服务推来的 w.city 可能是中文正式名（也可能是接口给的当地名）；
// 先反查回记录再按界面语言显示，反查不到就原样显示，不丢信息。
function placeLabel(city) {
  if (!city) return '--'
  const rec = resolveChip(city)
  return rec ? cityLabel(rec) : city
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]))
}

// k 与 v 都可能来自远端（Open-Meteo 的城市名）或用户输入，进 innerHTML 前必须转义，
// 否则城市名里带 <img src=x onerror=...> 就会在设置页里被执行。
function cell(k, v, wide, muted) {
  return '<div class="cell' + (wide ? ' wide' : '') + '"><div class="k">' + esc(k) + '</div>'
    + '<div class="v' + (muted ? ' muted' : '') + '">' + esc(v) + '</div></div>'
}

function renderDetail(payload) {
  const grid = document.querySelector('#detail-grid')
  const foot = document.querySelector('#detail-foot')
  if (!grid) return
  if (!payload || !payload.weather) {
    grid.innerHTML = cell(S.cond, S.waiting, true, true)
    foot.textContent = ''
    return
  }
  const w = payload.weather
  const cfg = payload.cfg || {}
  const tz = payload.tz || w.tz
  const unit = cfg.unit === 'f' ? 'f' : 'c'
  const rows = [
    cell(S.cond, w.cond || '--', true),
    cell(S.temp, toUnit(w.temp, unit), false),
    cell(S.feels, toUnit(w.feels, unit), false),
    cell(S.hi, toUnit(w.hi, unit), false),
    cell(S.lo, toUnit(w.lo, unit), false),
    cell(S.hum, (w.hum === null || w.hum === undefined) ? '--' : w.hum + '%', false),
    cell(S.wind, (w.wind === null || w.wind === undefined) ? '--' : Math.round(w.wind) + ' km/h', false),
    cell(S.precip, (w.precip === null || w.precip === undefined) ? '--' : String(Math.round(w.precip)) + ' mm', false),
    cell(S.place, placeLabel(w.city), false),
    cell(S.src, w.offline ? S.offline : S.live, false).replace('class="v"', 'class="v' + (w.offline ? ' warn' : '') + '"'),
    cell(S.updated, hhmm(w.at, tz) + (w.offline ? ' · ' + S.offline : ''), true, true)
  ]
  grid.innerHTML = rows.join('')
  foot.textContent = ''
}

function applyParam(p) {
  const q = Object.assign({}, p || {})
  // 下拉框的 value 是字符串，布尔/数字要归一，否则 select 会显示空白
  if ('showCity' in q) q.showCity = (q.showCity === true || q.showCity === 1 || q.showCity === '1') ? '1' : '0'
  if (q.refreshMin !== undefined && q.refreshMin !== null) q.refreshMin = String(q.refreshMin)
  if (q.bgMode !== undefined && q.bgMode !== null && !['auto', 'plain', 'off'].includes(String(q.bgMode))) delete q.bgMode
  ACTION_SETTING = q
  Utils.setFormValue(ACTION_SETTING, form)
  const bg = document.querySelector('#bgMode')
  if (bg && ACTION_SETTING.bgMode) bg.value = ACTION_SETTING.bgMode
  if (ACTION_SETTING.weather) renderDetail({ weather: ACTION_SETTING.weather, cfg: ACTION_SETTING.cfg, tz: ACTION_SETTING.tz })
  // 让 combobox 的输入框显示保存下来的城市（按当前语言显示，找不到则原样）
  const ci = document.querySelector('#city')
  const cityRec = ACTION_SETTING.city ? resolveChip(ACTION_SETTING.city) : null
  if (ci) ci.value = cityRec ? cityLabel(cityRec) : (ACTION_SETTING.city || '')
}

let savedTimer = null
function flashSaved() {
  const el = document.querySelector('#saved-tip')
  if (!el) return
  el.textContent = S.saved
  el.classList.add('show')
  if (savedTimer) clearTimeout(savedTimer)
  savedTimer = setTimeout(() => el.classList.remove('show'), 1400)
}

function send(fixedCity) {
  const v = Utils.getFormValue(form)
  // 空城市 -> 交给主服务用默认值，避免把空串写进配置
  if (!v.city) delete v.city
  // 显示层可能是英文，配置里一律存正式名，换语言时才不会丢
  else if (fixedCity) v.city = fixedCity
  else {
    const rec = resolveChip(String(v.city).trim())
    if (rec) v.city = rec.n
  }
  ACTION_SETTING = v
  $UD.sendParamFromPlugin(ACTION_SETTING)
  flashSaved()
}

// ---------------- 搜索式下拉 ----------------
function pyFull(rec) { return String(rec.py || '').replace(/\s+/g, '') }
function pyInitials(rec) { return String(rec.py || '').split(/\s+/).filter(Boolean).map((s) => s[0]).join('') }

function score(rec, q) {
  const n = rec.n || ''
  const als = (rec.al || []).map((s) => String(s).toLowerCase())
  if (n === q) return 100
  if (n.indexOf(q) === 0) return 90
  for (const a of als) if (a.indexOf(q) === 0) return 80
  const pf = pyFull(rec)
  if (pf.indexOf(q) === 0) return 70
  const ini = pyInitials(rec)
  if (ini === q) return 65
  if (n.indexOf(q) >= 0) return 50
  if (pf.indexOf(q) >= 0) return 40
  if (ini.indexOf(q) >= 0) return 30
  for (const a of als) if (a.indexOf(q) >= 0) return 20
  return -1
}

function search(q) {
  const query = String(q || '').trim().toLowerCase()
  if (!query) return []
  const hits = []
  for (const rec of CITY) {
    const s = score(rec, query)
    if (s >= 0) hits.push([s, rec])
  }
  hits.sort((a, b) => (b[0] - a[0]) || pyFull(a[1]).localeCompare(pyFull(b[1])))
  return hits.map((h) => h[1])
}

function mark(text, q) {
  const i = String(text).toLowerCase().indexOf(String(q).toLowerCase())
  if (i < 0 || !q) return esc(text)
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length))
}

let panelOpen = false
let activeIdx = -1
let lastHits = []

function panelEl() { return document.querySelector('#combo-panel') }
function inputEl() { return document.querySelector('#city') }

function renderPanel() {
  const panel = panelEl()
  if (!panel) return
  const q = inputEl().value.trim()
  const hits = search(q)
  lastHits = hits
  activeIdx = hits.length ? 0 : -1
  if (!panelOpen) { panel.hidden = true; inputEl().setAttribute('aria-expanded', 'false'); return }
  if (!hits.length) {
    panel.innerHTML = '<div class="empty">' + esc(S.empty) + '<button type="button" id="use-custom">' + esc(S.emptyBtn) + '</button></div>'
    panel.hidden = false
    inputEl().setAttribute('aria-expanded', 'true')
    const b = panel.querySelector('#use-custom')
    if (b) b.addEventListener('click', () => { commit(inputEl().value.trim()) })
    return
  }
  const frag = document.createDocumentFragment()
  const show = hits.slice(0, 50)
  const qset = new Set(quickNames().filter((cn) => hits.some((h) => h.n === cn)))
  if (qset.size) {
    const g = document.createElement('div'); g.className = 'grp'; g.textContent = S.grpFrequent; frag.appendChild(g)
    for (const rec of show.filter((r) => qset.has(r.n))) frag.appendChild(optEl(rec, q))
  }
  const g2 = document.createElement('div'); g2.className = 'grp'; g2.textContent = S.grpAll; frag.appendChild(g2)
  const rest = show.filter((r) => !qset.has(r.n))
  const slice = rest.slice(0, 49)
  for (const rec of slice) frag.appendChild(optEl(rec, q))
  if (rest.length > slice.length) {
    const more = document.createElement('div'); more.className = 'empty'
    more.textContent = '… +' + (rest.length - slice.length)
    frag.appendChild(more)
  }
  panel.innerHTML = ''
  panel.appendChild(frag)
  panel.hidden = false
  inputEl().setAttribute('aria-expanded', 'true')
  panel.querySelectorAll('.opt').forEach((el, i) => {
    el.addEventListener('mousedown', (ev) => { ev.preventDefault(); commit(el.dataset.name) })
  })
}

function optEl(rec, q) {
  // 主标签按界面语言给，副标签给另一种写法；写进配置的永远是 rec.n
  const main = cityLabel(rec)
  const sub = main === rec.n ? ((rec.al && rec.al[0]) || '') : rec.n
  const d = document.createElement('div')
  d.className = 'opt'
  d.dataset.name = main
  d.innerHTML = '<span>' + mark(main, q) + '</span>'
    + '<span class="al">' + esc(sub + (rec.a && sub !== rec.a ? ' · ' + rec.a : '')) + '</span>'
  return d
}

function openPanel() { if (!panelOpen) { panelOpen = true; renderPanel() } }
function closePanel() { panelOpen = false; renderPanel(); inputEl().setAttribute('aria-expanded', 'false') }

function moveActive(d) {
  if (!lastHits.length) return
  activeIdx = (activeIdx + d + lastHits.length) % lastHits.length
  const panel = panelEl()
  panel.querySelectorAll('.opt').forEach((el, i) => el.classList.toggle('on', i === activeIdx))
  const on = panel.querySelector('.opt.on')
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' })
}

function commit(name) {
  const raw = String(name == null ? '' : name).trim()
  if (!raw) return
  const rec = resolveChip(raw)
  inputEl().value = rec ? cityLabel(rec) : raw
  closePanel()
  send(rec ? rec.n : raw)
}

function buildCombo() {
  const input = inputEl()
  if (!input) return
  input.addEventListener('focus', () => { openPanel() })
  input.addEventListener('input', () => { panelOpen = true; renderPanel() })
  input.addEventListener('click', () => { openPanel() })
  input.addEventListener('blur', () => setTimeout(closePanel, 120))
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); if (!panelOpen) openPanel(); else moveActive(1) }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); moveActive(-1) }
    else if (ev.key === 'Enter') {
      ev.preventDefault()
      if (panelOpen && activeIdx >= 0 && lastHits[activeIdx]) commit(lastHits[activeIdx].n)
      else commit(input.value.trim())
    } else if (ev.key === 'Escape') { closePanel() }
  })
}

function buildButtons(boxId, names) {
  const box = document.querySelector('#' + boxId)
  if (!box) return
  names.forEach((name) => {
    const b = document.createElement('button')
    b.type = 'button'
    // 按钮文字按界面语言显示（英文界面显示 New York 而不是「纽约」），
    // 点下去仍然走正式名：commit 会反查回 rec.n 再写进配置。
    b.textContent = cityLabel(resolveChip(name) || { n: name })
    b.addEventListener('click', () => commit(name))
    box.appendChild(b)
  })
}

$UD.connect()

$UD.onConnected(() => {
  form = document.querySelector('#property-inspector')
  CITY = (typeof window !== 'undefined' && Array.isArray(window.CITY_INDEX)) ? window.CITY_INDEX.slice() : []
  document.title = S.title
  document.documentElement.lang = { en: 'en', ja: 'ja', ko: 'ko', de: 'de', pt: 'pt-PT', es: 'es', zh_HK: 'zh-Hant', zh_CN: 'zh-CN' }[LANG] || 'en'
  document.querySelector('.uspi-wrapper').classList.remove('hidden')
  t('lb-city', S.city); t('lb-unit', S.unit); t('lb-showcity', S.showCity)
  t('lb-bg', S.bg); t('lb-refresh', S.refresh); t('lb-detail', S.detail)
  t('lb-quick', S.quick)
  t('hint-city', S.hintCity); t('hint-refresh', S.hintRefresh)

  // 下拉里的文案原来只有背景那一组跟着语言走，单位/显示/间隔三组一直写死中文
  const bg = document.querySelector('#bgMode')
  if (bg) {
    bg.options[0].textContent = S.bgAuto
    bg.options[1].textContent = S.bgPlain
    bg.options[2].textContent = S.bgOff
  }
  const unit = document.querySelector('#unit')
  if (unit) {
    unit.options[0].textContent = S.unitC
    unit.options[1].textContent = S.unitF
  }
  const showCity = document.querySelector('#showCity')
  if (showCity) {
    showCity.options[0].textContent = S.showOn
    showCity.options[1].textContent = S.showOff
  }
  const refresh = document.querySelector('#refreshMin')
  if (refresh) {
    Array.from(refresh.options).forEach((o) => {
      const n = parseInt(o.value, 10)
      if (Number.isFinite(n)) o.textContent = S.refreshN(n)
    })
  }

  buildButtons('cities', quickNames())
  buildCombo()

  // 下拉：立即生效
  form.addEventListener('input', Utils.debounce((ev) => {
    if (ev && ev.target && ev.target.id === 'city') return
    send()
  }, 120))

  // 文本框：失焦/回车才提交，避免每个字母都打一次网络
  const cityEl = inputEl()
  cityEl.addEventListener('change', () => { if (!panelOpen) send() })

  // 主动拉一次已保存的配置
  $UD.getSettings()
  // 请主服务把当前天气详情推过来（模拟器/Studio 都会透传 sendToPlugin）
  $UD.sendToPlugin({ action: 'weatherDetail', lang: LANG })
})

$UD.onAdd((j) => { if (j && j.param) applyParam(j.param) })
$UD.onParamFromApp((j) => { if (j && j.param) applyParam(j.param) })
$UD.onDidReceiveSettings((j) => {
  if (j && j.settings) applyParam(j.settings)
  if (j && j.param) applyParam(j.param)
})
$UD.onSendToPropertyInspector((j) => {
  if (j && j.payload) renderDetail(j.payload)
})

// 界面语言在加载时由 Utils.getLanguage() 定下。Studio 切换语言会整个退出并重启，
// 设置页随之重建；不要在页面里自行 reload（重载循环会把设置页刷成空白）。
