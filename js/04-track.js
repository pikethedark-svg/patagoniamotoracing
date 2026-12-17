"use strict";
// PISTA

const segL = 200,
  RUM = 3,
  roadW = 2000,
  camH = 1400,
  camD = 1 / Math.tan((50 * Math.PI) / 180),
  DD = 150,
  pZ = camH * camD,
  TC = {};
function buildTrack(ti) {
  if (TC[ti]) return TC[ti];
  const d = TR[ti],
    th = TH[d.th],
    r = rng(d.seed),
    S = [];
  const lastY = () => (S.length ? S[S.length - 1].p2.world.y : 0);
  const add = (c, y) => {
    const n = S.length;
    S.push({
      i: n,
      p1: { world: { y: lastY(), z: n * segL }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * segL }, camera: {}, screen: {} },
      curve: c,
      spr: [],
      alt: Math.floor(n / RUM) % 2,
      clip: 0,
    });
  };
  const eio = (a, b, t) => a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5);
  const road = (e, h, l, c, y) => {
    const sy = lastY(),
      ey = sy + y * segL,
      t = e + h + l;
    for (let n = 0; n < e; n++) add(c * (n / e) ** 2, eio(sy, ey, n / t));
    for (let n = 0; n < h; n++) add(c, eio(sy, ey, (e + n) / t));
    for (let n = 0; n < l; n++) add(c * (1 - n / l) ** 2, eio(sy, ey, (e + h + n) / t));
  };
  road(25, 40, 25, 0, 0);
  while (S.length < d.len) {
    const n = [18, 26, 36][(r() * 3) | 0];
    let c = 0,
      h = 0;
    if (r() < d.curvy) c = (r() < 0.5 ? -1 : 1) * (1.8 + r() * 3.9);
    if (r() < d.hilly) {
      h = (r() < 0.5 ? -1 : 1) * (12 + r() * 30);
      if (Math.abs(lastY() / segL + h) > 60) h = -h;
    }
    road(n, c ? n : n + 10, n, c, h);
  }
  road(30, 40, 30, 0, -lastY() / segL);
  road(10, 30, 10, 0, 0);
  const N = S.length,
    sd = th.night ? 7 : th.spr.length > 4 ? 4 : 5;
  for (let n = 12; n < N - 6; n++) {
    const s = S[n];
    for (const side of [-1, 1])
      if ((n + (side > 0 ? 2 : 0)) % sd == 0 && r() < 0.85) {
        let k = th.spr[(r() * th.spr.length) | 0];
        if (k == "building") k += (r() * 3) | 0;
        const w = SP[k].w / roadW;
        s.spr.push({ k, o: side * ((th.rail ? 1.4 : 1.25) + w / 2 + r() * 1.1) });
      }
    if (th.bill && n % 180 == 90)
      s.spr.push({ k: "bill" + (((n / 180) | 0) % 3), o: (n % 360 < 180 ? -1 : 1) * 2.05 });
    if (th.night && n % 9 == 0) {
      s.spr.push({ k: "lamp", o: -1.24 });
      s.spr.push({ k: "lampR", o: 1.24 });
    }
  }
  for (let n = 10; n < N - 16; n++)
    if (Math.abs(S[n].curve) > 2.2 && Math.abs(S[n - 1].curve) <= 2.2)
      for (let j = 0; j < 4; j++)
        S[n + j * 3].spr.push({ k: S[n].curve > 0 ? "chevR" : "chevL", o: S[n].curve > 0 ? -1.26 : 1.26 });
  const st = Math.floor(pZ / segL);
  S[st].start = S[st + 1].start = 1;
  S[st].spr.push({ k: "gantry", o: 0 });
  for (const s of S) {
    s.h = ((s.i * 2654435761) >>> 0) / 4294967296;
  }
  let sc = 0;
  for (const s of S) sc += s.curve;
  const kk = 0.011,
    c0 = (2 * Math.PI * (sc >= 0 ? 1 : -1) - kk * sc) / N;
  let hd = 0,
    x = 0,
    y = 0;
  const pts = [];
  for (const s of S) {
    hd += s.curve * kk + c0;
    x += Math.sin(hd);
    y -= Math.cos(hd);
    pts.push([x, y]);
  }
  const ex = x,
    ey = y;
  pts.forEach((p, i) => {
    p[0] -= (ex * i) / N;
    p[1] -= (ey * i) / N;
  });
  return (TC[ti] = { S, N, L: N * segL, th, d, bg: makeBG(th, d.seed, d.th), map: pts });
}
