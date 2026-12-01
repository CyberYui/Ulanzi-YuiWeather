// 纯渲染层：不碰网络/协议，可单测（test/render-preview.mjs）
// 键面只有两行：① 图标 + 度数  ② 天气状态 + 地名；其余细节去设置页。
import { condText, strings } from "./i18n.mjs";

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

// —— 键面背景：16 套配色（8 种天气 × 昼夜），auto 模式按天气取 ——
// [dayTop, dayBottom, nightTop, nightBottom]
const BG = {
  clear:   { day: ["#F2A63B", "#E0722C"], night: ["#101B34", "#060A14"] },
  partly:  { day: ["#7FA8D8", "#4C6E9E"], night: ["#1B2740", "#0A0F1A"] },
  overcast:{ day: ["#8C99A8", "#5E6A78"], night: ["#232A35", "#12161C"] },
  fog:     { day: ["#A8B0B8", "#7C858E"], night: ["#33383E", "#1A1D21"] },
  rain:    { day: ["#4C6E9E", "#2C4468"], night: ["#16233C", "#0A1220"] },
  snow:    { day: ["#C9D6E4", "#9FB2C8"], night: ["#2A3444", "#141B26"] },
  storm:   { day: ["#5A4A8C", "#322458"], night: ["#221A38", "#0C0818"] },
  none:    { day: ["#4A4E56", "#2A2D33"], night: ["#1A1D22", "#0C0E11"] }
};

export function bgColors(code, isDay, bgMode) {
  const mode = bgMode === "plain" || bgMode === "off" ? "none" : (bgMode || "auto");
  if (mode === "none" && bgMode === "off") {
    return { top: "#14161a", bottom: "#14161a", bar: "#5a5f68", decorative: false };
  }
  const key = mode === "plain" ? "none" : (BG[pictoKind(code)] ? pictoKind(code) : "none");
  const pair = BG[key] || BG.none;
  const c = isDay ? pair.day : pair.night;
  return { top: c[0], bottom: c[1], bar: c[0], decorative: bgMode !== "plain" };
}

// 极淡的装饰层（透明度 0.06–0.18），绝不压过读数
function decoration(code, isDay, bgMode) {
  if (bgMode === "off" || bgMode === "plain") return "";
  const kind = pictoKind(code);
  const op = isDay ? 0.16 : 0.22;
  const s = [];
  if (kind === "sun" || kind === "partly") {
    s.push('<circle cx="206" cy="46" r="40" fill="#ffffff" opacity="' + op + '"/>');
  } else if (kind === "rain") {
    for (let k = 0; k < 6; k++) {
      const x = 22 + k * 38;
      s.push('<line x1="' + x + '" y1="8" x2="' + (x - 16) + '" y2="58" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="' + (op - 0.04) + '"/>');
    }
  } else if (kind === "snow") {
    for (let k = 0; k < 6; k++) {
      s.push('<circle cx="' + (26 + k * 38) + '" cy="' + (16 + (k % 3) * 18) + '" r="' + (3 + (k % 2) * 2) + '" fill="#ffffff" opacity="' + op + '"/>');
    }
  } else if (kind === "storm") {
    s.push('<path d="M 232 6 L 214 46 L 228 46 L 206 88" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity="' + op + '"/>');
  } else if (kind === "fog") {
    for (let k = 0; k < 2; k++) {
      s.push('<rect x="0" y="' + (20 + k * 26) + '" width="256" height="7" fill="#ffffff" opacity="' + (op - 0.06) + '"/>');
    }
  } else {
    s.push('<ellipse cx="212" cy="52" rx="52" ry="26" fill="#ffffff" opacity="' + (op - 0.06) + '"/>');
  }
  return s.join("");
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

export function svgPng(w, cfg, lang) {
  const S = 256;
  const cx = S / 2;
  const c = cfg || {};
  const STR = strings(lang);
  const unit = c.unit === "f" ? "f" : "c";
  const showCity = c.showCity !== false;
  const t = toUnit(w.temp, unit);
  const temp = t === null ? "--" : t + "°";
  const cond = w.cond || STR.nodata;
  const line2 = cond + (showCity && w.city ? " · " + w.city : "");
  const bg = bgColors(w.code, w.isDay !== false, c.bgMode);
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  out.push(' viewBox="0 0 256 256" font-family="Source Han Sans SC, Microsoft YaHei, sans-serif">');
  if (bg.decorative || (bg.top !== bg.bottom)) {
    out.push('<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">');
    out.push('<stop offset="0" stop-color="' + bg.top + '"/><stop offset="1" stop-color="' + bg.bottom + '"/>');
    out.push('</linearGradient></defs>');
    out.push('<rect width="256" height="256" fill="url(#bg)"/>');
  } else {
    out.push('<rect width="256" height="256" fill="' + bg.top + '"/>');
  }
  if (bg.decorative) out.push(decoration(w.code, w.isDay !== false, c.bgMode));
  out.push('<rect x="0" y="0" width="256" height="6" fill="' + bg.bar + '"/>');
  out.push(pictogram(w.code, 64, 104, 1.35));
  const tempFs = fitFont(temp, 62, 128);
  out.push('<text x="122" y="122" font-size="' + tempFs + '"');
  out.push(' font-weight="bold" fill="#f2f3f5">' + esc(temp) + "</text>");
  const l2Fs = fitFont(line2, 27, 232);
  out.push('<text x="' + cx + '" y="182" text-anchor="middle" font-size="' + l2Fs + '"');
  out.push(' font-weight="bold" fill="#eef1f5">' + esc(line2) + "</text>");
  if (w.offline) {
    out.push('<text x="' + cx + '" y="220" text-anchor="middle" font-size="16"');
    out.push(' fill="#ffd9a0">' + esc(STR.offline) + "</text>");
  }
  out.push("</svg>");
  return "data:image/svg+xml;base64," + Buffer.from(out.join(""), "utf8").toString("base64");
}

export function svgText(msg, lang) {
  const STR = strings(lang);
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  out.push(' viewBox="0 0 256 256" font-family="Source Han Sans SC, Microsoft YaHei, sans-serif">');
  out.push('<rect width="256" height="256" fill="#14161a"/>');
  out.push('<rect x="0" y="0" width="256" height="6" fill="#5a5f68"/>');
  out.push('<g opacity="0.45">' + pictogram(3, 128, 92) + "</g>");
  out.push('<text x="128" y="180" text-anchor="middle" font-size="30"');
  out.push(' font-weight="bold" fill="#c8ccd4">' + esc(msg || STR.nodata) + "</text>");
  out.push("</svg>");
  return "data:image/svg+xml;base64," + Buffer.from(out.join(""), "utf8").toString("base64");
}
