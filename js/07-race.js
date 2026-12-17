"use strict";
// ATUALIZAÇÃO DA CORRIDA

const K = { l: 0, r: 0, a: 0, b: 0, n: 0, p: 0 },
  TK = {},
  KB = {};
function msg(Q, s, t = 2.2) {
  Q.msg = s;
  Q.msgT = t;
}
function curveAhead(tr, z, a, b) {
  let m = 0;
  for (let i = a; i < b; i++) {
    const c = tr.S[Math.floor(mod(z, tr.L) / segL + i) % tr.N].curve;
    if (Math.abs(c) > Math.abs(m)) m = c;
  }
  return m;
}
function aiDrive(Q, race) {
  const P = Q.P,
    B = Q.B,
    tr = Q.tr,
    L = tr.L,
    sp = P.speed / B.max,
    seg = tr.S[Math.floor(mod(P.dist + pZ, L) / segL) % tr.N];
  const sr = 2.3 * Math.min(1, 0.35 + sp) * B.grip,
    cen = (2 * sp * sp * seg.curve * 0.26 * Q.wet) / B.grip,
    cm = Math.abs(curveAhead(tr, P.dist + pZ, 0, race ? 22 : 12));
  const safe = cm < 0.5 ? 9 : Math.sqrt((2.3 * B.grip * 0.92) / ((2 * 0.26 * cm * Q.wet) / B.grip));
  let tx = race ? P.x * 0.95 : 0;
  for (const c of Q.cars) {
    const d = mod(c.dist - P.dist + L / 2, L) - L / 2;
    if (d > 0 && d < 1500 && Math.abs(c.x - P.x) < 0.28) {
      tx = c.x > 0 ? c.x - 0.5 : c.x + 0.5;
      break;
    }
  }
  tx = clamp(tx, -0.8, 0.8);
  const st = clamp((cen + (tx - P.x) * 3.2 - P.vx * 0.25) / sr, -1, 1);
  return race
    ? { st, thr: sp < safe, brk: sp > safe + 0.1, tur: cm < 1 && sp > 0.85 }
    : { st, thr: sp < (Q.mode == "demo" ? 0.72 : 0.6), brk: 0, tur: 0 };
}
function emit(n, f) {
  for (let i = 0; i < n; i++) PARTS.push(f(i));
}
function upRace(Q, dt) {
  const P = Q.P,
    B = Q.B,
    tr = Q.tr,
    L = tr.L,
    th = tr.th,
    demo = Q.mode == "demo";
  Q.t += dt;
  if (Q.msgT > 0) Q.msgT -= dt;
  for (const k of ["hit", "shake", "wob"]) if (P[k] > 0) P[k] -= dt;
  if (Q.cd > 0) {
    const a = Math.ceil(Q.cd);
    if (K.a && !Q.aP) Q.aT = Q.cd;
    Q.aP = K.a;
    Q.cd -= dt;
    const b = Math.ceil(Q.cd);
    if (b != a && a <= 4) {
      if (b > 0) {
          beep(440, 0.18, "square", 0.18);
          buzz(25);
        }
      else {
        beep(880, 0.5, "square", 0.2);
        Q.go = 1;
        Q.t = 0;
        if (K.a && Q.aT != null && Q.aT < 0.55) {
          P.boost = 1.3;
          P.bm = 1.25;
          msg(Q, "LARGADA PERFEITA!");
          noise(0.5, 0.2, 2500);
        }
      }
    }
    engine(!demo, K.a ? 0.55 + Math.random() * 0.1 : 0.12);
    return;
  }
  const pos = mod(P.dist, L),
    seg = tr.S[Math.floor(mod(pos + pZ, L) / segL) % tr.N],
    sp = P.speed / B.max,
    auto = demo || Q.end;
  const sr = 2.3 * Math.min(1, 0.35 + sp) * B.grip,
    cen = (2 * sp * sp * seg.curve * 0.26 * Q.wet) / B.grip;
  let st, thr, brk, tur;
  if (auto) {
    ({ st, thr, brk, tur } = aiDrive(Q, false));
  } else if (Q.bot) {
    ({ st, thr, brk, tur } = aiDrive(Q, true));
  } else {
    st = K.r - K.l;
    thr = O.auto ? !K.b : K.a;
    brk = K.b;
    tur = K.n;
  }
  // inércia lateral
  P.vx += (st * sr - P.vx) * Math.min(1, dt * (7 + 3 * B.grip));
  P.x += (P.vx - cen) * dt;
  P.x = clamp(P.x, -2.6, 2.6);
  P.lean = lerp(
    P.lean,
    clamp((P.vx - cen * 0.3) * 0.16 + seg.curve * sp * 0.025, -0.42, 0.42),
    Math.min(1, dt * 8),
  );
  P.st = st;
  if (!auto && tur && !Q.nH && P.nit > 0 && P.boost <= 0) {
    P.nit--;
    P.boost = B.bt;
    P.bm = B.bmul;
    noise(0.6, 0.25, 2500);
    beep(200, 0.6, "sawtooth", 0.12, 900);
    msg(Q, "TURBO!", 1.2);
    buzz(40);
  }
  Q.nH = tur;
  if (P.boost > 0) P.boost -= dt;
  // vácuo
  let df = 0;
  for (const c of Q.cars) {
    const d = mod(c.dist - P.dist + L / 2, L) - L / 2;
    if (d > 260 && d < 1500 && Math.abs(c.x - P.x) < 0.2) {
      df = 1;
      break;
    }
  }
  P.draft = lerp(P.draft, df, Math.min(1, dt * 3));
  const vmax = B.max * (P.boost > 0 ? P.bm : 1) * (1 + 0.06 * P.draft),
    acc = (B.max / 4.5) * B.acc * (P.boost > 0 ? 2.2 : 1) * (1 + 0.4 * P.draft);
  if (brk) P.speed -= B.max * 1.1 * B.brk * dt;
  else if (thr && P.speed < vmax) P.speed += acc * dt * (1 - (0.55 * P.speed) / vmax);
  else P.speed -= (B.max / 5) * dt * (P.speed > vmax ? 1.6 : 1);
  const off = Math.abs(P.x) > 1.1;
  if (th.rail && Math.abs(P.x) > 1.12) {
    const s = Math.sign(P.x);
    P.x = s * 1.12;
    P.vx = -s * 0.6;
    if (P.speed > 1500 && P.hit <= 0) {
      P.hit = 0.35; buzz(P.hit > 0.5 ? 120 : 60);
      noise(0.2, 0.35, 3000, 1);
      P.wob = 0.4;
    }
    P.speed *= 1 - dt * 2.5;
    P.shake = 0.15;
    emit(3, () => ({
      x: W / 2 + s * 22,
      y: H - 30 + Math.random() * 10,
      vx: -s * (30 + Math.random() * 60),
      vy: -20 - Math.random() * 40,
      l: 0.3,
      c: Math.random() < 0.5 ? "#fff8a0" : "#ffb020",
      z: 1,
    }));
  } else if (off) {
    const lim = B.max * (0.3 + 0.04 * B.cha);
    if (P.speed > lim) P.speed -= B.max * 0.65 * dt;
    if (P.speed > 500) {
      P.shake = 0.1;
      if (Math.random() < 0.6)
        emit(1, () => ({
          x: W / 2 + (Math.random() * 20 - 10),
          y: H - 6,
          vx: Math.random() * 40 - 20,
          vy: -10 - Math.random() * 25,
          l: 0.6,
          c: th.grass[0],
          z: 3,
          g: 1,
        }));
    }
    for (const s of seg.spr) {
      if (s.k == "gantry") continue;
      const w = SP[s.k].w / roadW;
      if (Math.abs(P.x - s.o) < ((0.13 + w) / 2) * 0.8) {
        if (P.hit <= 0) {
          noise(0.35, 0.4, 600);
          beep(90, 0.25, "sawtooth", 0.2, 40);
          P.hit = 0.6; buzz(P.hit > 0.5 ? 120 : 60);
          P.wob = 0.8;
        }
        P.speed = Math.min(P.speed, B.max * 0.12);
        P.x += P.x > s.o ? 0.04 : -0.04;
        P.shake = 0.4;
      }
    }
  }
  P.speed = clamp(P.speed, 0, B.max * 1.45);
  const all = [P, ...Q.cars];
  // rivais
  for (const c of Q.cars) {
    if (!Q.go) break;
    const gap = mod(c.dist - P.dist + L / 2, L) - L / 2,
      abs = c.dist - P.dist,
      rub =
        demo || c.fin || Q.end ? 1 : abs < -L * 0.12 ? 1.07 : abs < -600 ? 1.02 : 1; // rivais atrasados apertam; nunca aliviam para quem lidera
    const cs = tr.S[Math.floor(mod(c.dist + pZ, L) / segL) % tr.N],
      cc = Math.abs(curveAhead(tr, c.dist + pZ, 0, 8)),
      lim = cc < 0.5 ? 9 : Math.sqrt((2.3 * c.grip * 0.95) / ((2 * 0.26 * cc * Q.wet) / c.grip));
    if (c.boost > 0) c.boost -= dt;
    else if (!demo && c.nit > 0 && cc < 1 && Math.random() < dt * 0.02) {
      c.nit--;
      c.boost = 3;
    }
    let cd = 0;
    for (const o of all) {
      if (o === c) continue;
      const d = mod(o.dist - c.dist + L / 2, L) - L / 2;
      if (d > 260 && d < 1500 && Math.abs(o.x - c.x) < 0.2) {
        cd = 1;
        break;
      }
    }
    c.draft = lerp(c.draft, cd, Math.min(1, dt * 3));
    const tg = Math.min(
      c.vmax * rub * (c.boost > 0 ? 1.18 : 1) * (1 + 0.05 * c.draft),
      c.vmax * 1.25 * Math.min(1, lim),
    );
    c.speed += (c.speed < tg ? c.acc * (1 - (0.4 * c.speed) / c.vmax) : -c.acc * 0.7) * dt;
    c.lt -= dt;
    if (c.lt < 0) {
      c.lt = 2 + Math.random() * 4;
      c.tx = [-0.6, -0.25, 0, 0.25, 0.6][(Math.random() * 5) | 0];
    }
    for (const o of all) {
      if (o === c) continue;
      const d = mod(o.dist - c.dist + L / 2, L) - L / 2;
      if (d > 0 && d < 900 && Math.abs(o.x - c.x) < 0.3 && c.speed > o.speed * 0.98) {
        c.tx = o.x > c.x ? o.x - 0.5 : o.x + 0.5;
        if (Math.abs(c.tx) > 0.85) c.tx = o.x > 0 ? o.x - 0.5 : o.x + 0.5;
        if (d < 240 && o !== P) c.speed = Math.min(c.speed, o.speed);
        break;
      }
    }
    // defende a posição: fecha a linha quando o jogador vem logo atrás
    if (!demo && gap < 0 && gap > -900 && Math.random() < dt * 0.5 && Math.abs(P.x - c.x) > 0.25)
      c.tx = lerp(c.tx, P.x, 0.5);
    c.tx = clamp(c.tx, -0.85, 0.85);
    c.px = c.x;
    c.x += clamp(c.tx - c.x, -dt * 0.95, dt * 0.95);
    c.lean = lerp(c.lean, ((c.x - c.px) / Math.max(dt, 0.001)) * 0.3 + cs.curve * 0.02, Math.min(1, dt * 6));
  }
  for (const c of Q.cars) {
    if (!Q.go) break;
    const d = mod(c.dist - P.dist + L / 2, L) - L / 2;
    if (Math.abs(P.x - c.x) < 0.16) {
      if (d > 0 && d < 230 && P.speed > c.speed) {
        P.speed = c.speed * (0.8 + 0.035 * B.cha);
        P.dist -= 230 - d;
        P.vx = (P.x < c.x ? -1 : 1) * 1.2;
        P.x += P.x < c.x ? -0.05 : 0.05;
        if (P.hit <= 0) {
          noise(0.25, 0.35, 1200);
          beep(150, 0.15, "square", 0.15, 60);
          P.hit = 0.4; buzz(P.hit > 0.5 ? 120 : 60);
          P.wob = 0.6;
          emit(10, () => ({
            x: W / 2 + (Math.random() * 16 - 8),
            y: H - 50,
            vx: Math.random() * 160 - 80,
            vy: -30 - Math.random() * 80,
            l: 0.4,
            c: Math.random() < 0.5 ? "#fff8a0" : "#ffb020",
            z: 1,
            g: 1,
          }));
        }
        P.shake = 0.25;
        Q.hits = (Q.hits || 0) + 1;
      } else if (d < 0 && d > -230 && c.speed > P.speed) {
        c.speed = P.speed * 0.92;
        c.dist -= 230 + d;
      }
    }
  }
  P.dist += P.speed * dt;
  for (const c of Q.cars) if (Q.go) c.dist += c.speed * dt;
  // aviso de curva
  const cw = curveAhead(tr, P.dist + pZ, 15, 60);
  Q.warn = Math.abs(cw) > 3.6 ? Math.sign(cw) : 0;
  // partículas do jogador
  const ph = (((BH * camD) / pZ) * W) / 2;
  if (P.speed > 200 && Math.random() < (thr ? 0.5 : 0.15))
    emit(1, () => ({
      x: W / 2 + 8 + Math.random() * 4,
      y: H - 3 - ph * 0.2,
      vx: 10 + Math.random() * 20,
      vy: -8 - Math.random() * 15,
      l: 0.7,
      c: P.boost > 0 ? "#ff9020" : "rgba(200,200,210,.6)",
      z: 2,
      s: P.boost > 0 ? 3 : 2,
    }));
  if ((th.rain || th.snow) && P.speed > 2500)
    emit(2, () => ({
      x: W / 2 + (Math.random() * 14 - 7),
      y: H - 4,
      vx: Math.random() * 60 - 30,
      vy: -20 - Math.random() * 50,
      l: 0.35,
      c: th.snow ? "rgba(255,255,255,.8)" : "rgba(200,220,255,.6)",
      z: 2,
      g: 1,
    }));
  if (!demo) {
    const tot = Q.laps * L;
    for (const e of all) if (!e.fin && e.dist >= tot) e.fin = Q.t;
    const lap = Math.floor(P.dist / L);
    if (lap > P.lap && (!P.fin || lap == Q.laps)) {
      if (P.lap >= 0) {
        P.lapT.push(Q.t - P.ls);
        beep(660, 0.12);
        beep(990, 0.15);
      }
      P.ls = Q.t;
      P.lap = lap;
      if (lap > 0 && lap < Q.laps) {
        msg(Q, lap == Q.laps - 1 ? "ÚLTIMA VOLTA!" : "VOLTA " + (lap + 1));
        if (lap == Q.laps - 1) mRate = 1.06;
      }
    }
    let rk = 1;
    for (const c of Q.cars) if (P.fin ? c.fin && c.fin < P.fin : c.fin || c.dist > P.dist) rk++;
    if (rk < Q.rank && Q.go && Q.t > 3 && !P.fin) msg(Q, "ULTRAPASSOU!", 1);
    Q.rank = rk;
    if (P.fin && !Q.end) {
      Q.end = 1;
      Q.endT = 0;
      Q.msg = "";
      beep(523, 0.15);
      setTimeout(() => beep(659, 0.15), 150);
      setTimeout(() => beep(784, 0.4), 300);
      if (rk <= 3)
        emit(70, () => ({
          x: Math.random() * W,
          y: -Math.random() * 60,
          vx: Math.random() * 40 - 20,
          vy: 40 + Math.random() * 60,
          l: 3,
          c: ["#f8d020", "#f04040", "#40e0f0", "#40ff60", "#ff60e0"][(Math.random() * 5) | 0],
          z: 4,
          s: 2,
        }));
    }
    if (Q.end) {
      Q.endT += dt;
      if (Q.endT > 4.5 && scr == "race") finishRace();
    }
  }
  Q.sky += ((seg.curve * P.speed * dt) / segL) * 0.45;
  if (!demo)
    engine(
      scr == "race",
      (((P.speed / B.max) * 6) % 1) * 0.6 + Math.min(1, P.speed / B.max) * 0.7 + (P.boost > 0 ? 0.3 : 0),
    );
}

