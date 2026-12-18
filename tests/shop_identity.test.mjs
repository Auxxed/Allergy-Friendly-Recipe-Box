// The shopping list must name the food the recipe asked for.
// A short alias ("rice", "potato", "mozzarella", "milk powder", "milk") must not
// swallow a more specific food, and every "-free" tag on the ingredient must
// survive onto the line (not only the first egg-free or sesame-free).
// Fix: data/shopping.js ALIAS order, app/shopping.js free-tag collection,
// and data/pantry.js AISLE for potato gnocchi.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = "Put the specific food before the shorter alias in data/shopping.js (rice noodles before rice, gnocchi before potato, string cheese before mozzarella, buttermilk powder before milk powder, heavy cream before milk). In app/shopping.js keep every -free tag, not only the first egg-free or sesame-free. File potato gnocchi under Pantry in data/pantry.js AISLE.";

function loadApp() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const dataFiles = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1]);
  const stub = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub),
    apply: () => stub,
    construct: () => stub,
  });
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl,
    document: stub, navigator: stub, location: stub,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of dataFiles) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  for (const f of ["app/core.js", "app/sync.js", "app/browse.js", "app/shopping.js", "app/pantry.js", "app/plan.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  }
  return vm.runInContext(`({
    ingKey, shopGroups,
    linesFor(id) {
      const r = RECIPES.find(x => x.id === id);
      plan = [{ id, serv: r.base }];
      return shopGroups().flatMap(([cat, items]) => items.map(it => ({ cat, name: it.name })));
    }
  })`, ctx);
}

const app = loadApp();
const names = (id) => [...app.linesFor(id)].map(l => `${l.cat}: ${l.name}`);

test("a short alias does not rename a more specific food", () => {
  const cases = [
    ["wide flat rice noodles (pad thai or pad see ew style)", "rice noodles"],
    ["dried rice noodles (phở style)", "rice noodles"],
    ["rice vermicelli noodles", "rice noodles"],
    ["shelf-stable potato gnocchi (egg-free, check label)", "potato gnocchi"],
    ["mozzarella string cheese sticks, unwrapped", "mozzarella string cheese sticks"],
    ["buttermilk powder (optional)", "buttermilk powder"],
    ["heavy cream or milk", "heavy cream"],
  ];
  for (const [ingredient, key] of cases) {
    assert.equal(app.ingKey(ingredient), key, `"${ingredient}" keyed as "${app.ingKey(ingredient)}". ${FIX}`);
  }
});

test("the shopping line buys that food and keeps every -free tag", () => {
  const noodles = names("pad-see-ew").join("\n");
  assert.match(noodles, /rice noodles/, `Pad See Ew list:\n${noodles}\n${FIX}`);
  assert.doesNotMatch(noodles, /long-grain white rice/, `Pad See Ew list:\n${noodles}\n${FIX}`);

  const gnocchi = [...app.linesFor("crispy-gnocchi-skillet")];
  const gLine = gnocchi.find(l => /gnocchi/i.test(l.name));
  assert.ok(gLine, `Gnocchi list has no gnocchi line:\n${gnocchi.map(l => l.cat + ": " + l.name).join("\n")}\n${FIX}`);
  assert.equal(gLine.cat, "Pantry", `Gnocchi filed under ${gLine.cat}. ${FIX}`);
  assert.match(gLine.name, /egg-free/, `Gnocchi line dropped egg-free: ${gLine.name}. ${FIX}`);
  assert.doesNotMatch(gnocchi.map(l => l.name).join("\n"), /russet potatoes/, `Gnocchi list bought potatoes. ${FIX}`);

  const cheese = names("mozzarella-sticks").join("\n");
  assert.match(cheese, /string cheese/, `Mozzarella sticks list:\n${cheese}\n${FIX}`);
  assert.doesNotMatch(cheese, /shredded mozzarella/, `Mozzarella sticks list:\n${cheese}\n${FIX}`);

  const rings = names("homemade-funyuns").join("\n");
  assert.match(rings, /buttermilk powder/, `Funyuns list:\n${rings}\n${FIX}`);
  assert.doesNotMatch(rings, /nonfat dry milk powder/, `Funyuns list:\n${rings}\n${FIX}`);

  const ramen = names("creamy-garlic-butter-ramen").join("\n");
  assert.match(ramen, /heavy cream/, `Ramen list:\n${ramen}\n${FIX}`);

  const katsu = names("chicken-katsu-curry").join("\n");
  const crumbs = katsu.split("\n").find(l => /breadcrumb/i.test(l)) || "";
  assert.match(crumbs, /egg-free/, `Katsu breadcrumbs: ${crumbs}. ${FIX}`);
  assert.match(crumbs, /sesame-free/, `Katsu breadcrumbs: ${crumbs}. ${FIX}`);

  const lomo = names("lomo-saltado").join("\n");
  const fries = lomo.split("\n").find(l => /fries/i.test(l)) || "";
  assert.match(fries, /sunflower-free/, `Lomo fries: ${fries}. ${FIX}`);

  const hash = names("crispy-potato-bacon-breakfast-tacos").join("\n");
  assert.match(hash, /Pantry: frozen hash browns/, `Breakfast tacos list:\n${hash}`);
  assert.doesNotMatch(hash, /russet potatoes/, `Breakfast tacos bought russet potatoes:\n${hash}`);

  const chops = names("parmesan-pork-chops").join("\n");
  assert.doesNotMatch(chops, /milk \(mustard-free\)|flour \(mustard-free\)/, `Option label leaked onto shopping item:\n${chops}`);

  const smash = names("smash-burger-tacos").join("\n");
  const pickles = smash.split("\n").find(l => /pickles/i.test(l)) || "";
  assert.match(pickles, /mustard-free/, `Smash burger pickles should keep mustard-free: ${pickles}`);
});
