// The pantry and the shopping list both start from the recipe's own words. One thing at home has to be one button,
// however a recipe words it, and it has to be in the right aisle.
// Fix: SAME, EITHER and AISLE in data/pantry.js.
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
const app = vm.runInContext("({RECIPES,ingKey,homeKey,itemOf,catOf,SAME,EITHER,PREP,ICONS,NUTRI,SERV,SUB,MAKE_ID,TG_DISHES,SHELF})", ctx);
const optsOf = r => [...(r.opts || []), ...(r.optGroups || []).flatMap(g => g.opts)];
const names = [...app.RECIPES].flatMap(r => [...r.ings, ...optsOf(r).flatMap(o => o.ings || [])].map(g => g[3]));

test("a pantry tick covers every way a recipe words that food", () => {
  const cases = [
    ["low-sodium beef broth", ["beef broth (clean label)", "additional beef broth (clean label)"]],
    ["low-sodium chicken broth", ["chicken broth (clean label)"]],
    ["parsley", ["fresh flat-leaf parsley, finely chopped"]],
    ["thyme sprigs", ["sprigs fresh thyme (plus 1 bay leaf)", "fresh thyme leaves"]],
    ["tomato", ["large roma tomato, diced", "roma tomatoes, diced"]],
    ["oranges", ["navel oranges, peeled with pith removed and sliced into rounds"]],
    ["frozen corn kernels", ["frozen sweet corn kernels"]],
    ["balsamic vinegar", ["aged balsamic vinegar (or fresh lemon juice)"]],
    ["capers", ["capers in brine, drained and rinsed"]],
  ];
  for (const [tick, lines] of cases) for (const l of lines) assert.equal(app.homeKey(l), tick, l);
});

test("an old tick moves to the name it goes by now", () => {
  assert.equal(app.itemOf("beef broth"), "low-sodium beef broth");
  assert.equal(app.itemOf("flat-leaf parsley"), "parsley");
  assert.equal(app.itemOf("flour or corn tortillas"), "flour tortillas");
  // a name never points at another name that has moved too
  for (const [from, to] of Object.entries(app.SAME)) assert.ok(!(to in app.SAME) && !(to in app.EITHER), `${from} points at ${to}, which has moved`);
  for (const [from, to] of Object.entries(app.EITHER)) for (const k of to) assert.ok(!(k in app.SAME) && !(k in app.EITHER), `${from} points at ${k}, which has moved`);
});

test("food is in the right aisle", () => {
  const rules = [
    [/\b(broth|stock)\b/i, "Pantry"],
    [/^(fresh )?(rosemary|sprigs fresh thyme|fresh thyme|sage leaves|shallot|parsley|basil)\b/i, "Produce"],
    [/\b(duck|chicken (thighs|breasts?|wings)|ground (beef|turkey|pork|lamb)|pepperoni(?!ncini)|bacon|lamb|sausage)\b/i, "Meat"],
  ];
  const bad = new Set();
  for (const n of names) {
    const k = app.ingKey(n); if (!k) continue;
    const rule = rules.find(([re]) => re.test(k) || re.test(n.replace(/\([^)]*\)/g, "")));
    if (rule && app.catOf(k) !== rule[1] && app.catOf(k) !== "Make first") bad.add(`${k} is in ${app.catOf(k)}, not ${rule[1]}`);
  }
  assert.deepEqual([...bad], []);
});

test("no table keeps a recipe that is gone", () => {
  const ids = new Set([...app.RECIPES].map(r => r.id)), bad = [];
  for (const t of ["PREP", "ICONS", "NUTRI", "SERV", "SUB"]) for (const id of Object.keys(app[t])) if (!ids.has(id)) bad.push(`${t}: ${id}`);
  for (const id of Object.values(app.MAKE_ID)) if (!ids.has(id)) bad.push(`MAKE_ID: ${id}`);
  for (const d of app.TG_DISHES) if (!ids.has(d[0])) bad.push(`TG_DISHES: ${d[0]}`);
  assert.deepEqual(bad, []);
});

// Fix: 23 cooked dishes said 4–5 days (tamales 5–7), while the box's own kitchen tip and the USDA say 3–4.
// Epis said 2 weeks and pesto 5 days; food made of raw garlic and oil gets 4 days in the fridge.
test("cooked meals and garlic in oil get safe fridge times", () => {
  const days = s => Math.max(0, ...[...String(s || "").matchAll(/(\d+)(?:[–-](\d+))?\s*(day|week|month)/g)].map(x => (+x[2] || +x[1]) * { day: 1, week: 7, month: 30 }[x[3]]));
  const sweet = new Set(["dessert", "celebrate", "drink", "cocktail"]), bad = [];
  // bacon baked into muffins is cured and cooked dry: 4–5 days
  const cooked = /\b(chicken|beef|pork|turkey|lamb|sausage|ham|steaks?|beans|rice|pasta|spaghetti|ziti|potatoes)\b/i;
  for (const r of app.RECIPES) {
    const p = app.PREP[r.id]; if (!p || sweet.has(r.kind) || ["sauce", "basic"].includes(r.kind)) continue;
    if (r.ings.some(g => cooked.test(g[3].replace(/\([^)]*\)/g, "")) && g[2] !== "tsp") && days(p[1]) > 4) bad.push(`${r.id}: ${p[1]}`);
  }
  assert.deepEqual(bad, []);
  for (const id of ["haitian-epis", "nut-free-pesto"]) assert.ok(days(app.PREP[id][1]) <= 4, id);
  // a dressing made with our mayo doesn't outlast the mayo
  assert.ok(days(app.PREP["caesar-dressing"][1]) <= days(app.PREP["milk-mayo"][1]));
});

test("the pantry and the recipe agree on how long homemade things keep", () => {
  const days = s => { const m = /(\d+)(?:[–-](\d+))?\s*(day|week)/.exec(s || ""); return m ? (+m[2] || +m[1]) * (m[3] === "week" ? 7 : 1) : 0; };
  for (const [name, id] of Object.entries(app.MAKE_ID)) {
    const shelf = app.SHELF[app.homeKey(name) || name], p = app.PREP[id];
    if (shelf && p && p[1]) assert.ok(shelf <= days(p[1]), `${name}: the pantry says ${shelf} days, the recipe says ${p[1]}`);
  }
});

test("a counter time isn't shown as a fridge time", () => {
  const bad = Object.entries(app.PREP).filter(([, p]) => /airtight|wrapped|room temperature|counter/i.test(p[1] || "")).map(([id, p]) => `${id}: ${p[1]}`);
  assert.deepEqual(bad, []);
});
