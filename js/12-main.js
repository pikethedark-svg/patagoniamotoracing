"use strict";
// LAÇO

let DT = 0,
  last = 0,
  running = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  DT = dt;
  T += dt;
  ui = [];
  ctx.setTransform(SS, 0, 0, SS, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const s = SC[scr];
  s.draw();
  if (ui.length && sel >= ui.length) sel = 0;
  requestAnimationFrame(frame);
}
function start(d) {
  if (running) return;
  running = 1;
  load();
  if (d && d.O) Object.assign(O, d.O);
  if (d && okS(d.S)) S = d.S;
  const go = async () => {
    await loadArt();
    genSprites();
    await Promise.all([loadSpriteOverrides(), loadMapArt(), loadUiSkin()]);
    D = makeRace(0, "demo");
    resize();
    document.getElementById("boot").classList.add("done");
    requestAnimationFrame((t) => {
      last = t;
      frame(t);
    });
  };
  Promise.race([document.fonts.load("8px 'Press Start 2P'"), new Promise((r) => setTimeout(r, 2500))]).then(
    go,
    go,
  );
}
window.claude?.hot?.snapshot?.(() => ({ S, O }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
window.G = {
  get LIGHTS() {
    return LIGHTS;
  },
  SC,
  upRace,
  drawRace,
  hud,
  aiDrive,
  get R() {
    return R;
  },
  get scr() {
    return scr;
  },
  setScr,
  startRace,
  K,
  get S() {
    return S;
  },
  set S(v) {
    S = v;
  },
  BS,
  O,
  press,
  buildTrack,
  TR,
  TH,
  SONGS,
  MENUSONG,
  get PARTS() {
    return PARTS;
  },
};
