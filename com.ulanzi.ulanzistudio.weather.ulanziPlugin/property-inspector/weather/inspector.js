// 天气插件 · 设置页（Property Inspector）
// 职责：① 让用户改「显示城市」等少量配置  ② 展示主服务推来的天气详情
// 城市选择是自绘 combobox：真输入框（name="city"，SDK 的 getFormValue 照常取值）+ 浮层结果列表。
let ACTION_SETTING = {}
let form = ''
let CITY = []

// 用户常用城市（一行 chips，可点击）
const QUICK = ['西宁', '海东', '许昌', '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '重庆', '南京']

const L = (typeof Utils !== 'undefined' && Utils.getLanguage) ? Utils.getLanguage() : 'zh_CN'
const LANG = normalizeLang(L)
const EN = LANG === 'en'
const S = EN ? {
  city: 'City', unit: 'Unit', showCity: 'Show city on key', bg: 'Key background', refresh: 'Refresh interval',
  quick: 'Frequent', detail: 'Current weather', cond: 'Condition', temp: 'Temp', feels: 'Feels like',
  hi: 'High', lo: 'Low', hum: 'Humidity', place: 'Place', src: 'Source', wind: 'Wind', precip: 'Precip',
  updated: 'Updated', offline: 'offline cache', live: 'Open-Meteo',
  hintCity: 'Type a city name (Chinese, English or pinyin); leave empty to use the default.',
  hintRefresh: 'Data from Open-Meteo - free, no API key.',
  grpFrequent: 'FREQUENT', grpAll: 'ALL CITIES',
  empty: 'No match. Use a custom name and press Enter to look it up online.',
  emptyBtn: 'Use custom name',
  saved: 'Saved',
  bgAuto: 'Auto (follows weather)', bgPlain: 'Flat (no decoration)', bgOff: 'Off (solid #14161a)'
} : {
  city: '显示城市', unit: '温度单位', showCity: '在键面显示城市名', bg: '键面背景', refresh: '自动刷新间隔',
  quick: '常用城市', detail: '当前天气详情', cond: '天气', temp: '温度', feels: '体感',
  hi: '最高', lo: '最低', hum: '湿度', place: '城市', src: '数据来源', wind: '风速', precip: '降水',
  updated: '更新时间', offline: '离线缓存', live: 'Open-Meteo',
  hintCity: '输入城市名（中文 / 英文 / 拼音），留空则使用默认城市。',
  hintRefresh: '数据来自 Open-Meteo，免费、无需 API key。',
  grpFrequent: '常用', grpAll: '全部城市',
  empty: '没有匹配项。输入自定义名称并回车，可联网查询。',
  emptyBtn: '使用自定义名称',
  saved: '已保存',
  bgAuto: '自动（随天气变化）', bgPlain: '纯色（只留底色）', bgOff: '关闭（纯黑 #14161a）'
}

function t(id, txt) { const el = document.querySelector('#' + id); if (el) el.textContent = txt }

// —— 语言归一（与主进程 src/i18n.mjs 保持一致）——
function normalizeLang(raw) {
  const s = String(raw == null ? '' : raw).replace(/_/g, '-').trim().toLowerCase()
  if (!s) return 'zh_CN'
  if (s === 'zh' || s === 'zh-cn' || s === 'zh-hans' || s === 'zh-sg') return 'zh_CN'
  if (s === 'zh-hk' || s === 'zh-tw' || s === 'zh-hant' || s === 'zh-mo') return 'zh_HK'
  if (s.indexOf('zh') === 0) return 'zh_CN'
  if (s === 'en' || s.indexOf('en') === 0) return 'en'
  return s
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
    const locale = LANG === 'en' ? 'en-US' : (LANG === 'zh_HK' ? 'zh-HK' : 'zh-CN')
    return d.toLocaleTimeString(locale, {
      hour12: false, hour: '2-digit', minute: '2-digit', timeZone: tz || (LANG === 'en' ? 'UTC' : 'Asia/Shanghai')
    })
  } catch (e) { return '--' }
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
    grid.innerHTML = cell(S.cond, EN ? 'waiting for data' : '等待主服务数据', true, true)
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
    cell(S.place, w.city || '--', false),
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
  if (ci && ACTION_SETTING.city) {
    let label = ACTION_SETTING.city
    const rec = (CITY || []).find((c) => c && c.n === ACTION_SETTING.city)
    if (rec) label = EN ? ((rec.al && rec.al[0]) || rec.n) : rec.n
    ci.value = label
  }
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

function send() {
  const v = Utils.getFormValue(form)
  // 空城市 -> 交给主服务用默认值，避免把空串写进配置
  if (!v.city) delete v.city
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
  const qset = new Set(QUICK.filter((n) => hits.some((h) => h.n === n)))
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
  const d = document.createElement('div')
  d.className = 'opt'
  d.dataset.name = rec.n
  const al = (rec.al && rec.al.length) ? rec.al[0] : ''
  d.innerHTML = '<span>' + mark(rec.n, q) + '</span><span class="al">' + esc(al + (rec.a ? ' · ' + rec.a : '')) + '</span>'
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
  if (!name) return
  inputEl().value = name
  closePanel()
  send()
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
    b.textContent = name
    b.addEventListener('click', () => commit(name))
    box.appendChild(b)
  })
}

$UD.connect()

$UD.onConnected(() => {
  form = document.querySelector('#property-inspector')
  CITY = (typeof window !== 'undefined' && Array.isArray(window.CITY_INDEX)) ? window.CITY_INDEX.slice() : []
  document.querySelector('.uspi-wrapper').classList.remove('hidden')
  t('lb-city', S.city); t('lb-unit', S.unit); t('lb-showcity', S.showCity)
  t('lb-bg', S.bg); t('lb-refresh', S.refresh); t('lb-detail', S.detail)
  t('lb-quick', S.quick)
  t('hint-city', S.hintCity); t('hint-refresh', S.hintRefresh)

  const bg = document.querySelector('#bgMode')
  if (bg) {
    bg.options[0].textContent = S.bgAuto
    bg.options[1].textContent = S.bgPlain
    bg.options[2].textContent = S.bgOff
  }

  buildButtons('cities', QUICK)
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
  $UD.sendToPlugin({ action: 'weatherDetail' })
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
