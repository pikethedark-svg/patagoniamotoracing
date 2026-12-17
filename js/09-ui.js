"use strict";
// HUD E UI

function txt(s, x, y, o = {}) {
  s = String(s);
  const z = o.z || 8,
    k = z / 8,
    tl = [],
    AC_ = { Ã: "A", Õ: "O", Ê: "E", Â: "A", Ô: "O", Á: "A", É: "E", Í: "I", Ó: "O", Ú: "U" };
  for (let i = 0; i < s.length; i++)
    if (AC_[s[i]]) tl.push([i, "ÃÕ".includes(s[i]) ? 1 : "ÁÉÍÓÚ".includes(s[i]) ? 2 : 0]);
  if (tl.length) s = s.replace(/[ÃÕÊÂÔÁÉÍÓÚ]/g, (c) => AC_[c]);
  ctx.font = z + "px " + F;
  ctx.textAlign = o.a || "left";
  ctx.textBaseline = "top";
  const x0 = o.a == "center" ? x - (s.length * z) / 2 : o.a == "right" ? x - s.length * z : x;
  const draw = (dx, c) => {
    ctx.fillStyle = c;
    ctx.fillText(s, x + dx, y + dx);
    for (const [i, t] of tl) {
      const b = x0 + i * z + dx;
      if (t == 2) {
        ctx.fillRect(b + 4 * k, y + dx - 3 * k, 2 * k, k);
        ctx.fillRect(b + 3 * k, y + dx - 2 * k, 2 * k, k);
      } else if (t) {
        ctx.fillRect(b + k, y + dx - 3 * k, 2 * k, k);
        ctx.fillRect(b + 5 * k, y + dx - 3 * k, k, k);
        ctx.fillRect(b, y + dx - 2 * k, k, k);
        ctx.fillRect(b + 3 * k, y + dx - 2 * k, 2 * k, k);
      } else {
        ctx.fillRect(b + 2 * k, y + dx - 3 * k, 3 * k, k);
        ctx.fillRect(b + k, y + dx - 2 * k, k, k);
        ctx.fillRect(b + 5 * k, y + dx - 2 * k, k, k);
      }
    }
  };
  if (o.sh !== 0) draw(z > 8 ? 2 : 1, o.sc || "#000");
  draw(0, o.c || "#fff");
}
// Caminho de retângulo arredondado (o canvas real é SS vezes maior, então meio pixel ainda aparece)
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// Desenha uma imagem 9-slice (cantos fixos, bordas e miolo esticados). im.slice em pixels da imagem.
function nine(im, x, y, w, h) {
  const s = im.slice,
    d = Math.min(s / UI_SCALE, w / 2, h / 2),
    iw = im.width,
    ih = im.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const sx = [0, s, iw - s, iw],
    sy = [0, s, ih - s, ih],
    dx = [x, x + d, x + w - d, x + w],
    dy = [y, y + d, y + h - d, y + h];
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) {
      const sw = sx[i + 1] - sx[i],
        sh = sy[j + 1] - sy[j],
        dw = dx[i + 1] - dx[i],
        dh = dy[j + 1] - dy[j];
      if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, sx[i], sy[j], sw, sh, dx[i], dy[j], dw, dh);
    }
  ctx.restore();
}
// Painel de vidro escuro com borda clara (ou a arte assets/ui/panel.png)
function panel(x, y, w, h, a = 0.85) {
  if (UI.panel) {
    ctx.globalAlpha = Math.min(1, a + 0.1);
    nine(UI.panel, x, y, w, h);
    ctx.globalAlpha = 1;
    return;
  }
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, `rgba(26,34,84,${a})`);
  g.addColorStop(1, `rgba(6,8,26,${a})`);
  rr(x, y, w, h, 4);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(140,160,255,.55)";
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 3.5);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.12)";
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 1.5);
  ctx.lineTo(x + w - 4, y + 1.5);
  ctx.stroke();
}
function arrow(x, y, d, c = "#f8d020") {
  ctx.fillStyle = c;
  for (let i = 0; i < 5; i++) ctx.fillRect(d > 0 ? x + i : x - i, y + i, 1, 10 - 2 * i);
}
// Item selecionável (botão/linha de menu). on = selecionado.
function item(x, y, w, h, fn, draw) {
  const i = ui.length;
  ui.push({ x, y, w, h, fn });
  const on = i === sel,
    skin = UI[on ? "button-on" : "button"];
  if (skin) {
    nine(skin, x, y, w, h);
    if (on) arrow(x - 7 - (Math.sin(T * 6) + 1) * 1.5, (y + (h - 10) / 2) | 0, 1);
  } else if (on) {
    ctx.save();
    ctx.shadowColor = "rgba(248,200,32,.65)";
    ctx.shadowBlur = 8 * SS;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#fff0a0");
    g.addColorStop(0.45, "#f8d020");
    g.addColorStop(1, "#d88a10");
    rr(x, y, w, h, 3);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    const p = (Math.sin(T * 6) + 1) * 1.5;
    arrow(x - 7 - p, (y + (h - 10) / 2) | 0, 1);
  } else {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "rgba(40,54,120,.92)");
    g.addColorStop(1, "rgba(12,16,44,.92)");
    rr(x, y, w, h, 3);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(120,140,240,.5)";
    rr(x + 0.5, y + 0.5, w - 1, h - 1, 2.5);
    ctx.stroke();
  }
  draw(on);
}
function btn(x, y, w, h, l, fn, dis) {
  item(x, y, w, h, fn, (on) =>
    txt(l, x + w / 2, y + (h - 8) / 2 + 1, {
      a: "center",
      c: on ? "#2a1600" : dis ? "#6a7090" : "#fff",
      sh: on ? 0 : 1,
    }),
  );
}const fmt = (t) =>
  Math.floor(t / 60) +
  "'" +
  String(Math.floor(t % 60)).padStart(2, "0") +
  '"' +
  String(Math.floor((t * 100) % 100)).padStart(2, "0");

