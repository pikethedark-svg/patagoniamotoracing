"use strict";
// ÁUDIO

let AC = null,
  MG,
  EG,
  EO1,
  EO2,
  MUSG,
  NB = null;
function audioInit() {
  if (AC) {
    if (AC.state == "suspended") AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    MG = AC.createGain();
    MG.gain.value = 0.55;
    MG.connect(AC.destination);
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    MUSG = AC.createGain();
    MUSG.gain.value = 0.2;
    MUSG.connect(comp);
    comp.connect(MG);
    NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const a = NB.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    EO1 = AC.createOscillator();
    EO1.type = "sawtooth";
    EO2 = AC.createOscillator();
    EO2.type = "square";
    const lp = AC.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650;
    EG = AC.createGain();
    EG.gain.value = 0;
    EO1.connect(lp);
    EO2.connect(lp);
    lp.connect(EG);
    EG.connect(MG);
    EO1.start();
    EO2.start();
  } catch (e) {
    AC = null;
  }
}
function engine(on, rpm) {
  if (!AC) return;
  const t = AC.currentTime;
  EG.gain.setTargetAtTime(on && O.sfx ? (O.mus ? 0.06 : 0.09) : 0, t, 0.06);
  const f = 38 + rpm * 95;
  EO1.frequency.setTargetAtTime(f, t, 0.03);
  EO2.frequency.setTargetAtTime(f * 0.5 + 2, t, 0.03);
}
function beep(f, d = 0.1, ty = "square", v = 0.15, sl = 0) {
  if (!AC || !O.sfx) return;
  const t = AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = ty;
  o.frequency.setValueAtTime(f, t);
  if (sl) o.frequency.exponentialRampToValueAtTime(sl, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(MG);
  o.start(t);
  o.stop(t + d + 0.05);
}
function noise(d = 0.3, v = 0.3, f = 900, hp = 0, t0 = 0, dest = null) {
  if (!AC || (!dest && !O.sfx)) return;
  const t = t0 || AC.currentTime,
    s = AC.createBufferSource(),
    fl = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = NB;
  fl.type = hp ? "highpass" : "lowpass";
  fl.frequency.value = f;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl);
  fl.connect(g);
  g.connect(dest || MG);
  s.start(t, Math.random() * 0.5);
  s.stop(t + d + 0.02);
}
// graus da escala menor: 0..e ; h/H = sétima maior
const DEG = {
  0: 0,
  1: 2,
  2: 3,
  3: 5,
  4: 7,
  5: 8,
  6: 10,
  7: 12,
  8: 14,
  9: 15,
  a: 17,
  b: 19,
  c: 20,
  d: 22,
  e: 24,
  h: 11,
  H: 23,
};
const SONGS = [
  {
    n: "ORLA",
    bpm: 160,
    key: 57,
    dr: "rock",
    bs: "oct",
    arp: 0,
    prog: [
      [0, 0],
      [-4, 1],
      [3, 1],
      [-2, 1],
    ],
    lead: "7-.7-.9-b---9-7-5-.5-.7-9---7-5-9-.9-.b-c---b-9-8---7---6---4---e---d-c-b---9-b-c---b-9-7---5-7-9-b-c-b-9-7-9-b-d---------------",
  },
  {
    n: "SERRA",
    bpm: 150,
    key: 50,
    dr: "rock",
    bs: "gallop",
    arp: 1,
    prog: [
      [0, 0],
      [-4, 1],
      [-2, 1],
      [-5, 1],
    ],
    lead: "7.7.9.7.b.9.7.4.5.5.7.5.9.7.5.2.6.6.8.6.a.8.6.4.4.h.4.h.7---4---b-a-9-7-9-a-b-d-c-b-9-7-5-7-9-b-a-9-8-6-8-9-a-b-e---d---H-------",
  },
  {
    n: "CANION",
    bpm: 170,
    key: 52,
    dr: "rock",
    bs: "drive",
    arp: 0,
    prog: [
      [0, 0],
      [-4, 1],
      [-2, 1],
      [0, 0],
      [0, 0],
      [-4, 1],
      [-2, 1],
      [-5, 1],
    ],
    lead: "0-0-3-4-.4-3-0--5-5-4-3-.4-3-2--6-6-5-4-.5-4-3--4---3---0-------7-7-9-b-.b-9-7--c-c-b-9-.b-9-7--d-d-c-b-.c-b-9--a-h-.a-H--------",
  },
  {
    n: "NEON",
    bpm: 172,
    key: 48,
    dr: "dance",
    bs: "oct",
    arp: 1,
    prog: [
      [0, 0],
      [-4, 1],
      [-2, 1],
      [-5, 0],
    ],
    lead: "7.9.b.9.7.9.b.e.5.7.c.7.5.7.c.e.6.8.a.8.6.8.a.d.4.6.8.6.b---a---e-.e-.d-c-b-c-d-c-.c-.b-9-7-9-b-d-.d-.c-b-a-b-c-b-------b-a-8-6-",
  },
  {
    n: "SAKURA",
    bpm: 155,
    key: 52,
    dr: "rock",
    bs: "drive",
    arp: 1,
    prog: [
      [0, 0],
      [-2, 1],
      [-4, 1],
      [-5, 1],
    ],
    lead: "7---b-a-9-7-4---a---9-7-4-3-4---c---b-9-7-5-7---h---4---H-------e-.e-b-.c-b-9-7-d-.d-a-.b-a-7-4-c-.c-9-.b-9-7-5-H---b---H---e---",
  },
  {
    n: "NEVE",
    bpm: 142,
    key: 47,
    dr: "half",
    bs: "drive",
    arp: 1,
    prog: [
      [0, 0],
      [-4, 1],
      [3, 1],
      [-2, 1],
    ],
    lead: "7-------9---b---7-------5---4---9-------b---c---8---------------e---d---c---b---c---b---9---7---9---b---e---d---e---------------",
  },
  {
    n: "PATAGONIA",
    bpm: 158,
    key: 55,
    dr: "rock",
    bs: "gallop",
    arp: 0,
    prog: [
      [0, 0],
      [-4, 1],
      [-2, 1],
      [-5, 1],
    ],
    lead: "7-7-9-a-b---a-9-c-c-b-9-7---9-b-a-a-9-8-6---8-9-8---h---H-------e-d-b-d-e---d-b-c-b-9-b-c---b-9-a-9-8-9-a---b-c-H---8---H-------",
  },
];
const MENUSONG = {
  n: "MENU",
  bpm: 128,
  key: 48,
  dr: "dance",
  bs: "oct",
  arp: 1,
  prog: [
    [0, 0],
    [-4, 1],
    [3, 1],
    [-2, 1],
  ],
  lead: "7---9---b---9---7---5---4---2---9---b---e---d---b---a---8---6---e---d---b---9---c---b---9---7---9---b---d---e---d---------------",
};
let mus = null,
  curSong = null,
  mstep = 0,
  mt = 0,
  mRate = 1;
