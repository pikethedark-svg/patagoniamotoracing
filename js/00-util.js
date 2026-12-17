"use strict";
const cv = document.getElementById("cv"),
  ctx = cv.getContext("2d");
ctx.imageSmoothingEnabled = false;
// Resolução lógica do jogo. O canvas real é SS vezes maior (nitidez em telas de alta densidade);
// todo o desenho continua usando as coordenadas lógicas W x H.
const W = 320,
  H = 224,
  F = "'Press Start 2P',monospace";
let SS = 2;
// Vibração curta (se o aparelho e as opções permitirem)
const buzz = (ms) => {
  try {
    if (typeof O != "undefined" && O.vib && navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
};
const mk = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  mod = (a, b) => ((a % b) + b) % b;
function rng(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rgb(h) {
  h = h.slice(1);
  if (h.length == 3) h = h.replace(/./g, "$&$&");
  const n = parseInt(h, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const mixc = (a, b, t) => {
  const A = rgb(a),
    B = rgb(b);
  return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], t))).join() + ")";
};
const shade = (a, f) =>
  "rgb(" +
  rgb(a)
    .map((v) => clamp(Math.round(v * f), 0, 255))
    .join() +
  ")";
const R_ = (g, c, x, y, w, h) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
function ell(g, c, cx, cy, rx, ry) {
  g.fillStyle = c;
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)));
    g.fillRect(cx - w, cy + y, w * 2, 1);
  }
}
function trap(g, c, y0, y1, l0, r0, l1, r1) {
  g.fillStyle = c;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0 - 1);
    const l = Math.round(lerp(l0, l1, t));
    g.fillRect(l, y, Math.round(lerp(r0, r1, t)) - l, 1);
  }
}
function thick(g, c, x0, y0, x1, y1, t) {
  g.fillStyle = c;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++)
    g.fillRect(Math.round(lerp(x0, x1, i / n) - t / 2), Math.round(lerp(y0, y1, i / n) - t / 2), t, t);
}
function mirror(c) {
  const [m, g] = mk(c.width, c.height);
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return m;
}
