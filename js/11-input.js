"use strict";
// ENTRADA

function press(k) {
  audioInit();
  if (scr == "race") {
    if (k == "p" || k == "back") setScr("pause", 0);
    return;
  }
  const h = SC[scr] || {};
  if (k == "l" && h.left) return h.left();
  if (k == "r" && h.right) return h.right();
  if (k == "l" || k == "u") {
    sel = mod(sel - 1, Math.max(1, ui.length));
    beep(440, 0.04);
  } else if (k == "r" || k == "d") {
    sel = mod(sel + 1, Math.max(1, ui.length));
    beep(440, 0.04);
  } else if (k == "a" || k == "n" || k == "ok") {
    if (scr == "bike") h.ok();
    else if (ui[sel]) ui[sel].fn();
  } else if (k == "b" || k == "back" || k == "p") {
    if (h.back) h.back();
  }
}
function syncK() {
  for (const k in K) K[k] = 0;
  for (const id in TK) if (TK[id]) K[TK[id]] = 1;
  for (const k in KB) if (KB[k]) K[k] = 1;
  document
    .querySelectorAll("#pad .b")
    .forEach((b) => b.classList.toggle("on", !!Object.values(TK).includes(b.dataset.k)));
}
const KM = {
  ArrowLeft: "l",
  ArrowRight: "r",
  ArrowUp: "a",
  ArrowDown: "b",
  z: "a",
  x: "b",
  c: "n",
  " ": "n",
  Shift: "n",
};
addEventListener("keydown", (e) => {
  if (e.repeat) {
    if (KM[e.key]) e.preventDefault();
    return;
  }
  audioInit();
  if (scr == "race") {
    if (KM[e.key]) {
      KB[KM[e.key]] = 1;
      e.preventDefault();
    }
    if (e.key == "Escape" || e.key == "p" || e.key == "Enter") press("p");
  } else {
    const m = {
      ArrowLeft: "l",
      ArrowRight: "r",
      ArrowUp: "u",
      ArrowDown: "d",
      Enter: "ok",
      " ": "ok",
      z: "ok",
      Escape: "back",
      x: "back",
      Backspace: "back",
    }[e.key];
    if (m) {
      e.preventDefault();
      if (scr == "bike" && (m == "u" || m == "d")) return;
      press(m);
    }
  }
  syncK();
});
addEventListener("keyup", (e) => {
  if (KM[e.key]) KB[KM[e.key]] = 0;
  syncK();
});
document.querySelectorAll("#pad .b").forEach((b) => {
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    TK[e.pointerId] = b.dataset.k;
    syncK();
    press(b.dataset.k);
  });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
});
addEventListener("pointermove", (e) => {
  if (!(e.pointerId in TK) || !TK[e.pointerId]) return;
  const el = document.elementFromPoint(e.clientX, e.clientY),
    k = el && el.closest && el.closest("#pad .b");
  if (k && k.dataset.k != TK[e.pointerId] && "lranb".includes(k.dataset.k)) {
    TK[e.pointerId] = k.dataset.k;
    syncK();
    if (scr != "race") press(k.dataset.k);
  }
});
const up = (e) => {
  if (e.pointerId in TK) {
    delete TK[e.pointerId];
    syncK();
  }
};
addEventListener("pointerup", up);
addEventListener("pointercancel", up);
cv.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  audioInit();
  const r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * W,
    y = ((e.clientY - r.top) / r.height) * H;
  if (scr == "race") {
    if (x > W - 70 && y < 40) press("p");
    return;
  }
  for (let i = ui.length - 1; i >= 0; i--) {
    const u = ui[i];
    if (x >= u.x && x < u.x + u.w && y >= u.y && y < u.y + u.h) {
      if (scr != "title") sel = i;
      u.fn();
      return;
    }
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (scr == "race") setScr("pause");
    if (AC) AC.suspend();
  } else if (AC) AC.resume();
});
// Ajusta o canvas ao espaço disponível e escolhe a resolução interna (SS) pela densidade da tela.
function resize() {
  const s = document.getElementById("scr").getBoundingClientRect(),
    k = Math.min(s.width / W, s.height / H),
    cw = Math.floor(W * k),
    ch = Math.floor(H * k);
  cv.style.width = cw + "px";
  cv.style.height = ch + "px";
  placeBrand(s);
  const ss = clamp(Math.round((cw * (window.devicePixelRatio || 1)) / W), 1, 3);
  if (ss != SS || cv.width != W * ss) {
    SS = ss;
    cv.width = W * SS;
    cv.height = H * SS;
  }
}
// No modo retrato sobra espaço acima do jogo: mostra a logo do Moto Grupo ali.
function placeBrand(s) {
  const el = document.getElementById("brand"),
    free = cv.getBoundingClientRect().top - s.top,
    app = document.getElementById("app").getBoundingClientRect();
  if (!LOGO || free < 90 || innerWidth > innerHeight) {
    el.style.display = "none";
    return;
  }
  const h = Math.min(free - 24, s.width * 0.62),
    w = (h * LOGO.width) / LOGO.height,
    dpr = window.devicePixelRatio || 1;
  el.width = Math.round(w * dpr);
  el.height = Math.round(h * dpr);
  el.style.width = w + "px";
  el.style.height = h + "px";
  el.style.top = s.top - app.top + (free - h) / 2 + "px"; // centrada no espaço livre
  el.style.display = "block";
  const g = el.getContext("2d");
  if (!LOGO_KEYED) g.globalCompositeOperation = "screen";
  g.drawImage(LOGO, 0, 0, el.width, el.height);
}
addEventListener("resize", resize);
addEventListener("orientationchange", () => setTimeout(resize, 120));
// Tela cheia no primeiro toque (celular) e tela sempre acesa durante a corrida
let wakeLock = null;
function goFullscreen() {
  const el = document.documentElement;
  if (document.fullscreenElement || !el.requestFullscreen || !matchMedia("(pointer:coarse)").matches) return;
  el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
}
async function keepAwake(on) {
  try {
    if (on && !wakeLock && navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen");
    else if (!on && wakeLock) {
      wakeLock.release();
      wakeLock = null;
    }
  } catch (e) {}
}
addEventListener("pointerdown", goFullscreen, { once: true });
