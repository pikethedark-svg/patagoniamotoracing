"use strict";
// DESENHO DA CORRIDA

function poly(c, a, b, cc, d, e, f, g, h) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(a, b);
  ctx.lineTo(cc, d);
  ctx.lineTo(e, f);
  ctx.lineTo(g, h);
  ctx.closePath();
  ctx.fill();
}
function proj(p, cx, cy, cz) {
  p.camera.x = -cx;
  p.camera.y = p.world.y - cy;
  p.camera.z = p.world.z - cz;
  const s = (p.screen.scale = camD / p.camera.z);
  p.screen.x = Math.round(W / 2 + (s * p.camera.x * W) / 2);
  p.screen.y = Math.round(H / 2 - (s * p.camera.y * H) / 2);
  p.screen.w = Math.round((s * roadW * W) / 2);
}
function spr(im, ww, sc, X, Y, clip, rot = 0, shadow = 0) {
  if (sc <= 0) return;
  const dw = (ww * sc * W) / 2;
  if (dw < 1) return;
  const dh = (dw * im.height) / im.width,
    x = X - dw / 2,
    y = Y - dh;
  const ch = clip ? Math.max(0, y + dh - clip) : 0;
  if (ch >= dh - 0.5) return;
  if (shadow && dw > 3 && !ch) {
    ctx.globalAlpha = 0.28;
    ell(
      ctx,
      "#000",
      Math.round(X),
      Math.round(Y),
      Math.max(1, (dw * shadow) | 0),
      Math.max(1, (dw * 0.07) | 0),
    );
    ctx.globalAlpha = 1;
  }
  if (rot && !ch) {
    ctx.save();
    ctx.translate(Math.round(X), Math.round(Y));
    ctx.rotate(rot);
    ctx.drawImage(im, Math.round(-dw / 2), Math.round(-dh), Math.round(dw), Math.round(dh));
    ctx.restore();
    return;
  }
  ctx.drawImage(
    im,
    0,
    0,
    im.width,
    im.height * (1 - ch / dh),
    Math.round(x),
    Math.round(y),
    Math.round(dw),
    Math.round(dh - ch),
  );
}
function drawSeg(s, maxy, th, n) {
  let x1 = s.p1.screen.x,
    y1 = s.p1.screen.y,
    w1 = s.p1.screen.w;
  const x2 = s.p2.screen.x,
    y2 = s.p2.screen.y,
    w2 = s.p2.screen.w;
  if (y1 > maxy) {
    const t = (maxy - y2) / (y1 - y2);
    x1 = lerp(x2, x1, t);
    w1 = lerp(w2, w1, t);
    y1 = maxy;
  }
  if (y1 - y2 < 1 && n > 2) return;
  const a = s.alt,
    hh = y1 - y2 + 1,
    Y1 = y1 + 1;
  R_(ctx, th.grass[a], 0, y2, W, hh);
  // tufos de grama/terra
  if (n < 45 && hh >= 1) {
    ctx.fillStyle = shade(th.grass[a], 0.82);
    for (let j = 0; j < 4; j++) {
      const k = ((s.h * (j + 3) * 7.13) % 1) * 2.4 - 1.2,
        gx = (x1 + w1 * (k < 0 ? k - 1.25 : k + 1.25)) | 0;
      if (gx >= 0 && gx < W)
        ctx.fillRect(gx, (y2 + hh * ((s.h * j * 3.7) % 1)) | 0, n < 12 ? 3 : 1 + (n < 25), 1);
    }
  }
  const r1 = w1 * 0.13,
    r2 = w2 * 0.13;
  poly(th.rumble[a], x1 - w1 - r1, Y1, x1 - w1, Y1, x2 - w2, y2, x2 - w2 - r2, y2);
  poly(th.rumble[a], x1 + w1 + r1, Y1, x1 + w1, Y1, x2 + w2, y2, x2 + w2 + r2, y2);
  poly(th.road[a], x1 - w1, Y1, x1 + w1, Y1, x2 + w2, y2, x2 - w2, y2);
  // marcas de pneu escurecidas no meio de cada faixa
  {
    const tc = shade(th.road[a], 0.9);
    for (const k of [-2 / 3, 0, 2 / 3]) {
      const t1 = w1 * 0.08,
        t2 = w2 * 0.08;
      poly(tc, x1 + w1 * k - t1, Y1, x1 + w1 * k + t1, Y1, x2 + w2 * k + t2, y2, x2 + w2 * k - t2, y2);
    }
  }
  // textura do asfalto
  if (n < 70) {
    const sz = n < 8 ? 2 : 1;
    for (let j = 0; j < (n < 20 ? 7 : 4); j++) {
      const h = (s.h * (j + 1) * 13.37) % 1,
        k = h * 2 - 1,
        yy = y2 + hh * ((h * 7.7) % 1);
      ctx.fillStyle = j % 3 ? shade(th.road[a], 0.82) : shade(th.road[a], 1.2);
      ctx.fillRect(
        (lerp(x2, x1, (yy - y2) / hh) + lerp(w2, w1, (yy - y2) / hh) * k * 0.95) | 0,
        yy | 0,
        sz,
        1,
      );
    }
  }
  if (th.rain && s.i % 9 == 0) {
    const k = ((s.h * 5.1) % 1) * 1.4 - 0.7,
      t1 = w1 * 0.16,
      t2 = w2 * 0.16;
    poly(
      mixc(th.road[a], "#cfe0ff", 0.25),
      x1 + w1 * k - t1,
      Y1,
      x1 + w1 * k + t1,
      Y1,
      x2 + w2 * k + t2,
      y2,
      x2 + w2 * k - t2,
      y2,
    );
  }
  if (s.start) {
    for (let i = 0; i < 8; i++) {
      const k0 = -1 + i / 4,
        k1 = k0 + 0.25;
      if ((i + s.i) % 2)
        poly("#f0f0f0", x1 + w1 * k0, Y1, x1 + w1 * k1, Y1, x2 + w2 * k1, y2, x2 + w2 * k0, y2);
    }
  } else {
    const e1 = w1 * 0.03,
      e2 = w2 * 0.03;
    poly("#e8e8e8", x1 - w1, Y1, x1 - w1 + e1, Y1, x2 - w2 + e2, y2, x2 - w2, y2);
    poly("#e8e8e8", x1 + w1, Y1, x1 + w1 - e1, Y1, x2 + w2 - e2, y2, x2 + w2, y2);
    if (a) {
      const l1 = w1 * 0.022,
        l2 = w2 * 0.022;
      for (const k of [-1 / 3, 1 / 3])
        poly(
          th.lane || "#f0f0f0",
          x1 + w1 * k - l1,
          Y1,
          x1 + w1 * k + l1,
          Y1,
          x2 + w2 * k + l2,
          y2,
          x2 + w2 * k - l2,
          y2,
        );
    }
  }
  if (n > DD * 0.25) {
    const f = 1 - Math.exp(-((n / DD) ** 2) * 4.2);
    ctx.globalAlpha = f;
    R_(ctx, th.fog, 0, y2, W, Math.max(1, y1 - y2));
    ctx.globalAlpha = 1;
  }
}
function rails(s, th, n) {
  const a = s.p1.screen,
    b = s.p2.screen;
  if (b.y >= a.y) return;
  const RH = 230,
    f = n > DD * 0.25 ? 1 - Math.exp(-((n / DD) ** 2) * 4.2) : 0;
  for (const side of [-1, 1]) {
    const xa = a.x + (a.scale * side * 1.2 * roadW * W) / 2,
      xb = b.x + (b.scale * side * 1.2 * roadW * W) / 2,
      ha = (a.scale * RH * W) / 2,
      hb = (b.scale * RH * W) / 2,
      ta = a.y - ha,
      tb = b.y - hb,
      ka = Math.max(1, ha * 0.4),
      kb = Math.max(1, hb * 0.4);
    poly(f > 0.5 ? th.fog : "#d0d4dc", xa, ta, xb, tb, xb, tb + kb * 0.5, xa, ta + ka * 0.5);
    poly(f > 0.5 ? th.fog : "#8a909a", xa, ta + ka * 0.5, xb, tb + kb * 0.5, xb, tb + kb, xa, ta + ka);
    if (s.i % 2 == 0 && ha > 1)
      R_(ctx, f > 0.5 ? th.fog : "#5a5e66", xa - ha * 0.05, ta, Math.max(1, ha * 0.1), ha);
  }
}
function drawBG(tr, sky, t) {
  const th = tr.th,
    bg = tr.bg;
  ctx.drawImage(bg.sky, 0, 0, W, lh(bg.sky));
  if ((th.sun || th.moon) && !bg.sky.lw) {
    const sx = mod(230 - sky * 0.25, 640) - 160;
    if (sx > -30 && sx < W + 30) {
      if (th.moon) {
        ctx.globalAlpha = 0.15;
        ell(ctx, "#e8e8d0", sx | 0, 30, 16, 16);
        ctx.globalAlpha = 1;
        ell(ctx, "#e8e8d0", sx | 0, 30, 9, 9);
        ell(ctx, "#c8c8b0", (sx | 0) + 3, 28, 2, 2);
      } else {
        ctx.globalAlpha = 0.18;
        ell(ctx, th.sun, sx | 0, 34, 24, 24);
        ctx.globalAlpha = 0.3;
        ell(ctx, th.sun, sx | 0, 34, 16, 16);
        ctx.globalAlpha = 1;
        ell(ctx, th.sun, sx | 0, 34, 11, 11);
      }
    }
  }
  if (bg.cl) {
    const o = mod(sky * 0.35 + t * 3, 640) | 0;
    ctx.drawImage(bg.cl, -o, 14, 640, lh(bg.cl));
    ctx.drawImage(bg.cl, 640 - o, 14, 640, lh(bg.cl));
  }
  const fo = mod(sky * 0.8, 640) | 0,
    fh = lh(bg.far),
    fy = H / 2 - fh + (th.farT == "sea" || th.farT == "lake" ? 4 : 8);
  ctx.drawImage(bg.far, -fo, fy, 640, fh);
  ctx.drawImage(bg.far, 640 - fo, fy, 640, fh);
  let gy = fy + fh;
  if (bg.near) {
    const no = mod(sky * 1.6, 640) | 0,
      nh = lh(bg.near),
      ny = H / 2 - nh + 12;
    ctx.drawImage(bg.near, -no, ny, 640, nh);
    ctx.drawImage(bg.near, 640 - no, ny, 640, nh);
    gy = ny + nh;
  }
  R_(ctx, th.grass[1], 0, gy, W, H - gy);
}
function drawPlayer(Q, X, Y) {
  const P = Q.P,
    im = Q.B.img,
    sc = camD / pZ,
    dw = (bw(im) * sc * W) / 2,
    dh = (dw * im.height) / im.width,
    th = Q.tr.th;
  const rot = P.lean + (P.wob > 0 ? Math.sin(Q.t * 40) * 0.12 * P.wob : 0);
  ctx.globalAlpha = 0.3;
  ell(ctx, "#000", X | 0, Y | 0, (dw * 0.55) | 0, 3);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(X | 0, Y | 0);
  ctx.rotate(rot);
  const sy = 1 + (P.speed > 300 ? Math.sin(Q.t * 30) * 0.012 : 0);
  ctx.scale(1, sy);
  ctx.drawImage(im, Math.round(-dw / 2), Math.round(-dh), Math.round(dw), Math.round(dh));
  // roda girando
  if (P.speed > 100) {
    const tw = dw * 0.2,
      thh = dh * 0.26,
      ty = -thh - 1,
      ph = (Q.t * P.speed * 0.004) % 3;
    ctx.fillStyle = "rgba(0,0,0,.35)";
    for (let y = ph; y < thh; y += 3)
      ctx.fillRect(Math.round(-tw / 2), Math.round(ty + y), Math.round(tw), 1);
  }
  // luz de freio / lanterna
  if ((K.b && !Q.end && Q.mode != "demo") || th.night) {
    ctx.globalAlpha = K.b ? 0.6 : 0.3;
    ell(ctx, "#ff3030", 0, (-dh * 0.53) | 0, K.b ? 8 : 5, 3);
    ctx.globalAlpha = 1;
  }
  if (P.boost > 0)
    for (const ox of [-dw * 0.22, dw * 0.22]) {
      R_(
        ctx,
        Math.random() < 0.5 ? "#ffa020" : "#fff060",
        (ox - 3) | 0,
        (-dh * 0.2) | 0,
        6,
        (4 + Math.random() * 9) | 0,
      );
      R_(ctx, "#ff5010", (ox - 2) | 0, (-dh * 0.16) | 0, 4, 3);
    }
  ctx.restore();
}
function drawParts(dt) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const p = PARTS[i];
    p.l -= dt;
    if (p.l <= 0) {
      PARTS.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.g) p.vy += 220 * dt;
    if (p.z == 2) {
      p.vy -= 10 * dt;
      p.s = (p.s || 2) + dt * 6;
    }
    ctx.globalAlpha = Math.min(1, p.l * 2);
    ctx.fillStyle = p.c;
    const s = p.s || 1;
    ctx.fillRect(p.x | 0, p.y | 0, Math.ceil(s), Math.ceil(s));
  }
  ctx.globalAlpha = 1;
  if (PARTS.length > 300) PARTS.splice(0, PARTS.length - 300);
}
function drawRace(Q, dt = 0) {
  const tr = Q.tr,
    S_ = tr.S,
    N = tr.N,
    L = tr.L,
    th = tr.th,
    P = Q.P,
    pos = mod(P.dist, L),
    base = S_[Math.floor(pos / segL) % N],
    bp = (pos % segL) / segL;
  const pi = Math.floor(mod(pos + pZ, L) / segL) % N,
    ps = S_[pi],
    pp = (mod(pos + pZ, L) % segL) / segL,
    pY = lerp(ps.p1.world.y, ps.p2.world.y, pp);
  drawBG(tr, Q.sky, Q.t);
  let maxy = H,
    x = 0,
    dx = -(base.curve * bp);
  const camX = P.x * roadW;
  for (let n = 0; n < DD; n++) {
    const s = S_[(base.i + n) % N],
      lp = s.i < base.i;
    s.clip = maxy;
    s.vis = 0;
    const cz = pos - (lp ? L : 0);
    proj(s.p1, camX - x, pY + camH, cz);
    proj(s.p2, camX - x - dx, pY + camH, cz);
    x += dx;
    dx += s.curve;
    if (s.p1.camera.z <= camD || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
    s.vis = 1;
    drawSeg(s, maxy, th, n);
    maxy = s.p2.screen.y;
  }
  const cm = {},
    front = [];
  for (const c of Q.cars) {
    const rel = mod(c.dist - P.dist + L / 2, L) - L / 2;
    if (rel < -pZ * 0.75 || rel > (DD - 4) * segL) continue;
    const z = mod(c.dist + pZ, L),
      si = Math.floor(z / segL) % N,
      n = mod(si - base.i, N),
      e = { c, pc: (z % segL) / segL, n };
    if (rel < 0) front.push(e);
    else (cm[n] = cm[n] || []).push(e);
  }
  const drawCar = (e) => {
    const s = S_[(base.i + e.n) % N];
    if (s.p1.camera.z <= camD) return;
    const sc = lerp(s.p1.screen.scale, s.p2.screen.scale, e.pc),
      X = lerp(s.p1.screen.x, s.p2.screen.x, e.pc) + (sc * e.c.x * roadW * W) / 2,
      Y = lerp(s.p1.screen.y, s.p2.screen.y, e.pc),
      im = e.c.img,
      dw = (bw(im) * sc * W) / 2,
      dh = (dw * im.height) / im.width,
      clip = e.rel ? 0 : s.clip;
    if ((th.rain || th.snow) && e.c.speed > 2500 && dw > 6 && (!clip || Y < clip)) {
      ctx.globalAlpha = 0.25;
      ell(
        ctx,
        th.snow ? "#fff" : "#d8e4ff",
        X | 0,
        (Y - dh * 0.08) | 0,
        (dw * 0.4) | 0,
        Math.max(1, (dh * 0.08) | 0),
      );
      ctx.globalAlpha = 1;
    }
    spr(im, bw(im), sc, X, Y, clip, clip && Y > clip ? 0 : clamp(e.c.lean, -0.35, 0.35), 0.32);
    if (th.night && dw > 4 && (!clip || Y - dh * 0.5 < clip)) {
      ctx.globalAlpha = 0.35;
      ell(
        ctx,
        "#ff2020",
        X | 0,
        (Y - dh * 0.52) | 0,
        Math.max(1, (dw * 0.18) | 0),
        Math.max(1, (dw * 0.08) | 0),
      );
      ctx.globalAlpha = 1;
    }
    if (e.c.boost > 0 && dw > 5) {
      R_(
        ctx,
        Math.random() < 0.5 ? "#ffa020" : "#fff060",
        (X + dw * 0.2 - 1) | 0,
        (Y - dh * 0.2) | 0,
        Math.max(1, (dw * 0.12) | 0),
        Math.max(2, (dh * 0.1) | 0),
      );
    }
  };
  for (let n = DD - 1; n > 0; n--) {
    const s = S_[(base.i + n) % N];
    if (s.p1.camera.z <= camD) continue;
    const sc = s.p1.screen.scale;
    if (th.rail) {
      if (s.clip < H) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, W, s.clip);
        ctx.clip();
        rails(s, th, n);
        ctx.restore();
      } else rails(s, th, n);
    }
    for (const o of s.spr) {
      const im = SP[o.k];
      spr(
        im.c,
        im.w,
        sc,
        s.p1.screen.x + (sc * o.o * roadW * W) / 2,
        s.p1.screen.y,
        s.clip,
        0,
        o.k == "gantry" || o.k == "hedge" ? 0 : 0.3,
      );
    }
    if (cm[n]) for (const e of cm[n].sort((a, b) => b.pc - a.pc)) drawCar(e);
  }
  // jogador
  const bob = P.speed > 200 ? ((Q.t * 18) | 0) % 2 : 0,
    sh = P.shake > 0 ? Math.random() * 3 - 1.5 : 0,
    X = W / 2 + sh,
    Y = H - 3 + bob + (P.shake > 0 ? Math.random() * 2 : 0);
  drawPlayer(Q, X, Y);
  for (const e of front) {
    e.rel = 1;
    drawCar(e);
  }
  drawParts(dt);
  if (th.rain) {
    ctx.fillStyle = "rgba(200,220,255,.45)";
    for (let i = 0; i < 70; i++) {
      const rx = mod(i * 53 + Q.t * 90 * (1 + (i % 3)), W + 40) - 20,
        ry = mod(i * 37 + Q.t * 520, H);
      ctx.fillRect(rx | 0, ry | 0, 1, 6);
      ctx.fillRect((rx | 0) - 1, (ry | 0) + 5, 1, 2);
    }
  }
  if (th.snow) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 50; i++) {
      const rx = mod(i * 61 + Math.sin(Q.t + i) * 12 - Q.sky * 0.8, W),
        ry = mod(i * 43 + Q.t * 40 * (1 + (i % 3)), H);
      ctx.fillRect(rx | 0, ry | 0, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  }
  const spd = P.speed / Q.B.max;
  if (spd > 0.9 || P.boost > 0) {
    ctx.fillStyle = `rgba(255,255,255,${P.boost > 0 ? 0.55 : 0.25})`;
    for (let i = 0; i < 14; i++) {
      const a = i * 0.45 + 0.2,
        r1 = 90 + ((Q.t * 500 + i * 53) % 110);
      const cx = W / 2 + Math.cos(a + (i % 2 ? Math.PI : 0)) * r1 * 1.5,
        cy = H / 2 + Math.sin(a) * r1 * 0.5;
      if (cy > 40) ctx.fillRect(cx | 0, cy | 0, i % 3 ? 3 : 5, 1);
    }
  }
}
