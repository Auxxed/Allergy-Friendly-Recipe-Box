// Recipe search, Surprise me, and the amounts on the recipe page.
// Fix: app/browse.js (search, surprise) and app/detail.js (metric amounts, share text).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]);

const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub,
});
function loadApp() {
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL,
    document: stub, navigator: stub, location: stub, history: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of scripts.filter(f => f !== "app/main.js")) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  return (code) => vm.runInContext(code, ctx);
}
const run = loadApp();
const get = code => JSON.parse(run(`JSON.stringify(${code})`));

const search = s => get(`(()=>{ const w=searchWords(${JSON.stringify(s)}).words; return RECIPES.filter(r=>matchTier(r,w)>=0).map(r=>r.title.toLowerCase()); })()`);

test("plurals find the singular without finding everything that sounds like it", () => {
  assert.ok(search("curries").some(t => t.includes("curry")));
  assert.ok(search("cookies").length && search("patties").length);
  assert.ok(!search("fries").some(t => t.includes("fried rice")));
});

test("\"egg-free pancakes\" finds pancakes, which are all egg-free here", () => {
  for (const s of ["egg-free pancakes", "egg free pancakes", "nut-free cookies"]) assert.ok(search(s).length > 1, s);
  assert.deepEqual(search("egg-free pancakes"), search("pancakes"));
  // with eggs turned off in the profile the words are searched as typed
  run(`me.allergy={...me.allergy,on:me.allergy.on.filter(x=>x!=="eggs")}`);
  assert.deepEqual(get(`searchWords("egg-free pancakes").words`), ["egg-free", "pancakes"]);
  run("me.allergy=defaultAllergy()");
});

test("searching for a cooker finds recipes that say how to use it", () => {
  assert.ok(search("air fryer").length >= 5);
  assert.ok(search("slow cooker").length >= 3);
});

test("Surprise me stays inside the collection that is open", () => {
  run(`open=id=>{ t_got=id; }; activeCol="haitian"`); // open() lives in app/main.js
  for (let i = 0; i < 25; i++) { run("surprise()"); assert.equal(run("RECIPES.find(r=>r.id===t_got).cuisine"), "Haitian"); }
  run(`activeCol=""`);
});

test("water for the rice is measured as water in metric", () => {
  run(`me.unit="metric"`);
  const amt = (q, u, n) => run(`metricAmt(${q},${JSON.stringify(u)},${JSON.stringify(n)})`);
  assert.equal(amt(2, "cup", "water (for the rice)"), "480 ml");
  assert.equal(amt(3, "cup", "water (for the cornmeal)"), "720 ml");
  assert.equal(amt(1, "cup", "long-grain white rice (for serving)"), "185 g");
  assert.equal(amt(2, "cup", "whole-milk ricotta cheese"), "480 ml");
  // and in every built-in recipe, water always stays a liquid
  for (const x of get(`RECIPES.flatMap(r=>{ const A=amounts(r,r.base); return r.ings.filter(g=>/^(hot |warm |cold |boiling )?water\\b/i.test(g[3])).map(g=>r.id+": "+A[g[0]].amt); })`)) assert.ok(!/ k?g$/.test(x), x);
  run(`me.unit="us"`);
});

test("only our own recipes are shared as allergy-friendly", () => {
  const text = custom => get(`(()=>{ const r={...RECIPES.find(x=>x.id==="lasagna"),custom:${custom}}; serv=r.base; return recipeText(r,amounts(r)); })()`);
  assert.match(text(false), /Allergy-friendly recipe/);
  assert.doesNotMatch(text(true), /Allergy-friendly recipe/);
});

test("switching to metric refreshes meal-prep temperatures on an already-open recipe", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]);
  const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
  const els = {};
  const el = () => new Proxy({ hidden: true, value: "", textContent: "", innerHTML: "", dataset: {}, classList: { toggle() {} } }, { get: (o, k) => (k in o ? o[k] : stub) });
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL, Proxy,
    document: new Proxy({ getElementById: id => (els[id] ??= el()), querySelectorAll: () => [], addEventListener() {} }, { get: (o, k) => (k in o ? o[k] : stub) }),
    navigator: stub, location: stub, history: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of scripts.filter(f => f !== "app/main.js")) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  vm.runInContext(`cur=RECIPES.find(r=>r.id==="lasagna"); serv=cur.base; me.unit="us"; renderDetail();`, ctx);
  assert.match(els["d-prep"].innerHTML, /165°F/);
  els["d-mynote"].value = "extra basil";
  vm.runInContext(`me.unit="metric"; renderDetail();`, ctx);
  assert.match(els["d-prep"].innerHTML, /74°C/);
  assert.equal(els["d-mynote"].value, "extra basil");
});
