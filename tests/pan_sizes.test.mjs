// Pan sizes: every dessert baked or set in a pan offers our 8×11, 9×6 and 9×4.5, and its words, timers and amounts follow the pan.
// Fix: data/pans.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]);
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
const ctx = vm.createContext({
  console, URL, document: stub, navigator: stub, location: stub, history: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
});
ctx.window = ctx;
for (const f of scripts.filter(f => f !== "app/main.js")) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const get = code => JSON.parse(vm.runInContext(`JSON.stringify(${code})`, ctx));
const OURS = ["8×11", "9×6", "9×4.5"];
const R = get("RECIPES.map(r=>({id:r.id,kind:r.kind,base:r.base,yield:r.yield,steps:r.steps,ings:r.ings,pans:r.pans}))");

test("every wording change in data/pans.js found its words", () => assert.deepEqual(get("PAN_BAD"), []));

test("every dessert that goes in a sized pan has our three pans", () => {
  const sized = R.filter(r => r.kind === "dessert" && /\d+[x×]\d+-inch|loaf pan|Bundt|9-inch round cake|springform/.test(r.steps.map(s => s[1]).join(" ")));
  assert.ok(sized.length >= 17);
  for (const r of sized) for (const n of OURS) assert.ok(r.pans && r.pans.some(p => p.n === n), `${r.id} has no ${n} pan`);
});

test("a pan's words, yield and timers match it", () => {
  for (const r of R) for (const p of (r.pans || []).filter(p => p.mine)) {
    const at = `${r.id} ${p.n}`, steps = r.steps.map((s, i) => p.steps[i] || [s[1], s[2]]), all = steps.map(s => s[0]).join(" ");
    const s = r.base * p.k;
    assert.ok(Math.abs(s - Math.round(s)) < 1e-9 && s >= 1 && s <= 24, `${at}: ${s} servings`);
    const sizes = [...all.matchAll(/(\d+[x×][\d.]+)-inch/g)].map(m => m[1]);
    assert.ok(sizes.length, `${at}: steps never name the pan`);
    for (const z of sizes) assert.equal(z, p.n, at);
    assert.ok(!/Bundt|springform|9-inch round/.test(all), at);
    for (const [i, [text, sec]] of Object.entries(p.steps)) {
      const m = text.match(/about (\d+)–(\d+) minutes/);
      if (m && sec && sec !== r.steps[i][2]) assert.ok(sec >= m[1] * 60 && sec <= m[2] * 60, `${at}: timer ${sec} vs "${m[0]}"`);
    }
    for (const id of [...Object.keys(p.fixed), ...Object.keys(p.names)]) assert.ok(r.ings.some(g => g[0] === id), `${at}: no ingredient ${id}`);
  }
});

test("amounts follow the pan, and the tapped pan wins when two hold the same batch", () => {
  const out = get(`(()=>{ const r=RECIPES.find(x=>x.id==="banana-bread"), w=RECIPES.find(x=>x.id==="wacky-cake"), o={};
    o.def=panFor(r,8).n; panPick["banana-bread"]="9×6"; o.pick=panFor(r,8).n; o.away=panFor(r,12).n; o.none=panFor(r,5); delete panPick["banana-bread"];
    cur=w; serv=12; o.flour=amounts(w)["0001"].amt; o.sugar=amounts(w)["0002"].amt; serv=6; o.small=amounts(w)["0001"].amt; return o; })()`);
  assert.deepEqual(out, { def: "9×5", pick: "9×6", away: "8×11", none: null, flour: "2 cups", sugar: "1⅓ cups", small: "1 cup" });
});

test("shopping list keeps a pan's fixed ingredient amounts", () => {
  const out = get(`(()=>{
    plan = [{ id: "pineapple-upside-down-cake", serv: 5, at: 1 }, { id: "dous-makos", serv: 8, at: 2 }];
    const items = buildShop();
    return {
      pine: items.find(x => x.key.includes("pineapple"))?.total,
      cinn: items.find(x => x.key === "cinnamon sticks")?.total,
      lime: items.find(x => x.key === "lime")?.total,
      color: items.find(x => x.key.includes("food coloring"))?.total
    };
  })()`);
  assert.deepEqual(out, { pine: 20, cinn: 1, lime: 1, color: 1 });
});
