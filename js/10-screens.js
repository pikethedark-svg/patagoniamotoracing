"use strict";
// TELAS

const SC = {};
// Escurece o topo e a base da corrida de demonstração (efeito cinema)
function cinema(top, bottom) {
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(2,3,12,${top})`);
  g.addColorStop(0.5, "rgba(2,3,12,.25)");
  g.addColorStop(1, `rgba(2,3,12,${bottom})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  vignette(0.6);
}
SC.title = {
  draw() {
    upRace(D, DT);
    drawRace(D, DT);
    cinema(0.85, 0.9);
    const intro = Math.min(1, T * 1.5),
      ease = 1 - (1 - intro) ** 3;
    ctx.globalAlpha = ease;
    const yb = logo(8 - (1 - ease) * 20 + Math.sin(T * 2) * 1.5, 118, 16);
    ctx.globalAlpha = 1;
    txt("CAMPEONATO DO MOTO GRUPO", 160, yb + 10, { a: "center", c: "#9ef0ff" });
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(T * 4);
    txt("TOQUE PARA COMEÇAR", 160, 186, { a: "center", c: "#fff" });
    ctx.globalAlpha = 1;
    txt("v2.0", 314, 212, { a: "right", c: "#5a6898", sh: 0 });
    ui.push({
      x: 0,
      y: 0,
      w: W,
      h: H,
      fn: () => {
        beep(880, 0.1);
        buzz(20);
        setScr("menu");
      },
    });
  },
};
SC.menu = {
  draw() {
    upRace(D, DT);
    drawRace(D, DT);
    cinema(0.9, 0.85);
    const yb = logo(4, 74, 11);
    const it = [];
    if (S && S.race < TR.length) it.push(["CONTINUAR  " + (S.race + 1) + "/" + TR.length, () => setScr("hub")]);
    it.push(
      [
        "NOVO CAMPEONATO",
        () => {
          BS.next = "champ";
          setScr("bike");
        },
      ],
      [
        "CORRIDA LIVRE",
        () => {
          BS.next = "free";
          setScr("bike");
        },
      ],
      ["OPÇÕES", () => setScr("opts")],
    );
    const y0 = yb + 10,
      gap = Math.min(25, (H - 16 - y0) / it.length);
    it.forEach(([l, f], i) => btn(70, y0 + i * gap, 180, 19, l, f));
  },
  back() {
    setScr("title");
  },
};SC.opts = {
  draw() {
    bgPlain();
    txt("OPÇÕES", 160, 14, { a: "center", z: 16, c: "#f8d020" });
    const rows = [
      ["DIFICULDADE", DIFFN[O.diff], () => (O.diff = (O.diff + 1) % 3)],
      ["ACELERADOR", O.auto ? "AUTOMÁTICO" : "MANUAL", () => (O.auto ^= 1)],
      ["VOLTAS", String(O.laps), () => (O.laps = O.laps >= 5 ? 2 : O.laps + 1)],
      [
        "MÚSICA",
        O.mus ? "SIM" : "NÃO",
        () => {
          O.mus ^= 1;
        },
      ],
      ["EFEITOS", O.sfx ? "SIM" : "NÃO", () => (O.sfx ^= 1)],
      ["VIBRAÇÃO", O.vib ? "SIM" : "NÃO", () => (O.vib ^= 1) && buzz(40)],
    ];
    rows.forEach(([l, v, f], i) =>
      item(
        24,
        38 + i * 21,
        272,
        18,
        () => {
          f();
          beep(660, 0.06);
          save();
        },
        (on) => {
          txt(l, 32, 43 + i * 21, { c: on ? "#101010" : "#fff", sh: on ? 0 : 1 });
          txt(v, 288, 43 + i * 21, { a: "right", c: on ? "#801010" : "#f8d020", sh: on ? 0 : 1 });
        },
      ),
    );
    btn(100, 172, 120, 18, "VOLTAR", () => setScr("menu"));
    txt("MANUAL: SEGURE ACEL PARA ANDAR", 160, 202, { a: "center", c: "#8090c0" });
  },
  back() {
    setScr("menu");
  },
};
SC.bike = {
  draw() {
    bgPlain();
    txt("ESCOLHA SEU PILOTO", 160, 8, { a: "center", z: 16, c: "#f8d020" });
    const b = BIKES[BS.i],
      im = FRONT[BS.i];
    panel(10, 30, 130, 142, 0.6);
    ell(ctx, "#2a3a80", 75, 156, 54, 9);
    ell(ctx, "#3a4ea8", 75, 154, 50, 7);
    if (BS.rev > 0) BS.rev -= DT;
    const rev = BS.rev > 0;
    if (im && im.width) {
      const k = Math.min(124 / im.width, 118 / im.height),
        w = Math.round(im.width * k),
        h = Math.round(im.height * k),
        vib = rev ? Math.random() * 4 - 2 : (((T * 30) | 0) % 2) * 0.5,
        ix = ((75 - w / 2) | 0) + (rev ? Math.random() * 2 - 1 : 0),
        iy = 158 - h + vib;
      ctx.drawImage(im, ix | 0, iy | 0, w, h);
      if (Math.random() < (rev ? 0.9 : 0.25))
        PARTS.push({
          x: ix + w * (0.15 + Math.random() * 0.7),
          y: iy + h * 0.92,
          vx: Math.random() * 30 - 15,
          vy: -10 - Math.random() * 20,
          l: 1,
          c: "rgba(210,210,220,.5)",
          z: 2,
          s: 2,
        });
      const pulse = 0.45 + 0.35 * Math.sin(T * 6) + (rev ? 0.4 : 0);
      for (const [lx, ly, s] of LIGHTS[BS.i] || []) {
        ctx.globalAlpha = clamp(pulse * 0.5, 0, 1);
        ell(ctx, "#fff6c0", (ix + lx * w) | 0, (iy + ly * h) | 0, (5 + s * 6) | 0, (4 + s * 4) | 0);
        ctx.globalAlpha = clamp(pulse * 0.3, 0, 1);
        ell(ctx, "#fff6c0", (ix + lx * w) | 0, (iy + ly * h) | 0, (9 + s * 8) | 0, (6 + s * 6) | 0);
        ctx.globalAlpha = 1;
      }
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(11, 31, 128, 140);
    ctx.clip();
    drawParts(DT);
    ctx.restore();
    txt(b.f, 150, 34, { c: "#fff" });
    txt('"' + b.a + '"', 150, 46, { c: b.col });
    txt(b.d, 150, 60, { c: "#9aa8e0" });
    bars(150, 76, "VELOCIDADE", clamp(Math.round((b.max - 7700) / 80), 1, 10), "#f04040");
    bars(150, 96, "ACELERAÇÃO", clamp(Math.round((b.acc - 0.6) * 14), 1, 10), "#f8d020");
    bars(150, 116, "CURVAS", clamp(Math.round((b.grip - 0.6) * 12), 1, 10), "#40e040");
    bars(150, 136, "TURBO", b.nit * 2, "#40d8f0");
    item(
      14,
      84,
      16,
      20,
      () => chg(-1),
      () => arrow(25, 89, -1, "#fff"),
    );
    item(
      120,
      84,
      16,
      20,
      () => chg(1),
      () => arrow(125, 89, 1, "#fff"),
    );
    btn(150, 166, 150, 20, "CONFIRMAR", () => pickBike());
    btn(10, 190, 90, 18, "VOLTAR", () => setScr("menu"));
    if (rev) {
      ctx.globalAlpha = Math.max(0, BS.rev - 0.2) * 0.8;
      R_(ctx, "#fff", 0, 0, W, H);
      ctx.globalAlpha = 1;
      txt("VRUUUM!", 75, 40, { a: "center", z: 16, c: "#f8d020" });
    }
    for (let i = 0; i < BIKES.length; i++) R_(ctx, i == BS.i ? "#f8d020" : "#3a4880", 75 - BIKES.length * 3 + i * 6, 177, 4, 4);
  },
  left() {
    chg(-1);
  },
  right() {
    chg(1);
  },
  ok() {
    pickBike();
  },
  back() {
    setScr("menu");
  },
};
function chg(d) {
  if (BS.rev > 0) return;
  BS.i = mod(BS.i + d, BIKES.length);
  PARTS = [];
  beep(520, 0.06);
  sel = 2;
}
function pickBike() {
  if (BS.rev > 0) return;
  BS.rev = 0.8;
  noise(0.7, 0.3, 500);
  beep(70, 0.7, "sawtooth", 0.2, 220);
  setTimeout(() => {
    BS.rev = 0;
    PARTS = [];
    if (BS.next == "champ") {
      S = newChamp(BS.i);
      save();
      setScr("hub");
    } else setScr("tracks");
  }, 750);
}
SC.tracks = {
  draw() {
    bgPlain();
    const pg = TP,
      n = 8,
      ps = Math.ceil(TR.length / n);
    txt("ESCOLHA A PISTA", 160, 6, { a: "center", z: 16, c: "#f8d020" });
    txt("PÁGINA " + (pg + 1) + "/" + ps, 160, 24, { a: "center", c: "#9aa8e0" });
    TR.slice(pg * n, pg * n + n).forEach((t, j) => {
      const i = pg * n + j;
      item(
        16,
        36 + j * 19,
        288,
        16,
        () => startRace(i, "free"),
        (on) => {
          txt(t.c, 22, 40 + j * 19, { c: on ? "#801010" : "#9ef0ff", sh: on ? 0 : 1 });
          txt(t.n, 302, 40 + j * 19, { a: "right", c: on ? "#101010" : "#fff", sh: on ? 0 : 1 });
        },
      );
    });
    btn(16, 194, 84, 20, "ANTERIOR", () => {
      TP = mod(TP - 1, ps);
    });
    btn(118, 194, 84, 20, "VOLTAR", () => setScr("bike"));
    btn(220, 194, 84, 20, "PRÓXIMA", () => {
      TP = mod(TP + 1, ps);
    });
  },
  back() {
    setScr("bike");
  },
};
function place() {
  const o = S.pts.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]);
  return o.findIndex((a) => a[1] == S.bike) + 1;
}
SC.hub = {
  draw() {
    const t = TR[S.race],
      tr = buildTrack(S.race);
    bgPlain("#3a1050", "#080418");
    txt("CAMPEONATO", 160, 6, { a: "center", z: 16, c: "#f8d020" });
    panel(8, 28, 150, 118, 0.7);
    txt("CORRIDA " + (S.race + 1) + " DE " + TR.length, 14, 34, { c: "#9aa8e0" });
    const big = t.c.length <= 8;
    txt(t.c, 14, 48, { z: big ? 16 : 8, c: "#fff" });
    txt(t.n, 14, big ? 70 : 62, { c: "#f8d020" });
    txt("CLIMA: " + t.w, 14, 86, { c: "#9ef0ff" });
    txt("VOLTAS: " + O.laps, 14, 98, { c: "#9ef0ff" });
    txt(BIKES[S.bike].n, 14, 110, { c: BIKES[S.bike].col });
    txt("MÍNIMO: " + qualFor(S.race) + "º LUGAR", 14, 128, { c: "#f0a0a0" });
    panel(164, 28, 148, 118, 0.7);
    minimap(tr, 168, 32, 140, 92);
    {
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
      const k = Math.min(132 / (b - a || 1), 84 / (d - c || 1)),
        ox = 168 + (140 - (b - a) * k) / 2,
        oy = 32 + (92 - (d - c) * k) / 2,
        q = p[((T * 60) | 0) % p.length];
      ell(ctx, "#f8d020", (ox + (q[0] - a) * k) | 0, (oy + (q[1] - c) * k) | 0, 3, 3);
    }
    txt("POS. GERAL " + place() + "º", 238, 130, { a: "center", c: "#fff" });
    txt("$ " + S.money.toLocaleString("pt-BR"), 160, 152, { a: "center", c: "#40ff60" });
    btn(12, 166, 144, 20, "CORRER", () => startRace(S.race, "champ"));
    btn(164, 166, 144, 20, "OFICINA", () => setScr("shop"));
    btn(12, 192, 144, 20, "CLASSIFICAÇÃO", () => {
      STB = "hub";
      setScr("stand");
    });
    btn(164, 192, 144, 20, "SALVAR E SAIR", () => {
      save();
      setScr("menu");
    });
  },
  back() {
    setScr("menu");
  },
};
SC.shop = {
  draw() {
    bgPlain("#103a30", "#04140e");
    txt("OFICINA", 100, 6, { a: "center", z: 16, c: "#f8d020" });
    txt("$ " + S.money.toLocaleString("pt-BR"), 308, 10, { a: "right", c: "#40ff60" });
    // uma linha por peça; a descrição da peça selecionada aparece no rodapé
    UP.forEach(([k, n], i) => {
      const lv = S.up[k],
        pr = lv < MAXLV ? PRICE[lv] : 0,
        can = lv < MAXLV && S.money >= pr,
        y = 26 + i * 22;
      item(
        8,
        y,
        304,
        20,
        () => buy(k),
        (on) => {
          txt(n, 16, y + 6, { c: on ? "#2a1600" : "#fff", sh: on ? 0 : 1 });
          for (let j = 0; j < MAXLV; j++)
            R_(ctx, j < lv ? "#40e040" : on ? "#806000" : "#1c2440", 150 + j * 10, y + 5, 8, 10);
          txt(lv < MAXLV ? "$" + pr.toLocaleString("pt-BR") : "MÁX", 304, y + 6, {
            a: "right",
            c: on ? (can ? "#105010" : "#801010") : can ? "#40ff60" : lv < MAXLV ? "#f06060" : "#f8d020",
            sh: on ? 0 : 1,
          });
        },
      );
    });
    if (UP[sel]) txt(UP[sel][2], 160, 184, { a: "center", c: "#9ef0ff" });
    btn(110, 198, 100, 20, "VOLTAR", () => setScr("hub"));
  },
  back() {
    setScr("hub");
  },
};
function buy(k) {
  const lv = S.up[k];
  if (lv >= MAXLV) {
    beep(200, 0.15);
    return;
  }
  const p = PRICE[lv];
  if (S.money < p) {
    beep(140, 0.25, "sawtooth", 0.15);
    return;
  }
  S.money -= p;
  S.up[k]++;
  beep(660, 0.08);
  setTimeout(() => beep(990, 0.15), 80);
  save();
}
SC.results = {
  draw() {
    bgPlain();
    const r = RES;
    txt("RESULTADO", 160, 4, { a: "center", z: 16, c: "#f8d020" });
    r.all.forEach((a, i) => {
      const rh = Math.min(19, Math.floor(138 / r.all.length)),
        y = 30 + i * rh,
        bo = a.pos == 1 ? Math.abs(Math.sin(T * 5)) * -3 : 0;
      if (a.me) R_(ctx, "rgba(248,208,32,.3)", 8, y - 5, 304, rh - 1);
      txt(a.pos + "º", 30, y, { a: "right", c: a.pos <= 3 ? "#f8d020" : "#fff" });
      face(a.idx, 36, y - 5 + bo, rh - 2);
      txt(a.n, 56, y, { c: a.me ? "#f8d020" : "#fff" });
      txt(fmt(a.t), 196, y, { c: "#9ef0ff" });
      txt(r.mode == "champ" ? "+" + a.pts : "", 300, y, { a: "right", c: "#40ff60" });
    });
    let m =
      r.mode == "champ"
        ? r.q
          ? "PRÊMIO $" + r.me.cash.toLocaleString("pt-BR")
          : "NÃO CLASSIFICOU! $" + r.me.cash.toLocaleString("pt-BR")
        : "MELHOR VOLTA " + fmt(r.best);
    txt(m, 160, 168, { a: "center", c: r.q ? "#40ff60" : "#f06060" });
    drawParts(DT);
    btn(90, 190, 140, 20, "CONTINUAR", () => {
      PARTS = [];
      if (r.mode == "champ") {
        STB = "after";
        setScr("stand");
      } else setScr("menu");
    });
  },
  ok() {
    ui[0] && ui[0].fn();
  },
};
SC.stand = {
  draw() {
    bgPlain("#3a1050", "#080418");
    txt("CLASSIFICAÇÃO", 160, 8, { a: "center", z: 16, c: "#f8d020" });
    const o = S.pts.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]);
    o.forEach(([p, i], k) => {
      const rh = Math.min(19, Math.floor(148 / o.length)),
        y = 34 + k * rh,
        me = i == S.bike;
      if (me) R_(ctx, "rgba(248,208,32,.3)", 8, y - 5, 304, rh - 1);
      txt(k + 1 + "º", 30, y, { a: "right" });
      face(i, 36, y - 5, rh - 2);
      txt(BIKES[i].n + (me ? " (VOCÊ)" : ""), 56, y, { c: me ? "#f8d020" : "#fff" });
      txt(p + " PTS", 300, y, { a: "right", c: "#40ff60" });
    });
    btn(90, 190, 140, 20, "CONTINUAR", () => {
      if (STB == "after" && S.race >= TR.length) setScr("end");
      else setScr("hub");
    });
  },
  back() {
    setScr("hub");
  },
};
SC.end = {
  draw() {
    bgPlain("#504010", "#100800");
    const p = place();
    txt(p == 1 ? "CAMPEÃO!" : "FIM DO CAMPEONATO", 160, 10, { a: "center", z: 16, c: "#f8d020" });
    if (Math.random() < 0.5 && p <= 3)
      PARTS.push({
        x: Math.random() * W,
        y: -4,
        vx: Math.random() * 20 - 10,
        vy: 40 + Math.random() * 40,
        l: 5,
        c: ["#f8d020", "#f04040", "#40e0f0", "#40ff60"][(Math.random() * 4) | 0],
        z: 4,
        s: 2,
      });
    drawParts(DT);
    const im = FRONT[S.bike];
    if (im && im.width) {
      const h = 96,
        w = (im.width * h) / im.height;
      ctx.drawImage(im, (60 - w / 2) | 0, (40 + Math.abs(Math.sin(T * 3)) * -4) | 0, w | 0, h);
    }
    const c = p == 1 ? "#f8d020" : p == 2 ? "#d0d0e0" : p == 3 ? "#d08040" : "#808090";
    ell(ctx, c, 232, 66, 26, 18);
    R_(ctx, "#000", 206, 48, 52, 8);
    ell(ctx, shade(c, 1.3), 224, 62, 6, 6);
    R_(ctx, c, 227, 84, 10, 16);
    R_(ctx, shade(c, 0.7), 214, 100, 36, 9);
    txt(String(p), 232, 58, { a: "center", z: 16, c: shade(c, 0.6), sh: 0 });
    txt(BIKES[S.bike].n, 160, 146, { a: "center", c: BIKES[S.bike].col });
    txt("POSIÇÃO FINAL: " + p + "º", 160, 160, { a: "center", c: "#fff" });
    txt("PONTOS: " + S.pts[S.bike], 160, 172, { a: "center", c: "#40ff60" });
    btn(90, 190, 140, 20, "MENU", () => {
      S = null;
      PARTS = [];
      save();
      setScr("menu");
    });
  },
};
SC.race = {
  draw() {
    upRace(R, DT);
    drawRace(R, DT);
    hud(R);
  },
};
SC.pause = {
  draw() {
    drawRace(R, 0);
    hud(R);
    ctx.fillStyle = "rgba(0,0,20,.55)";
    ctx.fillRect(0, 0, W, H);
    panel(80, 50, 160, 124);
    txt("PAUSA", 160, 60, { a: "center", z: 16, c: "#f8d020" });
    btn(96, 86, 128, 20, "CONTINUAR", () => {
      setScr("race");
    });
    btn(96, 112, 128, 20, "REINICIAR", () => startRace(R.ti, R.mode));
    btn(96, 138, 128, 20, "SAIR", () => setScr(R.mode == "champ" ? "hub" : "menu"));
  },
  back() {
    setScr("race");
  },
};
function startRace(ti, m) {
  R = makeRace(ti, m);
  setScr("race");
}
