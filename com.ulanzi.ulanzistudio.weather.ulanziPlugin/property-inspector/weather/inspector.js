// 天气插件 · 设置页（Property Inspector）
// 职责：① 让用户改「显示城市」等少量配置  ② 展示主服务推来的天气详情
let ACTION_SETTING = {}
let form = ''

// 用户常用城市（一键选择）
const QUICK = ['西宁', '海东', '许昌', '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '重庆', '南京']
// 国外/港澳台城市（一键选择）
const INTL = ['东京', '伦敦', '纽约', '巴黎', '首尔', '新加坡', '曼谷', '悉尼', '洛杉矶', '温哥华', '香港', '澳门', '台北']
// 全部离线支持的城市（输入框下拉候选，与 src/cities.mjs 一致）
const ALL = [  "三亚",
  "上海",
  "东京",
  "东莞",
  "中卫",
  "中山",
  "临汾",
  "临沂",
  "丹东",
  "丽江",
  "义乌",
  "乌鲁木齐",
  "乐清",
  "乐陵",
  "九江",
  "乳山",
  "京都",
  "亳州",
  "伊宁",
  "伊斯坦布尔",
  "伦敦",
  "余姚",
  "佛山",
  "佳木斯",
  "保定",
  "信宜",
  "信阳",
  "儋州",
  "克拉玛依",
  "六安",
  "六盘水",
  "兰州",
  "兴宁",
  "内罗毕",
  "凭祥",
  "利雅得",
  "利马",
  "加尔各答",
  "包头",
  "化州",
  "北京",
  "北流",
  "北海",
  "华沙",
  "华盛顿",
  "南丹",
  "南京",
  "南宁",
  "南安",
  "南昌",
  "南通",
  "南阳",
  "博罗",
  "卡萨布兰卡",
  "即墨",
  "厦门",
  "台北",
  "台山",
  "台州",
  "合肥",
  "吉林",
  "吉隆坡",
  "名古屋",
  "吐鲁番",
  "吴川",
  "吴忠",
  "呼和浩特",
  "和田",
  "咸阳",
  "哈密",
  "哈尔滨",
  "哥本哈根",
  "唐山",
  "商洛",
  "喀什",
  "嘉兴",
  "四会",
  "四平",
  "固原",
  "圣保罗",
  "圣地亚哥",
  "圣彼得堡",
  "基辅",
  "塔城",
  "增城",
  "墨尔本",
  "墨西哥城",
  "多伦多",
  "多哈",
  "大同",
  "大庆",
  "大新",
  "大理",
  "大连",
  "大阪",
  "天水",
  "天津",
  "天等",
  "太仓",
  "太原",
  "奥克兰",
  "奥斯陆",
  "威海",
  "孟买",
  "宁明",
  "宁波",
  "安庆",
  "安康",
  "安阳",
  "安顺",
  "定西",
  "宜宾",
  "宜州",
  "宜昌",
  "宝鸡",
  "宣城",
  "宿州",
  "宿迁",
  "寿光",
  "山南",
  "岳阳",
  "巴塞罗那",
  "巴黎",
  "布宜诺斯艾利斯",
  "布拉格",
  "布达佩斯",
  "布里斯班",
  "布鲁塞尔",
  "常州",
  "常德",
  "常熟",
  "平凉",
  "平度",
  "平果",
  "平潭",
  "广州",
  "廉江",
  "廊坊",
  "延安",
  "延边",
  "开封",
  "开平",
  "开罗",
  "张家口",
  "张家港",
  "张掖",
  "徐州",
  "德保",
  "悉尼",
  "惠东",
  "惠州",
  "惠灵顿",
  "慈溪",
  "慕尼黑",
  "成都",
  "扬州",
  "扶绥",
  "承德",
  "抚顺",
  "拉各斯",
  "拉萨",
  "招远",
  "文登",
  "斯德哥尔摩",
  "新乡",
  "新加坡",
  "新德里",
  "新泰",
  "无锡",
  "日内瓦",
  "日喀则",
  "旧金山",
  "昆山",
  "昆明",
  "昌都",
  "晋城",
  "晋江",
  "普宁",
  "景德镇",
  "曲阜",
  "曲靖",
  "曼彻斯特",
  "曼谷",
  "朝阳",
  "本溪",
  "札幌",
  "杭州",
  "松原",
  "林芝",
  "果洛",
  "枣庄",
  "柏林",
  "柳州",
  "株洲",
  "桂平",
  "桂林",
  "榆林",
  "武威",
  "武汉",
  "毕节",
  "汉中",
  "汉堡",
  "汕头",
  "江阴",
  "池州",
  "沈阳",
  "沧州",
  "河内",
  "泉州",
  "法兰克福",
  "波哥大",
  "波士顿",
  "泰安",
  "泰州",
  "洛杉矶",
  "洛阳",
  "济南",
  "济宁",
  "海东",
  "海北",
  "海口",
  "海西",
  "海阳",
  "淄博",
  "淮南",
  "淮安",
  "深圳",
  "温哥华",
  "温州",
  "湘潭",
  "湛江",
  "滁州",
  "滕州",
  "漳州",
  "潍坊",
  "澳门",
  "灵山",
  "烟台",
  "牡丹江",
  "玉树",
  "珀斯",
  "珠海",
  "班加罗尔",
  "瑞安",
  "番禺",
  "盐城",
  "盘锦",
  "石嘴山",
  "石家庄",
  "石狮",
  "福冈",
  "福州",
  "福清",
  "科隆",
  "秦皇岛",
  "米兰",
  "约翰内斯堡",
  "纽约",
  "绍兴",
  "维也纳",
  "绵阳",
  "罗马",
  "肥城",
  "胡志明市",
  "胶州",
  "芜湖",
  "芝加哥",
  "花都",
  "苏州",
  "苏黎世",
  "英德",
  "荆州",
  "荣成",
  "莆田",
  "莫斯科",
  "莱州",
  "莱西",
  "莱阳",
  "营口",
  "葫芦岛",
  "蚌埠",
  "衡水",
  "衡阳",
  "襄阳",
  "西宁",
  "西安",
  "西雅图",
  "许昌",
  "诸城",
  "诸暨",
  "贵阳",
  "赣州",
  "赫尔辛基",
  "辽阳",
  "运城",
  "连云港",
  "连州",
  "迪拜",
  "通化",
  "遵义",
  "邢台",
  "那曲",
  "邯郸",
  "邹城",
  "郑州",
  "都安",
  "都柏林",
  "酒泉",
  "里斯本",
  "里约热内卢",
  "重庆",
  "金华",
  "釜山",
  "铁岭",
  "铜川",
  "银川",
  "锦州",
  "镇江",
  "长春",
  "长沙",
  "长治",
  "阜新",
  "阜阳",
  "阿克苏",
  "阿勒泰",
  "阿姆斯特丹",
  "陆丰",
  "雅典",
  "雅加达",
  "雷克雅未克",
  "雷州",
  "青岛",
  "青州",
  "靖西",
  "鞍山",
  "首尔",
  "香港",
  "马尼拉",
  "马德里",
  "马鞍山",
  "高州",
  "高要",
  "黄南",
  "黄山",
  "齐齐哈尔",
  "龙口",
  "龙岩",
  "龙州",
  "龙海",
];

const L = (typeof Utils !== 'undefined' && Utils.getLanguage) ? Utils.getLanguage() : 'zh_CN'
const EN = String(L).indexOf('zh') !== 0
const S = EN ? {
  city: 'City', unit: 'Unit', showCity: 'Show city on key', refresh: 'Refresh interval',
  quick: 'Frequent', intl: 'International', detail: 'Current weather', cond: 'Condition', temp: 'Temp', feels: 'Feels like',
  hi: 'High', lo: 'Low', hum: 'Humidity', place: 'Place', src: 'Source',
  updated: 'Updated', offline: 'offline cache', live: 'Open-Meteo',
  hintCity: 'Type a city name (Chinese or English); leave empty to use the default.',
  hintRefresh: 'Data from Open-Meteo - free, no API key.'
} : {
  city: '显示城市', unit: '温度单位', showCity: '在键面显示城市名', refresh: '自动刷新间隔',
  quick: '常用城市', intl: '国外城市', detail: '当前天气详情', cond: '天气', temp: '温度', feels: '体感',
  hi: '最高', lo: '最低', hum: '湿度', place: '城市', src: '数据来源',
  updated: '更新时间', offline: '离线缓存', live: 'Open-Meteo',
  hintCity: '输入城市名（中文或英文），留空则使用默认城市。离线内置 ' + ALL.length + ' 个城市，输入时有下拉候选。',
  hintRefresh: '数据来自 Open-Meteo，免费、无需 API key。'
}

function t(id, txt) { const el = document.querySelector('#' + id); if (el) el.textContent = txt }

function toUnit(c, unit) {
  if (c === null || c === undefined || isNaN(c)) return '--'
  return Math.round(unit === 'f' ? c * 9 / 5 + 32 : c) + (unit === 'f' ? '°F' : '°C')
}

function hhmm(iso) {
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return '--'
    return d.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai' })
  } catch (e) { return '--' }
}

