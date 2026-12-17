"use strict";
// ESTADO

let O = { diff: 1, auto: 0, laps: 3, mus: 1, sfx: 1, vib: 1 },
  S = null,
  R = null,
  D = null,
  scr = "title",
  T = 0,
  sel = 0,
  ui = [],
  RES = null,
  BS = { i: 0, next: "champ", rev: 0 },
  STB = "hub",
  TP = 0,
  PARTS = [];
const SKEY = "pmr3";
function save() {
  try {
    localStorage.setItem(SKEY, JSON.stringify({ S, O }));
  } catch (e) {}
}
function okS(s) {
  if (!(s && s.pts && s.up && s.v == 3)) return false;
  // saves antigos tinham menos pilotos: completa com zeros
  while (s.pts.length < BIKES.length) s.pts.push(0);
  if (s.rv) for (let i = 0; i < BIKES.length; i++) if (i != s.bike && !s.rv.includes(i)) s.rv.push(i);
  return true;
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SKEY) || "null");
    if (d) {
      if (d.O) Object.assign(O, d.O);
      if (okS(d.S)) S = d.S;
    }
  } catch (e) {}
}
// Novo campeonato: sorteia uma ordem de força fixa para os rivais (S.rv), do mais forte ao mais fraco.
function newChamp(bike) {
  const rv = BIKES.map((_, i) => i).filter((i) => i != bike);
  for (let i = rv.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [rv[i], rv[j]] = [rv[j], rv[i]];
  }
  return { v: 3, bike, money: 3000, race: 0, up: newUp(), pts: Array(BIKES.length).fill(0), rv };
}
function setScr(s, k = 0) {
  scr = s;
  T = 0;
  sel = k;
  if (s != "race" && s != "pause") engine(0, 0);
  // controles na tela só aparecem durante a corrida
  const racing = s == "race";
  if (document.body.classList.contains("racing") != racing) {
    document.body.classList.toggle("racing", racing);
    resize();
  }
  keepAwake(s == "race" || s == "pause");
  if (s == "race") music(TH[TR[R.ti].th].mus.join(":"));
  else if (s != "pause") music("menu");
}

// Ganho acumulado por nível de peça (0..5). Retorno decrescente: o nível 5 ajuda, mas não quebra o jogo.
//   motor: +5 +5 +4 +3 +2 %   câmbio: +8 +7 +6 +4 +3 %   pneus: +6 +5 +4 +3 +2 %
const UPC = {
  mot: [0, 0.05, 0.1, 0.14, 0.17, 0.19],
  cam: [0, 0.08, 0.15, 0.21, 0.25, 0.28],
  pne: [0, 0.06, 0.11, 0.15, 0.18, 0.2],
};
function bikeStats(mode) {
  const bi = mode == "champ" ? S.bike : BS.i,
    b = BIKES[bi],
    u = mode == "champ" ? S.up : newUp();
  return {
    bi,
    // moto de fábrica começa fraca; os primeiros níveis rendem mais e os últimos menos (UPC)
    max: b.max * (0.93 + UPC.mot[u.mot]),
    acc: b.acc * (0.85 + UPC.cam[u.cam]),
    grip: b.grip * (0.9 + UPC.pne[u.pne]),
    brk: 1 + 0.15 * u.fre,
    nit: b.nit + u.tur,
    bmul: 1.25 + 0.035 * u.nit,
    bt: 3 + 0.4 * u.nit,
    cha: u.cha,
    img: BIKEIMG[bi],
  };
}
function makeRace(ti, mode) {
  const tr = buildTrack(ti),
    demo = mode == "demo",
    B = demo
      ? { bi: 0, max: 7600, acc: 1, grip: 1.2, brk: 1, nit: 0, bmul: 1.3, bt: 3, cha: 0, img: BIKEIMG[0] }
      : bikeStats(mode);
  const ri = mode == "champ" ? S.race : mode == "free" ? ti : 0,
    base = 8250 * (demo ? 0.9 : DIFF[O.diff]) * raceCurve(ri),
    r = rng(ti * 31 + ri * 7 + (mode == "champ" ? S.pts.reduce((a, b) => a + b, 0) : 3));
  const pi = demo ? 0 : B.bi;
  let ids = BIKES.map((_, i) => i).filter((i) => i != pi);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  // No campeonato a ordem de força dos rivais é fixa: os mesmos brigam pelo título a temporada toda.
  // Uma pequena troca aleatória entre vizinhos mantém cada corrida imprevisível.
  if (mode == "champ" && S.rv) {
    ids = S.rv.filter((i) => i != pi);
    for (let i = 0; i < ids.length - 1; i++) if (r() < 0.3) [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
  }
  const Q = {
    ti,
    tr,
    mode,
    B,
    pi,
    t: 0,
    cd: demo ? 0 : 3.99,
    go: demo,
    laps: demo ? 999 : O.laps,
    sky: 0,
    msg: "",
    msgT: 0,
    end: 0,
    endT: 0,
    rank: BIKES.length,
    wet: tr.th.rain ? 1.18 : tr.th.snow ? 1.1 : 1,
    nH: 0,
    aT: null,
    aP: 0,
    warn: 0,
    P: {
      dist: demo ? 0 : -Math.ceil((BIKES.length - 1) / 2) * 360 - 60, // jogador larga na última fila
      x: 0,
      vx: 0,
      speed: demo ? 5200 : 0,
      boost: 0,
      bm: 1,
      nit: B.nit,
      lap: -1,
      lapT: [],
      ls: 0,
      fin: 0,
      hit: 0,
      shake: 0,
      st: 0,
      wob: 0,
      draft: 0,
      lean: 0,
    },
    cars: [],
  };
  for (let k = 0; k < ids.length; k++) {
    const id = ids[k],
      row = k >> 1,
      bb = BIKES[id],
      v = base * (1 - 0.02 * k) * (0.985 + 0.03 * r()) * (1 + ((bb.max - 8200) / 8200) * 0.25);
    Q.cars.push({
      id,
      n: bb.n,
      col: bb.col,
      img: BIKEIMG[id],
      grip: 1.05 + (bb.grip - 1) * 0.5,
      dist: demo ? (k + 1) * 2600 : -row * 360 - 60,
      x: demo ? [-0.55, 0, 0.55][k % 3] : k % 2 ? 0.42 : -0.42,
      px: 0,
      tx: k % 2 ? 0.42 : -0.42,
      lt: 2 + r() * 3,
      speed: demo ? v * 0.7 : 0,
      vmax: demo ? v * 0.75 : v,
      acc: v / (4.2 / bb.acc),
      boost: 0,
      nit: 2 + (k < 2 ? 1 : 0),
      fin: 0,
      lean: 0,
      draft: 0,
    });
  }
  PARTS = [];
  return Q;
}
