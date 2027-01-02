// Every recipe has to add up, in every version its buttons can make:
// nothing on the shopping list that no step uses, nothing used twice, no "slice the duck" in the chicken version.
// Fix: the recipe in data/recipes-*.js (or additions, staples, holidays, thanksgiving, lighter).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const ctx = vm.createContext({ console });
ctx.window = ctx;
for (const [, f] of html.matchAll(/<script src="(data\/[^"]+\.js)"/g)) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const RECIPES = vm.runInContext("[...RECIPES, ...LIGHTER]", ctx);

// one entry per version of a recipe, built the way syncOpt in app/detail.js builds it
function versions(r) {
  const groups = r.optGroups?.length ? r.optGroups.map(g => g.opts) : r.opts?.length ? [r.opts] : [];
  let picks = [[]];
  for (const opts of groups) picks = picks.flatMap(p => opts.map(o => [...p, o]));
  return picks.map(pick => {
    let ings = [...r.ings], steps = [...r.steps], time = r.time;
    for (const o of pick) {
      if (o.drop) ings = ings.filter(g => !o.drop.includes(g[0]));
      for (const g of o.ings || []) { const i = ings.findIndex(x => x[0] === g[0]); if (i >= 0) ings[i] = g; else ings.push(g); }
      if (Array.isArray(o.steps)) steps = [...o.steps]; else if (o.steps) steps = steps.map((s, i) => o.steps[i] || s);
      if (o.stepTitles) steps = steps.flatMap(s => s[0] in o.stepTitles ? (o.stepTitles[s[0]] ? [o.stepTitles[s[0]]] : []) : [s]);
      time = o.time || time;
    }
    return { id: r.id, name: r.id + (pick.length ? ` [${pick.map(o => o.id).join(" + ")}]` : ""), ings, steps, time };
  });
}
const all = [...RECIPES].flatMap(versions);

test("every version uses all of its ingredients, and only those", () => {
  const bad = [];
  for (const v of all) {
    const used = new Set(v.steps.flatMap(s => [...s[1].matchAll(/\{(\d{4})\}/g)].map(m => m[1])));
    for (const g of v.ings) if (!used.has(g[0])) bad.push(`${v.name}: no step uses "${g[3]}"`);
    for (const id of used) if (!v.ings.some(g => g[0] === id)) bad.push(`${v.name}: a step asks for {${id}}, which isn't in the list`);
  }
  assert.deepEqual(bad, []);
});

// Two steps that both take the whole amount: say "half of", "the rest of" or "1 cup of" in one of them.
const SPLIT = /\b(half|rest|remaining|thirds?|quarters?|reserved|saved|splash|pinch|most|all but|whites?|greens?|zest|juice|parts?|few|little|some|more|another|again|extra)\b|\b(cups?|tablespoons?|teaspoons?|cloves?|slices?) of\b/i;
// read and fine: these set something out first and use it later
const FINE = new Set(["parmesan-pork-chops 0014", "buffalo-wings 0013", "chef-pork-osso-buco 0009"]);
test("nothing is used up twice", () => {
  const bad = [];
  for (const v of all) for (const g of v.ings) {
    if (FINE.has(v.id + " " + g[0])) continue;
    const uses = v.steps.flatMap(s => s[1].split("{" + g[0] + "}").slice(0, -1).map(before => before.slice(-40).split(/[{.]/).pop()));
    if (uses.length < 2) continue;
    const whole = uses.filter(u => !SPLIT.test(u)).length;
    if (whole > 1 || (whole === 1 && !SPLIT.test(uses[0]) && /\d|½|¼|¾|⅓|⅔/.test(uses.slice(1).join()))) bad.push(`${v.name}: "${g[3]}" is used up in one step, then used again`);
  }
  assert.deepEqual(bad, []);
});

test("a version never talks about the meat it swapped out", () => {
  const bad = [];
  for (const v of all.filter(v => v.name !== v.id)) {
    const names = v.ings.map(g => g[3]).join(" ").toLowerCase();
    for (const s of v.steps) for (const meat of ["duck", "beef", "steak", "chicken", "turkey", "pork", "bacon", "sausage", "lamb", "ham"])
      if (new RegExp(`\\b${meat}\\b`, "i").test(s[1]) && !names.includes(meat)) bad.push(`${v.name}: "${s[0]}" says ${meat}`);
  }
  assert.deepEqual(bad, []);
});

test("tough cuts get long enough to pull apart", () => {
  const bad = [];
  for (const v of all) {
    const cut = v.ings.find(g => /\b(chuck|pork shoulder|short ribs|shanks|brisket)\b/i.test(g[3]) && !/ground/i.test(g[3]));
    if (cut && Math.max(...v.steps.map(s => s[2] || 0)) < 3600) bad.push(`${v.name}: ${cut[3]} cooks under an hour`);
  }
  assert.deepEqual(bad, []);
});

// Fix: time on the recipe. These really do two timed things at once; everything else has to fit.
const OVERLAP = new Set(["alton-gyros", "chicken-bacon-ranch-pizza", "buffalo-chicken-pizza", "bbq-chicken-pizza", "baked-feta-pasta", "spaghetti-squash-bolognese"]);
test("the time on a recipe covers its timers", () => {
  const bad = [];
  for (const r of RECIPES) {
    if (OVERLAP.has(r.id) || /\+ [a-z]/.test(r.time)) continue; // "+ cooling" has no number to check
    const total = r.time.replace(/½/g, ".5").split("+").reduce((m, p) => m + (p.match(/([\d.]+)\s*hr/)?.[1] || 0) * 60 + +(p.match(/(\d+)\s*min/)?.[1] || 0), 0);
    const timers = r.steps.filter(s => !/\b(while|meanwhile|if you have time|start the rice|make the rice)\b/i.test(s[0] + " " + s[1])).reduce((m, s) => m + (s[2] || 0) / 60, 0);
    if (timers > total * 1.1) bad.push(`${r.id}: says ${r.time}, the timers add up to ${Math.round(timers)} min`);
  }
  assert.deepEqual(bad, []);
});

test("every pancake recipe has a working no-baking-powder toggle", () => {
  const pancakes = RECIPES.filter(r => /-pancakes$/.test(r.id));
  assert.ok(pancakes.length >= 4);
  for (const r of pancakes) {
    const noBp = versions(r).find(v => v.name.includes("[no-bp]"));
    assert.ok(noBp, `${r.id} should have a no-bp option`);
    assert.ok(!noBp.ings.some(g => /baking powder/i.test(g[3])), `${r.id} [no-bp] still lists baking powder`);
    assert.ok(noBp.ings.some(g => /baking soda/i.test(g[3])), `${r.id} [no-bp] should use baking soda for lift`);
    assert.ok(noBp.ings.some(g => /lemon juice|vinegar/i.test(g[3])), `${r.id} [no-bp] should pair baking soda with an acid`);
  }
});