function cell(k, v, wide, muted) {
  return '<div class="cell' + (wide ? ' wide' : '') + '"><div class="k">' + k + '</div>'
    + '<div class="v' + (muted ? ' muted' : '') + '">' + v + '</div></div>'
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
  const unit = cfg.unit === 'f' ? 'f' : 'c'
  const rows = [
    cell(S.cond, w.cond || '--', true),
    cell(S.temp, toUnit(w.temp, unit), false),
    cell(S.feels, toUnit(w.feels, unit), false),
    cell(S.hi, toUnit(w.hi, unit), false),
    cell(S.lo, toUnit(w.lo, unit), false),
    cell(S.hum, (w.hum === null || w.hum === undefined) ? '--' : w.hum + '%', false),
    cell(S.place, w.city || '--', false),
    cell(S.src, w.offline ? S.offline : S.live, false) .replace('class="v"', 'class="v' + (w.offline ? ' warn' : '') + '"'),
    cell(S.updated, hhmm(w.at) + (w.offline ? ' · ' + S.offline : ''), true, true)
  ]
  grid.innerHTML = rows.join('')
  foot.textContent = ''
}

function applyParam(p) {
  const q = Object.assign({}, p || {})
  // 下拉框的 value 是字符串，布尔/数字要归一，否则 select 会显示空白
  if ('showCity' in q) q.showCity = (q.showCity === true || q.showCity === 1 || q.showCity === '1') ? '1' : '0'
  if (q.refreshMin !== undefined && q.refreshMin !== null) q.refreshMin = String(q.refreshMin)
  ACTION_SETTING = q
  Utils.setFormValue(ACTION_SETTING, form)
  if (ACTION_SETTING.weather) renderDetail({ weather: ACTION_SETTING.weather, cfg: ACTION_SETTING.cfg })
}