function hud(Q) {
  const P = Q.P,
    B = Q.B,
    L = Q.tr.L;
  panel(3, 3, 72, 28);
  txt("POS", 8, 7, { c: "#f8d020" });
  txt(String(Q.rank), 8, 15, { z: 16 });
  txt("/" + (Q.cars.length + 1), Q.rank >= 10 ? 44 : 30, 21, { c: "#9aa8e0" });
  panel(108, 3, 104, 28);
  txt("VOLTA " + clamp(P.lap + 1, 1, Q.laps) + "/" + Q.laps, 160, 7, { a: "center", c: "#f8d020" });
  txt(fmt(Q.go ? Q.t : 0), 160, 18, { a: "center", c: "#9ef0ff" });
  panel(255, 3, 62, 28);
  txt(String(Math.round(P.speed * 0.032)), 311, 7, { a: "right", z: 16 });
  txt("KM/H", 311, 22, { a: "right", c: "#9aa8e0" });
  const prog = (x) => 66 + (mod(x, L) / L) * 188;
  R_(ctx, "rgba(0,0,0,.55)", 66, 34, 188, 5);
  R_(ctx, "#fff", 66, 34, 1, 5);
  R_(ctx, "#fff", 253, 34, 1, 5);
  for (const c of Q.cars) R_(ctx, c.col, prog(c.dist) | 0, 35, 2, 3);
  if (((Q.t * 6) | 0) % 2 || !Q.go) R_(ctx, "#fff", (prog(P.dist) | 0) - 1, 33, 4, 7);
  R_(ctx, "#f8d020", prog(P.dist) | 0, 34, 2, 5);
  panel(3, H - 27, 90, 24);
  const sp = P.speed / B.max,
    gear = clamp(Math.floor(sp * 6) + 1, 1, 6),
    rpm = P.speed < 50 ? 0.08 : clamp(((sp * 6) % 1) * 0.75 + 0.25, 0, 1);
  for (let i = 0; i < 10; i++)
    R_(
      ctx,
      i / 10 < rpm ? (i < 6 ? "#40e040" : i < 8 ? "#f8e040" : "#f04040") : "#1c2440",
      8 + i * 6,
      H - 22,
      5,
      14,
    );
  txt(String(gear), 72, H - 21, { z: 16, c: "#f8d020" });
  panel(W - 93, H - 27, 90, 24);
  txt("TURBO", W - 88, H - 23, { c: "#40d8f0" });
  for (let i = 0; i < Math.max(P.nit, B.nit); i++)
    R_(ctx, i < P.nit ? "#40d8f0" : "#1c2440", W - 88 + i * 10, H - 13, 8, 6);
  if (P.boost > 0) R_(ctx, "#ffa020", W - 88, H - 6, ((P.boost / B.bt) * 80) | 0, 2);
  if (P.draft > 0.5 && Q.go && !Q.end && ((Q.t * 4) | 0) % 2)
    txt("VÁCUO", W - 48, 40, { a: "center", c: "#9ef0ff" });
  if (Q.warn && Q.go && !Q.end && ((Q.t * 5) | 0) % 2) {
    panel(136, 42, 48, 18);
    for (let i = 0; i < 3; i++) arrow(Q.warn > 0 ? 148 + i * 8 : 172 - i * 8, 46, Q.warn, "#f8d020");
  }
  if (Q.cd > 0) {
    const ph = Math.ceil(Q.cd);
    if (ph <= 3) {
      panel(112, 42, 96, 46);
      for (let i = 0; i < 3; i++) ell(ctx, i < 4 - ph ? "#ff2020" : "#401010", 138 + i * 22, 56, 8, 8);
      txt(String(ph), 160, 68, { a: "center", z: 16, c: "#f8d020" });
    } else {
      panel(84, 46, 152, 30);
      txt("PREPARAR", 160, 51, { a: "center", c: "#f8d020" });
      txt("ACELERE NO VERDE!", 160, 63, { a: "center", c: "#9aa8e0" });
    }
  } else if (Q.go && Q.t < 1 && !Q.end) {
    panel(112, 42, 96, 46);
    for (let i = 0; i < 3; i++) ell(ctx, "#20ff40", 138 + i * 22, 56, 8, 8);
    txt("VAI!", 160, 68, { a: "center", z: 16, c: "#40ff60" });
  }
  if (Q.msgT > 0 && !Q.end)
    txt(Q.msg, 160, Q.msg.length > 12 ? 96 : 84, {
      a: "center",
      z: Q.msg.length > 16 ? 8 : 16,
      c: ((Q.t * 8) | 0) % 2 ? "#f8d020" : "#fff",
    });
  if (Q.end) {
    panel(60, 60, 200, 52);
    txt("CHEGADA!", 160, 68, { a: "center", z: 16, c: "#f8d020" });
    txt(Q.rank + "º LUGAR", 160, 92, { a: "center", c: Q.rank <= 3 ? "#40ff60" : "#fff" });
  }
}
// Título "MOTO RACING" com gradiente em faixas, estilo arcade
function arcadeWord(w, x, y, z, cs) {
  ctx.font = z + "px " + F;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#000";
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 4; dy++) ctx.fillText(w, x + dx, y + dy);
  const g = ctx.createLinearGradient(0, y, 0, y + z);
  g.addColorStop(0, cs[0]);
  g.addColorStop(0.35, cs[0]);
  g.addColorStop(0.36, cs[1]);
  g.addColorStop(0.68, cs[1]);
  g.addColorStop(0.69, cs[2]);
  g.addColorStop(1, cs[2]);
  ctx.fillStyle = g;
  ctx.fillText(w, x, y);
}
// Logo do Moto Grupo Patagonia (branca sobre preto: desenhada com "screen" o preto some)
// h = altura da logo; devolve a coordenada y logo abaixo do bloco.
function logo(y, h = 92, sub = 14) {
  if (LOGO && LOGO.width) {
    const w = (LOGO.width * h) / LOGO.height,
      x = 160 - w / 2;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if (LOGO_KEYED) {
      // sombra escura para destacar a logo sobre qualquer cenário
      ctx.shadowColor = "rgba(0,0,0,.85)";
      ctx.shadowBlur = 4 * SS;
      ctx.shadowOffsetY = 1.5 * SS;
    } else ctx.globalCompositeOperation = "screen";
    ctx.drawImage(LOGO, x, y, w, h);
    ctx.restore();
  } else {
    arcadeWord("PATAGONIA", 160, y + h / 2 - 12, 24, ["#fffbd0", "#f8d020", "#e87010"]);
  }
  if (sub) arcadeWord("MOTO RACING", 160, y + h - 4, sub, ["#ffd0c0", "#f04020", "#a01010"]);
  return y + h - 4 + sub;
}function minimap(tr, x, y, w, h) {
  const p = tr.map;
  let a = 1e9,
    b = -1e9,
    c = 1e9,
    d = -1e9;
  for (const [u, v] of p) {
    a = Math.min(a, u);
    b = Math.max(b, u);
    c = Math.min(c, v);
    d = Math.max(d, v);
  }
  const k = Math.min((w - 8) / (b - a || 1), (h - 8) / (d - c || 1));
  const ox = x + (w - (b - a) * k) / 2,
    oy = y + (h - (d - c) * k) / 2;
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 4;
  ctx.beginPath();
  p.forEach(([u, v], i) =>
    i ? ctx.lineTo(ox + (u - a) * k, oy + (v - c) * k) : ctx.moveTo(ox + (u - a) * k, oy + (v - c) * k),
  );
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = "#f8f8f8";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  R_(ctx, "#f04040", (ox + (p[0][0] - a) * k - 2) | 0, (oy + (p[0][1] - c) * k - 2) | 0, 5, 5);
}
function face(i, x, y, h = 18) {
  const im = FRONT[i];
  if (!im || !im.width) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, 16, h);
  ctx.clip();
  const sc = (h * 2) / im.height,
    w = im.width * sc,
    hx = im.width * 0.45 * sc;
  ctx.drawImage(im, x + 8 - hx, y, w, h * 2);
  ctx.restore();
}
function bars(x, y, l, v, c) {
  txt(l, x, y, { c: "#9aa8e0" });
  for (let i = 0; i < 10; i++) R_(ctx, i < v ? c : "#1c2440", x + i * 9, y + 10, 7, 6);
}

// Fundo das telas de menu: gradiente, faixas diagonais em movimento e vinheta
function bgPlain(c1 = "#101c58", c2 = "#040818") {
  if (UI["menu-bg"]) {
    const im = UI["menu-bg"],
      k = Math.max(W / im.width, H / im.height);
    ctx.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
    vignette(0.4);
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = "#fff";
  const o = (T * 14) % 40;
  for (let x = -H - 40 + o; x < W + 40; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.lineTo(x + 14, H);
    ctx.lineTo(x + 14 + H, 0);
    ctx.lineTo(x + H, 0);
    ctx.fill();
  }
  ctx.restore();
  vignette(0.55);
}
function vignette(a) {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}