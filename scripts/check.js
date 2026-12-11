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

// 4. allergens and avoid words. Words that look like a hit but are fine go in OK_WORDS.
const AVOID = [
  [/\beggs?\b|\byolks?\b|egg whites?|mayo(nnaise)?|meringue/i, "egg"],
  [/\bpeas?\b|pea protein/i, "peas"],
  [/coconut|\bmct\b/i, "coconut"],
  [/peanut|almond|walnut|pecan|cashew|pistachio|hazelnut|macadamia|pine nut|brazil nut|praline|nutella/i, "peanuts / tree nuts"],
  [/sunflower/i, "sunflower"],
  [/sesame|tahini/i, "sesame"],
  [/\bfish\b|anchov|bass\b|salmon|tuna|cod\b|tilapia|worcestershire/i, "fish"],
  [/strawberr|blueberr|raspberr|blackberr|cranberr|\bberr(y|ies)\b/i, "berries"],
  [/shrimp|prawn|crab|lobster|clam|oyster|scallop|squid|mussel/i, "shellfish"],
  [/cilantro/i, "fresh cilantro"],
];
const OK_WORDS = /eggplant/i;
const strip = (s) => s.replace(/\b[a-z]+-free(\s+[a-z]+)?/gi, ""); // "sesame-free soy sauce", "egg-free noodles" are the safe versions
const hits = [];
for (const r of R) for (const i of [...(r.ings || []), ...(r.opts || []).flatMap((o) => o.ings || []), ...(r.optGroups || []).flatMap((g) => (g.opts || []).flatMap((o) => o.ings || []))]) {
  const name = String(i[3] || ""), test = strip(name);
  if (/\bsoy sauce\b/i.test(name) && !/sesame-free/i.test(name)) fail(`${r.id}: "${name}" must specify sesame-free`);
  if (OK_WORDS.test(test)) continue;
  for (const [re, what] of AVOID) if (re.test(test)) hits.push(`${r.id}: "${name}" (${what})`);
}
for (const [k, subs] of Object.entries(STANDIN)) {
  for (const s of subs.flat()) {
    const test = strip(String(s || ""));
    if (OK_WORDS.test(test)) continue;
    for (const [re, what] of AVOID) if (re.test(test)) hits.push(`data/pantry.js STANDIN["${k}"]: "${s}" (${what})`);
  }
}

console.log(`${R.length} recipes, ${ids.size} unique ids, ${order.length} data files`);
if (hits.length) {
  bad += hits.length;
  console.log(`\n${hits.length} ingredient(s) look like something on the avoid list:`);
  for (const h of hits) console.log("  ✗ " + h);
  console.log("  Swap them for a safe ingredient. Only if one is truly a false alarm (checked against data/safety.js), add the word to OK_WORDS in this script.");
}
if (bad) { console.log(`\n${bad} problem(s). Fix before deploying.`); process.exit(1); }
console.log("\nAll good.");
