// The 28 recipes in data/recipes-13.js: safe for the household, meat cooked through, timers that match the words,
// and shopping lines a person can buy.
// Fix: the recipe in data/recipes-13.js, or its names in data/shopping.js and data/pantry.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1]).concat(["core", "sync", "browse", "shopping", "pantry"].map(f => `app/${f}.js`));
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
const ctx = vm.createContext({
  console, document: stub, navigator: stub, location: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
});
ctx.window = ctx;
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const app = vm.runInContext("({RECIPES,PREP,CHECKS,ALLERGEN_CATALOG,DEFAULT_ALLERGY_IDS,ingredientAllergenHits,homeKey,itemOf,catOf,ingKey,shopGroups,list:p=>{plan=p;have=new Set();haveInit=true;return shopGroups();}})", ctx);
const src = fs.readFileSync(path.join(root, "data/recipes-13.js"), "utf8");
const ids = [...src.matchAll(/^\{ id:"([a-z0-9-]+)"/gm)].map(m => m[1]);
const mine = ids.map(id => app.RECIPES.find(r => r.id === id));

test("all 28 are in the box, each with storage advice", () => {
  assert.equal(ids.length, 28);
  assert.deepEqual(ids.filter(id => !app.PREP[id]), []);
});

test("no household allergen, and none of the check-first foods", () => {
  const avoid = [...app.ALLERGEN_CATALOG].filter(a => a.def || a.id === "mustard"), bad = [];
  for (const r of mine) for (const g of r.ings) {
    for (const h of app.ingredientAllergenHits(g[3], avoid)) bad.push(`${r.id}: "${g[3]}" (${h.reason})`);
    for (const c of app.CHECKS) if (c[1].test(g[3])) bad.push(`${r.id}: "${g[3]}" is a check-first food (${c[0]})`);
    if (/\b(apples?|pears?|peach|cherr(y|ies)(?! tomato)|plums?|kiwi)\b/i.test(g[3])) bad.push(`${r.id}: "${g[3]}" (birch pollen)`);
  }
  assert.deepEqual(bad, []);
});

test("raw meat is cooked to a safe temperature, and the step says so", () => {
  const need = [[/^(boneless skinless )?chicken (thighs|breast|drumsticks)/i, "165°F"], [/^ground (beef|pork)/i, "160°F"], [/^(pork tenderloin|boneless beef chuck roast)/i, "145°F"]], bad = [];
  let seen = 0;
  for (const r of mine) for (const g of r.ings) for (const [re, t] of need) if (re.test(g[3])) { seen++; if (!r.steps.some(s => s[1].includes(t))) bad.push(`${r.id}: ${g[3]} needs ${t}`); }
  assert.equal(seen, 8);
  assert.deepEqual(bad, []);
  assert.match(mine.find(r => r.id === "sweet-and-sour-pork").steps.map(s => s[1]).join(" "), /rest .*at least 3 minutes/);
});

// The times a step says, added up: "3 minutes per side" is 6, "1 hour" is 60, "15–20 minutes" is any time between.
// ASIDE: a time that's a tip or a second way to do it, not part of this step's wait.
const ASIDE = /or 6–7 in a stand mixer|or on high for 5–6 hours|so go a minute past how you'd like it hot|for at least 3 minutes while you do the next step|Leave the pan on for a minute/g;
test("each timer matches the words in its step", () => {
  const bad = [];
  for (const r of mine) for (const [title, text, sec] of r.steps) {
    if (!sec) continue;
    let lo = 0, hi = 0;
    for (const [, from, to, unit, sides] of text.replace(ASIDE, "").matchAll(/(\d+|\ba)(?:–(\d+))? (minute|second|hour)s?( per side)?/g)) {
      const k = { second: 1, minute: 60, hour: 3600 }[unit] * (sides ? 2 : 1), a = from === "a" ? 1 : +from;
      lo += a * k; hi += (+to || a) * k;
    }
    if (sec > hi || sec < lo) bad.push(`${r.id} "${title}": the timer is ${sec / 60} min, the words say ${lo / 60}–${hi / 60}`);
  }
  assert.deepEqual(bad, []);
});

test("new foods are one sensible pantry item in the right aisle", () => {
  const cases = [
    ["deli ham, thinly sliced (plain, check label)", "ham", "Meat"],
    ["plain ham (cut ½ inch thick)", "ham", "Meat"],
    ["chicken drumsticks (about 8)", "bone-in chicken thighs", "Meat"],
    ["red onions (thinly sliced into rings)", "red onion", "Produce"],
    ["frying cheese (queso de freír, cut into ½-inch slices)", "frying cheese", "Dairy"],
    ["oyster crackers (egg-free, sesame-free, sunflower-free)", "oyster crackers", "Pantry"],
    ["canned pineapple rings (in juice, drained, juice saved)", "canned pineapple rings", "Pantry"],
    ["saved juice from the pineapple rings", "canned pineapple rings", "Pantry"],
    ["saved juice from the pineapple chunks", "pineapple chunks", "Pantry"],
  ];
  for (const [line, item, aisle] of cases) { assert.equal(app.itemOf(app.homeKey(line)), item, line); assert.equal(app.catOf(app.ingKey(line)), aisle, line); }
});

test("one can of pineapple covers the fruit and its juice", () => {
  const line = (id, serv) => app.list([{ id, serv }]).flatMap(g => [...g[1]]).filter(l => /pineapple/i.test(l.name)).map(l => l.amt);
  assert.deepEqual([...line("sweet-and-sour-pork", 4)], ["1 can"]);
  assert.deepEqual([...line("pineapple-upside-down-cake", 8)], ["1 can"]);
  assert.deepEqual([...line("pineapple-upside-down-cake", 16)], ["2 cans"]);
});
