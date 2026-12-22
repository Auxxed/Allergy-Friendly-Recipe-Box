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
