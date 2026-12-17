"use strict";
// SPRITES

const SP = {};
let BIKEIMG = [],
  FRONT = [],
  LIGHTS = [];
const BH = 640,
  bw = (im) => (BH * im.width) / im.height;
// Carrega uma imagem; resolve com null se o arquivo não existir.
const loadImg = (src) =>
  new Promise((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = src;
  });
// Arte de cada piloto: tenta assets/riders/<slug>-*.png e cai para a arte provisória (fallback).
async function loadArt() {
  await Promise.all(
    BIKES.map(async (b, i) => {
      const get = async (kind) =>
        (await loadImg(RIDER_DIR + b.slug + "-" + kind + ".png")) ||
        (b.fallback && (await loadImg(RIDER_DIR + b.fallback + "-" + kind + ".png"))) ||
        mk(1, 1)[0];
      const [f, r] = await Promise.all([get("front"), get("back")]);
      FRONT[i] = f;
      BIKEIMG[i] = r;
      const usingFallback = b.fallback && f.src && f.src.includes(b.fallback);
      LIGHTS[i] = usingFallback
        ? FALLBACK_LIGHTS[b.fallback] || detectLights(f)
        : b.lights && b.lights.length
          ? b.lights
          : detectLights(f);
    }),
  );
  LOGO = keyLogo(await loadImg("assets/logo.png"));
}
let LOGO = null,
  LOGO_KEYED = false;
// A logo é branca sobre fundo escuro: transforma o fundo em transparência pela luminosidade.
// Se o navegador bloquear a leitura de pixels (arquivo aberto sem servidor), desenha com "screen".
function keyLogo(im) {
  if (!im) return null;
  try {
    const [c, g] = mk(im.width, im.height);
    g.drawImage(im, 0, 0);
    const id = g.getImageData(0, 0, im.width, im.height),
      d = id.data;
    const bw = Math.round(im.width * 0.02);
    for (let k = 0; k < d.length; k += 4) {
      const px = (k / 4) % im.width,
        py = (k / 4 / im.width) | 0,
        edge = px < bw || py < bw || px >= im.width - bw || py >= im.height - bw,
        l = 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2];
      d[k + 3] = edge ? 0 : clamp(((l - 85) / 100) * 255, 0, 255);
      d[k] = d[k + 1] = d[k + 2] = 255;
    }
    g.putImageData(id, 0, 0);
    LOGO_KEYED = true;
    return c;
  } catch (e) {
    return im;
  }
}
const FALLBACK_LIGHTS = { "legacy/red-sport": [[0.88, 0.47, 0.6]] };
// Procura pixels amarelados (faróis) na arte de frente e devolve até 3 pontos de brilho.
function detectLights(im) {
  try {
    const [c, g] = mk(im.width, im.height);
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height).data,
      cl = {};
    for (let y = 0; y < im.height; y++)
      for (let x = 0; x < im.width; x++) {
        const k = (y * im.width + x) * 4,
          r = d[k],
          gg = d[k + 1],
          b = d[k + 2];
        if (d[k + 3] > 200 && r > 225 && gg > 195 && b < r - 25 && b > 60) {
          const key = (x >> 3) + "," + (y >> 3);
          (cl[key] = cl[key] || [0, 0, 0])[0] += x;
          cl[key][1] += y;
          cl[key][2]++;
        }
      }
    return Object.values(cl)
      .filter((v) => v[2] >= 5)
      .sort((a, b) => b[2] - a[2])
      .slice(0, 3)
      .map((v) => [v[0] / v[2] / im.width, v[1] / v[2] / im.height, Math.min(1, v[2] / 30)]);
  } catch (e) {
    return [];
  }
}// Arte opcional do cenário: assets/sprites/sprites.json lista as chaves que têm PNG próprio
// (ex.: ["palm","pine"]). Cada assets/sprites/<chave>.png substitui o sprite gerado por código,
// mantendo a largura no mundo (SP[k].w). Veja ARTES.md.
async function loadSpriteOverrides() {
  let keys = [];
  try {
    const r = await fetch("assets/sprites/sprites.json", { cache: "no-cache" });
    if (r.ok) keys = await r.json();
  } catch (e) {}
  await Promise.all(
    keys.map(async (k) => {
      const im = await loadImg("assets/sprites/" + k + ".png");
      if (im && SP[k]) SP[k].c = im;
      if (im && k == "lamp" && SP.lampR) SP.lampR.c = mirror(im);
      if (im && k == "chevR" && SP.chevL) SP.chevL.c = mirror(im);
    }),
  );
}
// Tamanho lógico de uma camada (arte pode vir em 2x/3x; lw/lh guardam o tamanho no jogo)
const lw = (im) => im.lw || im.width,
  lh = (im) => im.lh || im.height;
