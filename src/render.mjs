// 纯渲染层：不碰网络/协议，可单测（test/render-preview.mjs）
// 键面只有两行：① 图标 + 度数  ② 天气状态 + 地名；其余细节去设置页。
const WMO = {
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
};

export function condText(code) { return WMO[code] || "未知"; }

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function toUnit(c, unit) {
  if (c === null || c === undefined) return null;
  return unit === "f" ? Math.round(c * 9 / 5 + 32) : Math.round(c);
}

export function pictoKind(code) {
  if (code === 0 || code === 1) return "sun";
  if (code === 2) return "partly";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (code === 95 || code === 96 || code === 99) return "storm";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  return "cloud";
}

const SUN = "#e8b061", CLOUD = "#c3c9d2", RAIN = "#7fb2e0", SNOW = "#eef1f5", BOLT = "#f0cf6a";

// —— 原始图形以 (0,0) 为中心，调用方用 pictogram() 摆位 ——
function sunShape() {
  const s = [];
  s.push('<circle cx="0" cy="0" r="15" fill="' + SUN + '"/>');
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    const x1 = (Math.cos(a) * 20).toFixed(1);
    const y1 = (Math.sin(a) * 20).toFixed(1);
    const x2 = (Math.cos(a) * 26).toFixed(1);
    const y2 = (Math.sin(a) * 26).toFixed(1);
    s.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + SUN + '" stroke-width="3" stroke-linecap="round"/>');
  }
  return s.join("");
}

function cloudShape(ox, oy, k) {
  const r = 11 * k;
  const s = ['<g fill="' + CLOUD + '">'];
  s.push('<circle cx="' + (ox - 10 * k) + '" cy="' + oy + '" r="' + r + '"/>');
  s.push('<circle cx="' + (ox + 1 * k) + '" cy="' + (oy - 8 * k) + '" r="' + (r * 1.15) + '"/>');
  s.push('<circle cx="' + (ox + 12 * k) + '" cy="' + oy + '" r="' + (r * 0.95) + '"/>');
  s.push('<rect x="' + (ox - 10 * k) + '" y="' + oy + '" width="' + (22 * k) + '" height="' + (9 * k) + '" rx="' + (4 * k) + '"/>');
  s.push('</g>');
  return s.join("");
}

function pictogramRaw(code) {
  const kind = pictoKind(code);
  const s = [];
  if (kind === "sun") return sunShape();
  if (kind === "partly") return sunShape() + cloudShape(3, 7, 0.95);
  if (kind === "cloud") return cloudShape(0, 0, 1.15);
  s.push(cloudShape(0, -8, 1.05));
  if (kind === "fog") {
    for (let k = 0; k < 3; k++) {
      const y = 12 + k * 7;
      s.push('<line x1="-24" y1="' + y + '" x2="24" y2="' + y + '" stroke="' + CLOUD + '" stroke-width="3" stroke-linecap="round" opacity="' + (0.9 - k * 0.2) + '"/>');
    }
  } else if (kind === "rain") {
    for (let k = -1; k <= 1; k++) {
      const x = k * 13;
      s.push('<line x1="' + x + '" y1="8" x2="' + (x - 5) + '" y2="20" stroke="' + RAIN + '" stroke-width="4" stroke-linecap="round"/>');
    }
  } else if (kind === "snow") {
    for (let k = -1; k <= 1; k++) {
      s.push('<circle cx="' + (k * 15) + '" cy="14" r="4.4" fill="' + SNOW + '"/>');
    }
    for (let k = -1; k <= 1; k += 2) {
      s.push('<circle cx="' + (k * 8) + '" cy="25" r="3.2" fill="' + SNOW + '" opacity="0.7"/>');
    }
  } else if (kind === "storm") {
    s.push('<path d="M -3 4 L -11 20 L -3 20 L -7 34 L 9 15 L 1 15 L 6 4 Z" fill="' + BOLT + '"/>');
  }
  return s.join("");
}

export function pictogram(code, cx, cy, scale) {
  const s = scale || 1;
  return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">' + pictogramRaw(code) + "</g>";
}

function estWidth(str, fs) {
  let w = 0;
  for (const ch of String(str)) w += /[\u2e80-\uffff]/.test(ch) ? fs : fs * 0.55;
  return w;
}

function fitFont(str, start, maxW) {
  let fs = start;
  while (fs > 12 && estWidth(str, fs) > maxW) fs -= 1;
  return fs;
}

export function svgPng(w, cfg, STR) {
  const S = 256;
  const cx = S / 2;
  const c = cfg || {};
  const unit = c.unit === "f" ? "f" : "c";
  const showCity = c.showCity !== false;
  const t = toUnit(w.temp, unit);
  const temp = t === null ? "--" : t + "°";
  const cond = w.cond || (STR ? STR.nodata : "无数据");
  const line2 = cond + (showCity && w.city ? " · " + w.city : "");
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  out.push(' viewBox="0 0 256 256" font-family="Source Han Sans SC, Microsoft YaHei, sans-serif">');
  out.push('<rect width="256" height="256" fill="#14161a"/>');
  out.push('<rect x="0" y="0" width="256" height="6" fill="#e0a458"/>');
  out.push(pictogram(w.code, 64, 104, 1.35));
  const tempFs = fitFont(temp, 62, 128);
  out.push('<text x="122" y="122" font-size="' + tempFs + '"');
  out.push(' font-weight="bold" fill="#f2f3f5">' + esc(temp) + "</text>");
  const l2Fs = fitFont(line2, 27, 232);
  out.push('<text x="' + cx + '" y="182" text-anchor="middle" font-size="' + l2Fs + '"');
  out.push(' font-weight="bold" fill="#c8ccd4">' + esc(line2) + "</text>");
  if (w.offline) {
    out.push('<text x="' + cx + '" y="220" text-anchor="middle" font-size="16"');
    out.push(' fill="#e0a458">' + esc((STR && STR.offline) || "离线") + "</text>");
  }
  out.push("</svg>");
  return "data:image/svg+xml;base64," + Buffer.from(out.join(""), "utf8").toString("base64");
}

export function svgText(msg, STR) {
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  out.push(' viewBox="0 0 256 256" font-family="Source Han Sans SC, Microsoft YaHei, sans-serif">');
  out.push('<rect width="256" height="256" fill="#14161a"/>');
  out.push('<rect x="0" y="0" width="256" height="6" fill="#5a5f68"/>');
  out.push('<g opacity="0.45">' + pictogram(3, 128, 92) + "</g>");
  out.push('<text x="128" y="180" text-anchor="middle" font-size="30"');
  out.push(' font-weight="bold" fill="#c8ccd4">' + esc(msg) + "</text>");
  out.push("</svg>");
  return "data:image/svg+xml;base64," + Buffer.from(out.join(""), "utf8").toString("base64");
}