function send() {
  const v = Utils.getFormValue(form)
  // 空城市 -> 交给主服务用默认值，避免把空串写进配置
  if (!v.city) delete v.city
  ACTION_SETTING = v
  $UD.sendParamFromPlugin(ACTION_SETTING)
}

function buildButtons(boxId, names) {
  const box = document.querySelector('#' + boxId)
  if (!box) return
  names.forEach((name) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = name
    b.addEventListener('click', () => {
      document.querySelector('#city').value = name
      send()
    })
    box.appendChild(b)
  })
}

$UD.connect()

$UD.onConnected(() => {
  form = document.querySelector('#property-inspector')
  document.querySelector('.uspi-wrapper').classList.remove('hidden')
  t('lb-city', S.city); t('lb-unit', S.unit); t('lb-showcity', S.showCity)
  t('lb-refresh', S.refresh); t('lb-detail', S.detail)
  t('lb-quick', S.quick); t('lb-intl', S.intl)
  t('hint-city', S.hintCity); t('hint-refresh', S.hintRefresh)

  buildButtons('cities', QUICK)
  buildButtons('cities-intl', INTL)

  // 输入框下拉候选（离线全量城市）
  const dl = document.querySelector('#city-list')
  if (dl) {
    const frag = document.createDocumentFragment()
    ALL.forEach((name) => {
      const o = document.createElement('option')
      o.value = name
      frag.appendChild(o)
    })
    dl.appendChild(frag)
  }

  // 下拉：立即生效
  form.addEventListener('input', Utils.debounce((ev) => {
    if (ev && ev.target && ev.target.id === 'city') return
    send()
  }, 120))

  // 文本框：失焦/回车才提交，避免每个字母都打一次网络
  const cityEl = document.querySelector('#city')
  cityEl.addEventListener('change', send)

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