function music(k) {
  if (mus === k) return;
  mus = k;
  mstep = 0;
  mRate = 1;
  if (!k) {
    curSong = null;
    return;
  }
  const [a, b] = k.split(":");
  curSong = a == "menu" ? { ...MENUSONG, tr: 0 } : { ...SONGS[+a], tr: +b || 0 };
  if (AC) mt = AC.currentTime + 0.08;
}
function tone(m, t, d, ty, v, dest, det = 0) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.type = ty;
  o.frequency.value = 440 * 2 ** ((m - 69) / 12);
  o.detune.value = det;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  g.gain.setValueAtTime(v, t + Math.max(0.01, d * 0.7));
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(dest || MUSG);
  o.start(t);
  o.stop(t + d + 0.03);
  return o;
}
function kick(t) {
  const o = AC.createOscillator(),
    g = AC.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(g);
  g.connect(MUSG);
  o.start(t);
  o.stop(t + 0.2);
}
function snare(t) {
  noise(0.14, 0.5, 1600, 1, t, MUSG);
  tone(50, t, 0.08, "triangle", 0.3);
}
function hat(t, open) {
  noise(open ? 0.12 : 0.035, open ? 0.18 : 0.14, 7000, 1, t, MUSG);
}
const DRUMS = {
  rock: { k: [0, 8, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  dance: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14], o: 1 },
  half: { k: [0, 10], s: [8], h: [0, 2, 4, 6, 8, 10, 12, 14] },
};
setInterval(() => {
  if (!AC || !curSong || !O.mus || AC.state != "running") return;
  const s = curSong,
    d = 60 / (s.bpm * mRate) / 4,
    L = s.lead,
    bars = L.length / 16;
  if (mt < AC.currentTime) mt = AC.currentTime + 0.03;
  while (mt < AC.currentTime + 0.2) {
    const st = mstep % 16,
      bar = Math.floor(mstep / 16) % bars,
      pr = s.prog[bar % s.prog.length],
      root = s.key + s.tr + pr[0],
      dr = DRUMS[s.dr];
    if (dr.k.includes(st)) kick(mt);
    if (dr.s.includes(st)) snare(mt);
    if (dr.h.includes(st)) hat(mt, dr.o);
    // baixo
    const b = s.bs,
      bn = root - 12;
    if (b == "drive" && st % 2 == 0) tone(bn, mt, d * 1.8, "sawtooth", 0.22);
    else if (b == "oct" && st % 2 == 0) tone(bn + (st % 4 == 2 ? 12 : 0), mt, d * 1.6, "sawtooth", 0.22);
    else if (b == "gallop" && [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15].includes(st))
      tone(bn, mt, d * 0.9, "sawtooth", 0.2);
    // arpejo
    if (s.arp && st % 2 == 1) {
      const tri = [0, pr[1] ? 4 : 3, 7, 12];
      tone(root + 12 + tri[(st >> 1) % 4], mt, d * 0.9, "triangle", 0.08);
    }
    // melodia
    const ch = L[mstep % L.length];
    if (ch in DEG) {
      let len = 1;
      while (L[(mstep + len) % L.length] == "-" && len < 16) len++;
      const m = s.key + s.tr + 12 + DEG[ch];
      tone(m, mt, d * len * 0.95, "square", 0.13, null, 0);
      tone(m, mt, d * len * 0.95, "square", 0.07, null, 8);
    }
    mstep++;
    mt += d;
  }
}, 50);
