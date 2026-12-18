#!/usr/bin/env node
/* Run before every change goes live:  node scripts/check.js
   1. every .js file parses
   2. the data files load together in the order index.html loads them
   3. recipe ids are unique and every {0001}-style step reference points at a real ingredient
   4. no recipe ingredient matches an allergen or avoid word (see AGENTS.md; data/safety.js is the full list) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
let bad = 0;
const fail = (m) => { bad++; console.log("✗ " + m); };

// 1. syntax
const jsFiles = ["app", "data"].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith(".js")).map((f) => d + "/" + f));
if (fs.existsSync(path.join(root, "sw.js"))) jsFiles.push("sw.js");
for (const f of jsFiles) { try { new vm.Script(fs.readFileSync(path.join(root, f), "utf8"), { filename: f }); } catch (e) { fail(`${f} doesn't parse: ${e.message}`); } }

// 2. load the data files in page order
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const order = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map((m) => m[1]);
const appOrder = [...html.matchAll(/<script src="(app\/[^"]+\.js)"/g)].map((m) => m[1]);
for (const f of jsFiles.filter((f) => f.startsWith("data/"))) if (!order.includes(f)) fail(`${f} exists but index.html never loads it`);
for (const f of jsFiles.filter((f) => f.startsWith("app/"))) if (!appOrder.includes(f)) fail(`${f} exists but index.html never loads it`);
if (fs.existsSync(path.join(root, "sw.js"))) {
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  for (const f of [...order, ...appOrder]) if (!sw.includes(`./${f}`)) fail(`${f} is loaded in index.html but missing from sw.js ASSETS`);
}
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
const store = {};
const ctx = vm.createContext({
  console, document: stub, navigator: stub, location: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
});
ctx.window = ctx;
for (const f of order) { try { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f }); } catch (e) { fail(`${f} fails to load: ${e.message}`); } }
const R = vm.runInContext("typeof RECIPES!=='undefined'?RECIPES.concat(typeof LIGHTER!=='undefined'?LIGHTER:[]):[]", ctx);
const ICONS = vm.runInContext("typeof ICONS!=='undefined'?ICONS:{}", ctx);
const NUTRI = vm.runInContext("typeof NUTRI!=='undefined'?NUTRI:{}", ctx);
const SERV = vm.runInContext("typeof SERV!=='undefined'?SERV:{}", ctx);
const STANDIN = vm.runInContext("typeof STANDIN!=='undefined'?STANDIN:{}", ctx);

// 3. shape & metadata
const ids = new Set();
for (const r of R) {
  if (!r || typeof r.id !== "string") { fail("a recipe has no id"); continue; }
  if (ids.has(r.id)) fail(`duplicate recipe id: ${r.id}`);
  ids.add(r.id);
  const ingIds = new Set((r.ings || []).map((i) => i[0]));
  for (const s of r.steps || []) for (const m of String(s[1]).matchAll(/\{(\d{4})\}/g)) if (!ingIds.has(m[1])) fail(`${r.id}: step "${s[0]}" uses {${m[1]}} but there's no such ingredient`);
  for (const p of r.pans || []) for (const s of Object.values(p.steps || {})) if (s) for (const m of String(s[0]).matchAll(/\{(\d{4})\}/g)) if (!ingIds.has(m[1])) fail(`${r.id}: pan "${p.n}" uses {${m[1]}} but there's no such ingredient`);
  const allOpts = [...(r.opts || []), ...(r.optGroups || []).flatMap((g) => g.opts || [])];
  for (const o of allOpts) {
    const oIds = new Set([...ingIds, ...(o.ings || []).map((i) => i[0])]);
    for (const d of o.drop || []) oIds.delete(d);
    const stepList = Array.isArray(o.steps) ? o.steps : Object.values(o.steps || {});
    const titleList = Object.values(o.stepTitles || {}).filter(Boolean);
    for (const s of [...stepList, ...titleList]) if (s) for (const m of String(s[1]).matchAll(/\{(\d{4})\}/g)) if (!oIds.has(m[1])) fail(`${r.id}: option "${o.n}" uses {${m[1]}} but there's no such ingredient`);
  }
  if (!ICONS[r.id]) fail(`${r.id}: missing emoji in ICONS (data/recipe-info.js)`);
  if (!Array.isArray(NUTRI[r.id]) || NUTRI[r.id].length !== 2) fail(`${r.id}: missing [calories, protein] in NUTRI (data/recipe-info.js)`);
  if (!SERV[r.id]) fail(`${r.id}: missing serving size in SERV (data/recipe-info.js)`);
}

// 4. allergens. Same scanner the app uses (ingredientAllergenHits in data/safety.js).
// A "-free" word only clears the allergen it names, so this cannot drift from the recipe filter.
const scanList = [];
for (const r of R) for (const i of [...(r.ings || []), ...(r.opts || []).flatMap((o) => o.ings || []), ...(r.optGroups || []).flatMap((g) => (g.opts || []).flatMap((o) => o.ings || []))]) scanList.push([r.id, String(i[3] || "")]);
for (const [k, subs] of Object.entries(STANDIN)) for (const s of subs.flat()) scanList.push([`data/pantry.js STANDIN["${k}"]`, String(s || "")]);
let hits = [];
try {
  ctx.__scan = scanList;
  hits = vm.runInContext(`(() => {
    if (typeof ingredientAllergenHits !== "function") throw new Error("ingredientAllergenHits is missing from data/safety.js");
    const def = ALLERGEN_CATALOG.filter(a => a.def);
    const out = [];
    for (const pair of __scan) for (const h of ingredientAllergenHits(pair[1], def)) out.push(pair[0] + ': "' + pair[1] + '" (' + h.reason + ')');
    return out;
  })()`, ctx);
} catch (e) {
  fail(`allergen scan failed: ${e.message}. Fix ingredientAllergenHits in data/safety.js (a "-free" word only clears the allergen it names).`);
}

console.log(`${R.length} recipes, ${ids.size} unique ids, ${order.length} data files`);
if (hits.length) {
  bad += hits.length;
  console.log(`\n${hits.length} ingredient(s) look like something on the avoid list:`);
  for (const h of hits) console.log("  ✗ " + h);
  console.log("  Swap them for a safe ingredient. A \"-free\" word only clears the allergen it names (ingredientAllergenHits in data/safety.js). Only if one is truly a false alarm, add it to that allergen's okRe in data/safety.js.");
}
if (bad) { console.log(`\n${bad} problem(s). Fix before deploying.`); process.exit(1); }
console.log("\nAll good.");
