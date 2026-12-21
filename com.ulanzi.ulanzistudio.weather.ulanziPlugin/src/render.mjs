// 纯渲染层：不碰网络/协议，可单测（test/render-preview.mjs）
// 键面只有两行：① 图标 + 度数  ② 天气状态 + 地名；其余细节去设置页。
import { condText, strings } from "./i18n.mjs";
import { BG_IMAGES } from "./backgrounds.mjs";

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

// —— 键面背景 ——
// auto 模式铺一张 256×256 天气底图（源图 assets/backgrounds/bg-<kind>.jpg，
// 由 gen-backgrounds.mjs 转成 base64 写进 src/backgrounds.mjs）。底图已压暗，
// 白字可读，再叠一层 8% 黑保证对比度。渲染器不支持 SVG 内嵌位图时退回下面的
// 暗色渐变（同为饱和色，不会变成一片黑）。
// 键必须与 pictoKind() 的返回值一致（sun/partly/cloud/fog/rain/snow/storm）。
// 曾经写成 clear/overcast，与 pictoKind 的 sun/cloud 错配 ⇒ 晴天与阴天静默
// 落到 none 的灰色渐变，主题色完全不生效。改这里前先对齐 pictoKind。
const BG_FALLBACK = {
  sun:      ["#3A2410", "#1A0F06"],
  partly:   ["#2A3A55", "#141D2C"],
  cloud:    ["#3A4149", "#1C2025"],
  fog:      ["#3A4448", "#1A1F22"],
  rain:     ["#1E2F52", "#0E1728"],
  snow:     ["#2E3A4C", "#161D28"],
  storm:    ["#33245C", "#160F28"],
  none:     ["#2A2D33", "#14161A"]
};

function estWidth(str, fs) {
  let w = 0;
  // \u00b7(·) / 破折号等分隔符按全宽算，否则含间隔号的第二行会被低估、字号偏大
  for (const ch of String(str)) w += /[\u2e80-\uffff\u00b7\u2013\u2014]/.test(ch) ? fs : fs * 0.55;
  return w;
}

function fitFont(str, start, maxW) {
  let fs = start;
  while (fs > 12 && estWidth(str, fs) > maxW) fs -= 1;
  return fs;
}

// Latin labels are much longer than CJK ones ("Parcialmente nublado · Lisboa").
// Shrinking those to 12–14px makes the key face unreadable on a real deck, so
// keep a single line only while it stays at least 22px; otherwise use two lines.
// First try the natural break between condition and city, then wrap the
// condition by words while keeping the city with its separator on line two.
const WRAP_START = 25, WRAP_MIN = 18, SINGLE_MIN = 22;
function wrapLabel(cond, city, fs, maxW) {
  const tokens = cond.split(/\s+/).filter(Boolean);
  if (city) tokens.push("\u00b7 " + city);
  const lines = [];
  let cur = "";
  for (const token of tokens) {
    const next = cur ? cur + " " + token : token;
    if (estWidth(next, fs) <= maxW) { cur = next; continue; }
    if (!cur || estWidth(token, fs) > maxW) return null;
    lines.push(cur); cur = token;
  }
  if (cur) lines.push(cur);
  return lines.length === 2 ? lines : null;
}

export function layoutLabel(cond, city, start, maxW) {
  const single = cond + (city ? " \u00b7 " + city : "");
  const fs = fitFont(single, start, maxW);
  if (fs >= SINGLE_MIN) return { fs, lines: [single] };
  if (city) {
    for (let size = WRAP_START; size >= WRAP_MIN + 2; size--) {
      if (estWidth(cond, size) <= maxW && estWidth(city, size) <= maxW) {
        return { fs: size, lines: [cond, city] };
      }
    }
  }
  for (let size = WRAP_START; size >= WRAP_MIN; size--) {
    const lines = wrapLabel(cond, city, size, maxW);
    if (lines) return { fs: size, lines };
  }
  return { fs, lines: [single] };
}

export function svgPng(w, cfg, lang) {
  const S = 256;
  const cx = S / 2;
  const c = cfg || {};
  const STR = strings(lang);
  const unit = c.unit === "f" ? "f" : "c";
  const showCity = c.showCity !== false;
  const t = toUnit(w.temp, unit);
  const temp = t === null ? "--" : t + "\u00b0";
  const cond = w.cond || STR.nodata;
  const label = layoutLabel(cond, showCity && w.city ? w.city : "", 31, 244);
  const kind = pictoKind(w.code);
  const mode = c.bgMode === "off" ? "off" : (c.bgMode === "plain" ? "plain" : "auto");
  const fb = BG_FALLBACK[kind] || BG_FALLBACK.none;
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  out.push(' viewBox="0 0 256 256" font-family="Source Han Sans SC, Microsoft YaHei, sans-serif">');
  if (mode === "off") {
    out.push('<rect width="256" height="256" fill="#14161a"/>');
    out.push('<rect x="0" y="0" width="256" height="4" fill="#ffffff" opacity="0.18"/>');
  } else {
    out.push('<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">');
    out.push('<stop offset="0" stop-color="' + fb[0] + '"/><stop offset="1" stop-color="' + fb[1] + '"/>');
    out.push('</linearGradient></defs>');
    out.push('<rect width="256" height="256" fill="url(#bg)"/>');
    if (mode === "auto" && BG_IMAGES[kind]) {
      out.push('<image x="0" y="0" width="256" height="256" preserveAspectRatio="xMidYMid slice" href="' + BG_IMAGES[kind] + '"/>');
      out.push('<rect width="256" height="256" fill="#000000" opacity="' + (w.isDay === false ? 0.18 : 0.08) + '"/>');
    } else {
      out.push('<rect x="0" y="0" width="256" height="4" fill="#ffffff" opacity="0.22"/>');
    }
  }
  // 图标 + 温度同一行；温度右对齐，负温也不会撞上图标
  out.push(pictogram(w.code, 60, 112, 1.7));
  const tempFs = fitFont(temp, 76, 132);
  out.push('<text x="250" y="136" text-anchor="end" font-size="' + tempFs + '"');
  out.push(' font-weight="bold" fill="#ffffff">' + esc(temp) + "</text>");
  // One line keeps the original optical position; two lines sit lower and use
  // tighter leading. With an offline badge both lines move up slightly.
  const two = label.lines.length > 1;
  const ys = two ? (w.offline ? [180, 208] : [183, 212]) : [196];
  label.lines.forEach((ln, i) => {
    out.push('<text x="' + cx + '" y="' + ys[i] + '" text-anchor="middle" font-size="' + label.fs + '"');
    out.push(' font-weight="bold" fill="#f4f6f9">' + esc(ln) + "</text>");
  });
  if (w.offline) {
    out.push('<text x="' + cx + '" y="' + (two ? 230 : 228) + '" text-anchor="middle" font-size="' + (two ? 13 : 16) + '"');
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
  out.push('<rect x="0" y="0" width="256" height="4" fill="#5a5f68"/>');
  out.push('<g opacity="0.45">' + pictogram(3, 128, 92) + "</g>");
  out.push('<text x="128" y="180" text-anchor="middle" font-size="30"');
  out.push(' font-weight="bold" fill="#c8ccd4">' + esc(msg || STR.nodata) + "</text>");
  out.push("</svg>");
  return "data:image/svg+xml;base64," + Buffer.from(out.join(""), "utf8").toString("base64");
}