const fitWidth = (im, w) => {
  im.lw = w;
  im.lh = (im.height * w) / im.width;
  return im;
};
// Arte opcional dos mapas: assets/maps/maps.json = { "beach": ["sky","far","near","clouds"], ... }
// Arquivo: assets/maps/<tema>-<camada>.png. sky tem 320 de largura lógica; as outras 640 (repetem na horizontal).
const MAPART = {};
async function loadMapArt() {
  let list = {};
  try {
    const r = await fetch("assets/maps/maps.json", { cache: "no-cache" });
    if (r.ok) list = await r.json();
  } catch (e) {}
  const jobs = [];
  for (const th in list)
    for (const layer of list[th])
      jobs.push(
        loadImg("assets/maps/" + th + "-" + layer + ".png").then((im) => {
          if (im) (MAPART[th] = MAPART[th] || {})[layer] = fitWidth(im, layer == "sky" ? W : 640);
        }),
      );
  await Promise.all(jobs);
}
// Pele opcional da interface: assets/ui/ui.json = { "panel": {"slice": 24}, "button": {...}, ... }
// Arte da interface é feita em 3x (UI_SCALE): slice é a borda do 9-slice em pixels da imagem.
const UI = {},
  UI_SCALE = 3;
async function loadUiSkin() {
  let list = {};
  try {
    const r = await fetch("assets/ui/ui.json", { cache: "no-cache" });
    if (r.ok) list = await r.json();
  } catch (e) {}
  await Promise.all(
    Object.keys(list).map(async (k) => {
      const im = await loadImg("assets/ui/" + k + ".png");
      if (!im) return;
      im.slice = (list[k] && list[k].slice) || 0;
      UI[k] = im;
    }),
  );
  // botões de toque (HTML): troca o visual se houver arte pad-<tecla>
  const names = { l: "pad-left", r: "pad-right", a: "pad-acel", b: "pad-freio", n: "pad-turbo", p: "pad-pause" };
  document.querySelectorAll("#pad .b").forEach((b) => {
    const im = UI[names[b.dataset.k]];
    if (im) {
      b.classList.add("skin");
      b.style.backgroundImage = "url(" + im.src + ")";
    }
  });
}
function genSprites() {
  const add = (k, c, w) => (SP[k] = { c, w });
  {
    const [c, g] = mk(44, 76);
    for (let y = 16; y < 76; y++) {
      const x = Math.round(19 + (76 - y) ** 2 / 1100);
      R_(g, (y >> 2) % 2 ? "#7a4e26" : "#946234", x, y, 5, 1);
      R_(g, "#5a3818", x + 4, y, 1, 1);
      R_(g, "#b07840", x, y, 1, 1);
    }
    const cx = 22;
    for (const [a, l] of [
      [-2.9, 16],
      [-2.3, 18],
      [-1.75, 12],
      [-1.3, 12],
      [-0.75, 17],
      [-0.15, 18],
      [0.5, 14],
      [-3.4, 13],
    ]) {
      for (let t = 0; t < l; t++) {
        const px = Math.round(cx + Math.cos(a) * t * 1.2),
          py = Math.round(14 + Math.sin(a) * t * 0.75 + t * t * 0.05);
        R_(g, "#1c7a2c", px - 1, py, 3, 2);
        R_(g, t % 3 ? "#34a844" : "#2a9038", px - 1, py - 1, 3, 1);
        if (t > 4 && t % 2) R_(g, "#145a20", px, py + 2, 1, 2);
      }
    }
    ell(g, "#6a4018", cx, 16, 3, 2);
    R_(g, "#8a5a28", cx - 2, 15, 2, 1);
    add("palm", c, 1300);
  }
  const pine = (snow) => {
    const [c, g] = mk(40, 66);
    R_(g, "#4a2e14", 18, 52, 4, 14);
    R_(g, "#6a4424", 18, 52, 1, 14);
    for (let i = 0; i < 4; i++) {
      const y0 = 2 + i * 12;
      for (let r = 0; r < 17; r++) {
        const hw = Math.round(2 + r * (0.72 + i * 0.17)),
          y = y0 + r;
        R_(g, "#164a24", 20 - hw, y, hw * 2, 1);
        R_(g, "#2a7038", 20 - hw, y, Math.ceil(hw * 0.75), 1);
        R_(g, "#0e3818", 20 + Math.floor(hw * 0.55), y, Math.ceil(hw * 0.45), 1);
        if (r == 16) R_(g, "#0a2c12", 20 - hw, y, hw * 2, 1);
        if (snow && (r < 2 + i || r % 6 == 3))
          R_(g, r < 2 + i ? "#f4f8ff" : "#d8e4f4", 20 - hw, y, Math.ceil(hw * (r < 2 + i ? 2 : 0.9)), 1);
      }
    }
    return c;
  };
  add("pine", pine(0), 1050);
  add("snowpine", pine(1), 1050);
  {
    const [c, g] = mk(28, 48);
    const C = "#2e8a3a",
      D = "#1a6026",
      L = "#5ab858";
    const col = (x, y, w, h) => {
      R_(g, C, x, y, w, h);
      R_(g, L, x + 1, y, 1, h);
      R_(g, D, x + w - 2, y, 2, h);
      R_(g, C, x + 1, y - 1, w - 2, 1);
    };
    col(10, 4, 8, 44);
    col(2, 12, 5, 14);
    R_(g, C, 2, 24, 10, 4);
    R_(g, D, 2, 27, 10, 1);
    col(21, 8, 5, 18);
    R_(g, C, 16, 22, 10, 4);
    R_(g, D, 16, 25, 10, 1);
    for (let y = 8; y < 46; y += 4) R_(g, "#d8f0a0", 12, y, 1, 1);
    add("cactus", c, 650);
  }
  {
    const [c, g] = mk(32, 20);
    for (let y = 0; y < 20; y++) {
      const hw = Math.round(15 * Math.sqrt(Math.max(0, 1 - ((19 - y) / 20) ** 2)));
      R_(g, "#6a625e", 16 - hw, y, hw * 2, 1);
      R_(g, "#958b84", 16 - hw, y, Math.round(hw * 0.85), 1);
      R_(g, "#4a4440", 16 + Math.round(hw * 0.45), y, Math.round(hw * 0.55), 1);
    }
    R_(g, "#b8aea6", 8, 5, 5, 2);
    add("rock", c, 800);
  }
  for (let v = 0; v < 3; v++) {
    const r = rng(v * 7 + 5);
    const [c, g] = mk(40, 100);
    const h = 58 + v * 16,
      y0 = 100 - h,
      bc = ["#2a2a4e", "#3a2a4e", "#1e3444"][v];
    R_(g, bc, 0, y0, 40, h);
    R_(g, shade(bc, 1.4), 0, y0, 3, h);
    R_(g, "#0c0c14", 0, y0, 40, 2);
    for (let y = y0 + 6; y < 96; y += 6)
      for (let x = 5; x < 36; x += 6)
        R_(g, r() < 0.55 ? (r() < 0.15 ? "#80f0ff" : "#f8d868") : "#14142a", x, y, 4, 3);
    if (v != 1) {
      R_(g, ["#ff40c0", "", "#40f0e0"][v], 4, y0 + 2, 32, 4);
    }
    add("building" + v, c, 3000);
  }
  {
    const [c, g] = mk(20, 72);
    R_(g, "#50505c", 3, 8, 3, 64);
    R_(g, "#8a8a98", 3, 8, 1, 64);
    R_(g, "#50505c", 3, 6, 13, 2);
    R_(g, "#ffe890", 11, 8, 6, 2);
    g.globalAlpha = 0.3;
    ell(g, "#fff0a0", 14, 11, 6, 4);
    g.globalAlpha = 1;
    add("lamp", c, 520);
    add("lampR", mirror(c), 520);
  }
  [
    ["TURBO", "#c81c1c", "#f8e040"],
    ["MOTO+", "#1c48b8", "#ffffff"],
    ["RÁPIDO", "#202020", "#40e0f0"],
  ].forEach(([t, bg, fg], i) => {
    const [c, g] = mk(64, 46);
    R_(g, "#5a4a3a", 10, 28, 3, 18);
    R_(g, "#5a4a3a", 51, 28, 3, 18);
    R_(g, "#141414", 0, 0, 64, 30);
    R_(g, bg, 2, 2, 60, 26);
    R_(g, shade(bg, 1.35), 2, 2, 60, 3);
    R_(g, shade(bg, 0.7), 2, 25, 60, 3);
    g.font = "8px " + F;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#000";
    g.fillText(t, 33, 16);
    g.fillStyle = fg;
    g.fillText(t, 32, 15);
    add("bill" + i, c, 1900);
  });
  {
    const [c, g] = mk(16, 20);
    R_(g, "#303030", 7, 14, 2, 6);
    R_(g, "#141414", 0, 0, 16, 14);
    R_(g, "#f8c800", 1, 1, 14, 12);
    for (const o of [2, 7])
      for (let i = 0; i < 4; i++) {
        R_(g, "#141414", o + i, 2 + i, 2, 1);
        R_(g, "#141414", o + i, 10 - i, 2, 1);
      }
    add("chevR", c, 420);
    add("chevL", mirror(c), 420);
  }
  {
    const [c, g] = mk(28, 14);
    ell(g, "#1a5e26", 14, 9, 13, 5);
    ell(g, "#2a8236", 10, 7, 8, 4);
    ell(g, "#2a8236", 19, 7, 7, 4);
    ell(g, "#46a450", 8, 5, 4, 2);
    add("bush", c, 650);
  }
  {
    const [c, g] = mk(48, 58);
    R_(g, "#5a3424", 21, 28, 5, 30);
    thick(g, "#5a3424", 23, 32, 12, 22, 3);
    thick(g, "#5a3424", 24, 30, 36, 20, 3);
    ell(g, "#c86888", 24, 20, 22, 14);
    ell(g, "#f0a0c0", 21, 17, 17, 11);
    ell(g, "#ffd0e0", 15, 12, 8, 5);
    const r = rng(3);
    for (let i = 0; i < 30; i++)
      R_(g, r() < 0.5 ? "#fff0f6" : "#b05878", (4 + r() * 40) | 0, (8 + r() * 24) | 0, 2, 1);
    add("sakura", c, 1300);
  }
  {
    const [c, g] = mk(16, 64);
    R_(g, "#4a2e14", 7, 56, 3, 8);
    ell(g, "#183c20", 8, 30, 7, 28);
    ell(g, "#2a5e30", 6, 28, 4, 24);
    add("cypress", c, 520);
  }
  {
    const [c, g] = mk(200, 60);
    R_(g, "#a8a8b4", 0, 0, 7, 60);
    R_(g, "#e0e0e8", 0, 0, 2, 60);
    R_(g, "#a8a8b4", 193, 0, 7, 60);
    R_(g, "#e0e0e8", 193, 0, 2, 60);
    R_(g, "#101018", 0, 4, 200, 24);
    for (let i = 0; i < 50; i++)
      (R_(g, i % 2 ? "#fff" : "#000", i * 4, 24, 4, 2), R_(g, i % 2 ? "#000" : "#fff", i * 4, 26, 4, 2));
    g.font = "8px " + F;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#f8d020";
    g.fillText("PATAGONIA MOTO RACING", 100, 14);
    add("gantry", c, 4700);
  }
  // novos
  {
    const [c, g] = mk(26, 16);
    const r = rng(9);
    for (let i = 0; i < 40; i++) {
      const x = (2 + r() * 22) | 0,
        h = (5 + r() * 10) | 0,
        lean = r() * 4 - 2;
      thick(g, r() < 0.5 ? "#d8c070" : r() < 0.5 ? "#b89a50" : "#e8d890", x, 15, x + lean, 15 - h, 1);
    }
    add("tussock", c, 520);
  }
  {
    const [c, g] = mk(34, 32);
    for (const [x, d] of [
      [10, 0],
      [13, 1],
      [21, 0],
      [24, 1],
    ])
      R_(g, d ? "#6a4628" : "#8a603a", x, 16, 2, 15);
    ell(g, "#b07a48", 17, 15, 10, 5);
    ell(g, "#c8905a", 16, 14, 9, 4);
    ell(g, "#f0e0c8", 17, 18, 7, 2);
    thick(g, "#c8905a", 24, 13, 27, 4, 4);
    ell(g, "#c8905a", 28, 4, 3, 2);
    R_(g, "#2a1a10", 29, 3, 1, 1);
    R_(g, "#a07040", 27, 0, 1, 2);
    R_(g, "#a07040", 29, 0, 1, 2);
    R_(g, "#a07040", 6, 12, 2, 3);
    add("guanaco", c, 760);
  }
  const tree = (cols, w, h, wd, seed) => {
    const [c, g] = mk(w, h);
    const r = rng(seed);
    R_(g, "#4a3020", (w / 2 - 2) | 0, (h * 0.55) | 0, 4, (h * 0.45) | 0);
    R_(g, "#6a4a30", (w / 2 - 2) | 0, (h * 0.55) | 0, 1, (h * 0.45) | 0);
    ell(g, cols[0], (w / 2) | 0, (h * 0.38) | 0, (w * 0.46) | 0, (h * 0.34) | 0);
    ell(g, cols[1], (w * 0.44) | 0, (h * 0.33) | 0, (w * 0.36) | 0, (h * 0.26) | 0);
    ell(g, cols[2], (w * 0.36) | 0, (h * 0.26) | 0, (w * 0.16) | 0, (h * 0.12) | 0);
    for (let i = 0; i < 40; i++)
      R_(
        g,
        r() < 0.5 ? cols[2] : cols[0],
        (w * 0.1 + r() * w * 0.8) | 0,
        (h * 0.08 + r() * h * 0.55) | 0,
        2,
        1,
      );
    return c;
  };
  add("lenga", tree(["#7a2a18", "#b04a20", "#e07a30"], 40, 52, 0, 4), 1100);
  add("autumn", tree(["#a85010", "#e08a20", "#f8c050"], 44, 56, 0, 5), 1200);
  add("autumn2", tree(["#8a2010", "#c83820", "#f07050"], 44, 56, 0, 6), 1200);
  add("oak", tree(["#1e4e20", "#2e7a2e", "#5aa84a"], 48, 52, 0, 7), 1300);
  {
    const [c, g] = mk(40, 12);
    R_(g, "#6a6a6a", 0, 3, 40, 9);
    for (let y = 3; y < 12; y += 3)
      for (let x = (y % 2) * 4; x < 40; x += 8) {
        R_(g, "#9a9a98", x, y, 7, 2);
        R_(g, "#505050", x + 7, y, 1, 3);
      }
    R_(g, "#4a8a3a", 0, 2, 40, 2);
    R_(g, "#6aaa4a", 0, 1, 40, 1);
    add("hedge", c, 1500);
  }
  {
    const [c, g] = mk(28, 16);
    const r = rng(12);
    for (let i = 0; i < 24; i++) {
      const x = (6 + r() * 16) | 0;
      thick(g, r() < 0.5 ? "#8a7a4a" : "#6a5a38", 14, 15, x + ((r() * 8 - 4) | 0), (2 + r() * 8) | 0, 1);
    }
    ell(g, "#7a6a40", 14, 12, 9, 3);
    add("shrubdry", c, 620);
  }
  {
    const [c, g] = mk(30, 22);
    for (let i = -5; i <= 5; i++) {
      thick(g, i % 2 ? "#4a7a6a" : "#6a9a8a", 15, 21, 15 + i * 2.6, 21 - 14 + Math.abs(i) * 1.4, 2);
    }
    ell(g, "#3a6a5a", 15, 20, 6, 2);
    add("agave", c, 620);
  }
}
