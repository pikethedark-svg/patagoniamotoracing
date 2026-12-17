// Simulador de balanceamento sem interface.
// Uso: node tools/sim.js [dificuldade 0-2] [nivel 0-5 | "auto" | "econ"] [pilotos, ex: 0,2,9]
// Um robô (aiDrive em modo corrida) pilota o jogador em cada pista do campeonato
// e o script imprime a posição de chegada.
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.join(__dirname, "..", "js");
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" || k === "height" ? 64 : stub), apply: () => stub, set: () => true });
const ctxObj = { console, Math, JSON, Promise, Object, Array, String, Number, Float32Array, Symbol, Error, setTimeout: () => 0, setInterval: () => 0, requestAnimationFrame: () => 0 };
ctxObj.document = { body: { classList: { contains: () => false, toggle() {} } }, getElementById: () => stub, createElement: () => stub, querySelectorAll: () => [], addEventListener() {}, fonts: { load: () => new Promise(() => {}) } };
ctxObj.addEventListener = () => {};
ctxObj.localStorage = { getItem: () => null, setItem() {} };
ctxObj.Image = function () { return stub; };
ctxObj.window = ctxObj;
ctxObj.navigator = {};
ctxObj.matchMedia = () => ({ matches: false });
ctxObj.innerWidth = 800; ctxObj.innerHeight = 400;
vm.createContext(ctxObj);
let code = fs.readdirSync(dir).filter((f) => f.endsWith(".js") && !/main/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), "utf8").replace(/^"use strict";/, "")).join("\n;\n");
code += `\n;genSprites=()=>0;for(const k of ['palm','pine','snowpine','cactus','rock','building0','building1','building2','lamp','lampR','bill0','bill1','bill2','chevR','chevL','bush','sakura','cypress','gantry','tussock','guanaco','lenga','autumn','autumn2','oak','hedge','shrubdry','agave'])SP[k]={c:null,w:800};
this.__api={TR,O,makeRace,upRace,set S(v){S=v},get S(){return S},setScr:(s)=>{scr=s},finishRace,get RES(){return RES},set R(v){R=v},BIKES,newUp,PRICE,newChamp,qualFor:typeof qualFor=='function'?qualFor:()=>QUAL};`;
vm.runInContext(code, ctxObj);
const A = ctxObj.__api;
const diff = +(process.argv[2] ?? 1), lvArg = process.argv[3] ?? "auto";
A.O.diff = diff; A.O.laps = 3; A.O.sfx = 0; A.O.mus = 0;
const rows = [];
if (lvArg === "econ") {
  // Campanha completa: compra a peça mais barata disponível e repete a corrida até classificar
  const only = process.argv[4] ? process.argv[4].split(",").map(Number) : A.BIKES.map((_, i) => i);
  console.log(`dif=${diff} campanha (x = não classificou, repete)`);
  for (const bike of only) {
    const S = A.newChamp(bike);
    A.S = S; let tries = 0, line = A.BIKES[bike].n.padEnd(14);
    while (S.race < A.TR.length && tries < 80) {
      for (;;) { const k = Object.keys(S.up).filter((k) => S.up[k] < 5).sort((a, b) => S.up[a] - S.up[b])[0]; const p = k && A.PRICE[S.up[k]]; if (!k || S.money < p) break; S.money -= p; S.up[k]++; }
      const ti = S.race, Q = A.makeRace(ti, "champ"); Q.bot = 1; A.R = Q; A.setScr("race");
      let t = 0; while (!Q.end && t < 600) { A.upRace(Q, 1 / 60); t += 1 / 60; }
      tries++; A.finishRace();
      line += String(A.RES.me.pos).padStart(2) + (A.RES.q ? " " : "x");
    }
    const lv = Object.values(S.up).reduce((a, b) => a + b, 0);
    console.log(line + `  | ${tries} corridas, peças ${lv}/35, pos.final ${[...S.pts.keys()].sort((a, b) => S.pts[b] - S.pts[a]).indexOf(bike) + 1}`);
  }
  process.exit(0);
}
for (const bike of [0, 2, 4]) {
  let line = A.BIKES[bike].n.padEnd(14);
  for (let ti = 0; ti < A.TR.length; ti++) {
    const lv = lvArg === "auto" ? Math.min(5, Math.floor(ti / 3)) : +lvArg;
    const up = A.newUp(); for (const k in up) up[k] = lv;
    A.S = { v: 3, bike, money: 0, race: ti, up, pts: Array(7).fill(0) };
    const Q = A.makeRace(ti, "champ"); Q.bot = 1; A.R = Q; A.setScr("race");
    let t = 0;
    while (!Q.end && t < 600) { A.upRace(Q, 1 / 60); t += 1 / 60; }
    let rk = Q.rank;
    line += String(rk).padStart(3) + (rk <= A.qualFor(ti) ? " " : "x");
  }
  rows.push(line);
}
console.log(`dif=${diff} upgrades=${lvArg}   (x = não classificou)`);
console.log("".padEnd(14) + A.TR.map((_, i) => String(i + 1).padStart(4)).join(""));
rows.forEach((r) => console.log(r));
