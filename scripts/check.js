#!/usr/bin/env node
/* Run before every change goes live:  node scripts/check.js
   1. every .js file parses
   2. the data files load together in the order index.html loads them
   3. recipe ids are unique and every {0001}-style step reference points at a real ingredient
   4. no recipe ingredient matches an allergen or avoid word (see AGENTS.md; data/safety.js is the full list)
   5. no step, note, description, kitchen tip or holiday plan suggests one either. Warnings are fine: "no egg",
      "skip the walnuts", "most versions use sesame oil". "Top with toasted almonds" is not. */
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

// 5. allergens in the words around the recipe. Read clause by clause: a clause that names one has to say no to it,
// or say what other versions do. An order ("add", "top with", "serve with") never counts as a warning, and in a step
// only a plain no does.
const DO = "add|top|sprinkle|serve|swap|use|try|stir|toss|brush|garnish|finish|drizzle|fold|dip|spread|sub|substitute|mix|scatter|crack|beat|whisk|pour|roll|spoon|blend|coat|dust|cook|fry|make";
const ORDER = new RegExp(`(?:^|[,—–]\\s*|\\b(?:or|then|you can|you could|could|can also|to)\\s+)(?:\\*\\*)?(?:also |just |lightly |even )?(?:${DO}|with|(?:great|good|nice|lovely|delicious|perfect) with)\\b`, "i");
const NO = /\b(?:no|not|nor|neither|never|without|zero|skip\w*|leav\w+|left out|avoid\w*|instead of|in place of|rather than|stand-?in for|stands in for|replac\w+|free (?:of|from)|out)\b|n[’']t\b/gi;
const NO_AFTER = /^[^,]*\b(?:(?:is|are|stays?|left) (?:out|not|never)\b|(?:are|is|do|does)n[’']t\b|out of\b)/i;
const LOOK = /\b(?:check|labels?)\b[^,]*$/i; // "check the bag's label for egg"
const OTHERS = /\b(?:contains?|containing|check|labels?|allerg\w+|hid(?:e|es|den)|cross-react|usual(?:ly)?|often|most(?:ly)?|many|some|sometimes|a few|brands?|traditional(?:ly)?|classic(?:ally)?|authentic|restaurants?|bakery|bakeries|store|store-bought|takeout|deli|normally|typical(?:ly)?|standard|commercial|bottled|jarred|always|common|recipes?|versions?|made (?:with|on|from)|bound with|can (?:be|have|hide|carry|bring|add|use)|may|ask)\b/i;
// words that only look like food
const IDIOM = /\bpea[- ]siz(?:e|ed)\b|\bsize of peas\b|\bfish out\b|\bthick hummus\b|\bhazelnut[- ](?:scented|aroma)\b|\bplastic eggs?\b|\begg hunt\b|\begg rolls?\b|\beggnog\b|\bzero raw\b/gi;
// read by a person and fine. Keep each one short, and long enough to be that sentence only.
const FINE = ["Raw apple is the trigger", "when eggs and butter were scarce", "a different legume from green peas", "That's a fish", "He fries in peanut oil",
  "same plant family as cashews and pistachios", "anywhere you'd use regular mayo", "Mayonnaise is oil held in tiny droplets by egg yolk", "Garlic mayo: blend in", "¼ cup of this mayo", "paler than egg-yolk pudding", "Baked cheesecake is set with eggs",
  "Toss with pesto", "once you add the pesto", "make a silky, bold pesto with zero nuts", "so the custard quivers", "Cranberries are berries", "Skip pecan toppings: tree nuts", "crisp romaine and Caesar dressing separate", "Real hunt eggs:"];
const words = [];
const walk = (where, v, step) => {
  if (typeof v === "string") { words.push([where, v, step]); return; }
  if (!v || typeof v !== "object" || v instanceof RegExp || Object.prototype.toString.call(v) === "[object RegExp]") return;
  for (const [k, x] of Object.entries(v)) if (!["ings", "id", "lab", "kind", "also", "cuisine"].includes(k)) walk(Array.isArray(v) ? where : `${where} ${k}`, x, step || k === "steps" || k === "stepTitles");
};
for (const r of R) walk(String(r && r.id), r, false);
for (const t of ["PREP", "SHELF", "STAPLES", "TIPS", "TOOLS", "HOLIDAY_PLANS", "TG_DISHES", "SWAPTIP", "HOMENAME", "HOMEMORE", "BUY", "MAKE", "SERV"]) walk(t, vm.runInContext(`typeof ${t}!=='undefined'?${t}:null`, ctx), false);
const suggests = [];
try {
  const { clearedText, avoid } = vm.runInContext("({clearedText,avoid:ALLERGEN_CATALOG.filter(a=>a.def)})", ctx);
  for (const [where, text, step] of words) for (const line of text.replace(/<[^>]+>/g, " ").split(/(?<=[.!?])\s+/)) {
    const found = new Set();
    for (const clause of FINE.reduce((l, f) => l.split(f).join(" "), line).replace(IDIOM, " ").split(/[;:()]|\s—\s|\b(?:so|but|then)\b/)) for (const a of avoid) {
      if (!a.re.test(clearedText(clause, a))) continue;
      const at = clause.search(a.re), before = clause.slice(0, at), nos = [...before.matchAll(NO)];
      const sinceNo = nos.length ? before.slice(nos[nos.length - 1].index) : "";
      if (nos.length && !new RegExp(`,\\s*(?:just |also )?(?:${DO})\\b`, "i").test(sinceNo)) continue; // "Skip the walnuts", but not "Don't have butter, use coconut oil"
      if (NO_AFTER.test(clause.slice(at)) || LOOK.test(before)) continue;
      if (!step && OTHERS.test(line) && !ORDER.test(before)) continue;
      found.add(a.name);
    }
    if (found.size) suggests.push(`${where}: "${line.trim().slice(0, 160)}" (${[...found].join(", ")})`);
  }
} catch (e) { fail(`the scan of steps and notes failed: ${e.message}`); }

console.log(`${R.length} recipes, ${ids.size} unique ids, ${order.length} data files`);
if (hits.length) {
  bad += hits.length;
  console.log(`\n${hits.length} ingredient(s) look like something on the avoid list:`);
  for (const h of hits) console.log("  ✗ " + h);
  console.log("  Swap them for a safe ingredient. A \"-free\" word only clears the allergen it names (ingredientAllergenHits in data/safety.js). Only if one is truly a false alarm, add it to that allergen's okRe in data/safety.js.");
}
if (suggests.length) {
  bad += suggests.length;
  console.log(`\n${suggests.length} line(s) read like they suggest something on the avoid list:`);
  for (const h of suggests) console.log("  ✗ " + h);
  console.log("  Take the food out, or say no to it (\"skip the walnuts\"). Only if a line is truly fine, add a few of its words to FINE in this file.");
}
if (bad) { console.log(`\n${bad} problem(s). Fix before deploying.`); process.exit(1); }
console.log("\nAll good.");