function finishRace() {
  const Q = R,
    L = Q.tr.L,
    tot = Q.laps * L;
  const all = [
    { n: BIKES[Q.pi].n, e: Q.P, col: BIKES[Q.pi].col, me: 1, idx: Q.pi },
    ...Q.cars.map((c) => ({ n: c.n, e: c, col: c.col, idx: c.id })),
  ];
  for (const a of all) a.t = a.e.fin || Q.t + (tot - a.e.dist) / Math.max(a.e.speed, 3000);
  all.sort((a, b) => a.t - b.t);
  all.forEach((a, i) => {
    a.pos = i + 1;
    a.pts = PTS[i];
    a.cash = CASH[i];
  });
  const me = all.find((a) => a.me);
  let q = 1;
  if (Q.mode == "champ") {
    q = me.pos <= qualFor(S.race);
    me.cash = q ? me.cash : Math.round(me.cash / 2);
    S.money += me.cash;
    if (q) {
      for (const a of all) S.pts[a.idx] += a.pts;
      S.race++;
    }
    save();
  }
  const best = Q.P.lapT.length ? Math.min(...Q.P.lapT) : 0;
  RES = { all, me, q, mode: Q.mode, best, ti: Q.ti };
  PARTS = [];
  if (me.pos <= 3)
    for (let i = 0; i < 60; i++)
      PARTS.push({
        x: Math.random() * W,
        y: -Math.random() * 200,
        vx: Math.random() * 30 - 15,
        vy: 30 + Math.random() * 50,
        l: 6,
        c: ["#f8d020", "#f04040", "#40e0f0", "#40ff60", "#ff60e0"][i % 5],
        z: 4,
        s: 2,
      });
  setScr("results");
}
