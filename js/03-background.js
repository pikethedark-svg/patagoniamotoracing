"use strict";
// CENÁRIO DE FUNDO

function makeBG(th, seed, key) {
  const r = rng(seed),
    o = {},
    Sx = (k, p, x) => Math.sin((2 * Math.PI * k * x) / 640 + p),
    p = [0, 0, 0, 0, 0].map(() => r() * 6);
  {
    const h = 124,
      [c, g] = mk(W, h),
      n = 31,
      col = (i) => {
        const t = i / (n - 1);
        return t < 0.55
          ? mixc(th.sky[0], th.sky[1], t / 0.55)
          : mixc(th.sky[1], th.sky[2], (t - 0.55) / 0.45);
      };
    for (let i = 0; i < n; i++) {
      const y0 = Math.floor((i * h) / n),
        y1 = Math.floor(((i + 1) * h) / n);
      R_(g, col(i), 0, y0, W, y1 - y0 + 1);
      if (i < n - 1) {
        g.fillStyle = col(i + 1);
        for (let x = 0; x < W; x += 2) g.fillRect(x + ((y1 - 1) % 2), y1 - 1, 1, 1);
      }
    }
    if (th.stars)
      for (let i = 0; i < 90; i++)
        R_(g, r() < 0.3 ? "#ffffaa" : "#ffffff", (r() * W) | 0, (r() * 80) | 0, 1, 1);
    o.sky = c;
  }
  if (!th.night) {
    const [c, g] = mk(640, 44);
    const cc = th.cloud || "#f4f8ff";
    for (let i = 0; i < 7; i++) {
      const x = i * 92 + ((r() * 40) | 0),
        y = 10 + ((r() * 22) | 0),
        w = 14 + ((r() * 22) | 0);
      ell(g, shade(cc, 0.85), x, y + 2, w, 4);
      ell(g, cc, x, y, w - 2, 4);
      ell(g, cc, x - ((w / 3) | 0), y - 3, (w / 2) | 0, 4);
      ell(g, shade(cc, 1.08), x + ((w / 4) | 0), y - 4, (w / 3) | 0, 3);
    }
    o.cl = c;
  }
  const fh = 70,
    [f, fg] = mk(640, fh);
  let hf;
  if (th.farT == "mtn" || th.farT == "snowmtn" || th.farT == "lake")
    hf = (x) =>
      26 +
      12 * Sx(2, p[0], x) +
      9 * Sx(5, p[1], x) +
      4 * Sx(11, p[2], x) +
      2.5 * Sx(29, p[3], x) +
      (th.farT == "lake" ? 4 : 0);
  else if (th.farT == "sea") hf = (x) => Math.max(0, 16 * Sx(3, p[0], x) + 7 * Sx(7, p[1], x) - 5) + 8;
  else if (th.farT == "mesa") {
    const a = new Float32Array(640);
    let x = 0;
    while (x < 640) {
      const w = (40 + r() * 70) | 0,
        m = r() < 0.6 && x > 10 && x + w < 630,
        ht = m ? 24 + r() * 24 : 6 + r() * 4;
      for (let i = 0; i < w && x + i < 640; i++) {
        const e = Math.min(i, w - i);
        a[x + i] = m ? 6 + Math.min(e * 2.2, ht - 6) : ht;
      }
      x += w;
    }
    hf = (x) => a[x | 0];
  } else if (th.farT == "city") {
    const a = new Float32Array(640);
    let x = 0;
    while (x < 640) {
      const w = (8 + r() * 18) | 0,
        ht = 14 + r() * 44;
      for (let i = 0; i < w && x + i < 640; i++) a[x + i] = ht;
      x += w + 1;
    }
    hf = (x) => a[x | 0];
  }
  for (let x = 0; x < 640; x++) {
    const h = Math.round(hf(x)),
      y = fh - h,
      d = h - Math.round(hf(mod(x - 1, 640)));
    if (th.farT == "city") {
      R_(fg, th.far, x, y, 1, h);
      for (let yy = y + 3; yy < fh - 2; yy += 3)
        if (x % 3 == 1 && r() < 0.35)
          R_(fg, r() < 0.2 ? "#80e0ff" : r() < 0.2 ? "#ff70c0" : "#f8d060", x, yy, 1, 1);
      continue;
    }
    R_(fg, th.far, x, y, 1, h);
    R_(fg, d > 0 ? shade(th.far, 1.25) : shade(th.far, 0.85), x, y, 1, Math.min(h, 6 + (x % 3)));
    R_(fg, shade(th.far, 1.4), x, y, 1, 1);
    if ((th.farT == "snowmtn" || th.farT == "lake") && h > 30)
      R_(fg, d >= 0 ? "#f4f8ff" : "#c8d4e8", x, y, 1, Math.round((h - 30) * 0.7) + 1);
    if (th.farT == "mesa") for (let yy = y + 4; yy < fh; yy += 6) R_(fg, shade(th.far, 0.82), x, yy, 1, 2);
  }
  if (th.farT == "sea" || th.farT == "lake") {
    const wh = th.farT == "lake" ? 12 : 9;
    R_(fg, th.sea, 0, fh - wh, 640, wh);
    for (let i = 0; i < 110; i++)
      R_(
        fg,
        shade(th.sea, 1.35),
        (r() * 640) | 0,
        fh - wh + 1 + ((r() * (wh - 1)) | 0),
        2 + ((r() * 6) | 0),
        1,
      );
  }
  o.far = f;
  if (th.near) {
    const nh = 36,
      [c, g] = mk(640, nh);
    if (th.nearT == "city") {
      let x = 0;
      while (x < 640) {
        const w = (12 + r() * 22) | 0,
          ht = (10 + r() * 24) | 0;
        R_(g, th.near, x, nh - ht, w, ht);
        R_(g, shade(th.near, 1.4), x, nh - ht, 1, ht);
        for (let yy = nh - ht + 3; yy < nh - 2; yy += 4)
          for (let xx = x + 2; xx < x + w - 2; xx += 4) if (r() < 0.4) R_(g, "#f8e070", xx, yy, 2, 2);
        x += w;
      }
    } else
      for (let x = 0; x < 640; x++) {
        const h = Math.round(13 + 6 * Sx(2, p[3], x) + 4 * Sx(5, p[4], x) + 1.5 * Sx(17, p[2], x)),
          y = nh - h;
        R_(g, th.near, x, y, 1, h);
        R_(g, shade(th.near, th.nearT == "snow" ? 0.9 : 1.2), x, y, 1, 2);
        for (let yy = y + 4; yy < nh; yy++)
          if ((x + yy) % 2 == 0 && yy > y + 7)
            R_(g, shade(th.near, th.nearT == "snow" ? 0.92 : 0.85), x, yy, 1, 1);
      }
    o.near = c;
  }
  // arte desenhada (assets/maps) substitui as camadas geradas por código
  const art = MAPART[key];
  if (art) {
    if (art.sky) o.sky = art.sky;
    if (art.far) o.far = art.far;
    if (art.near) o.near = art.near;
    if (art.clouds) o.cl = art.clouds;
    o.art = 1;
  }
  return o;
}
