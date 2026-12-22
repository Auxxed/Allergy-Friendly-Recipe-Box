// A swap offered for one allergen may not bring in another allergen the person has on.
// "Milk and flour" is no answer for an egg when dairy is off the table, and regular cornflakes have barley malt.
// Fix: ALLERGY_SWAPS in data/safety.js. List every allergen a swap contains, and end each rule with one that is safe for everybody.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = "Fix ALLERGY_SWAPS in data/safety.js.";

function loadApp() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const files = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1]).concat("app/core.js", "app/sync.js");
  const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
  const ctx = vm.createContext({
    console, document: stub, navigator: stub, location: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  return vm.runInContext(`({
    swaps: ALLERGY_SWAPS, ids: ALLERGEN_CATALOG.map(a => a.id),
    scan: (t, ids) => ingredientAllergenHits(t, ALLERGEN_CATALOG.filter(a => ids.includes(a.id))).map(h => h.id),
    swapFor(name, aid, on) { me.allergy = { on, custom: [], hide: true }; return smartSwapFor(name, aid); }
  })`, ctx);
}
const app = loadApp();
const ids = [...app.ids];
// "(check label for nuts)" warns about nuts, it doesn't offer them
const offered = t => t.replace(/\((?:check|regular kinds have)[^)]*\)/g, " ");
const scan = t => [...new Set([...app.scan(offered(t), ids)])];
// oats need a certified gluten-free pack
const oats = t => /\boats?\b|\boat-based\b/i.test(t) && !/certified gluten-free oat/i.test(t);

test("every swap lists the allergens it contains", () => {
  for (const rule of app.swaps) for (const [text, bad] of rule.options) {
    const missed = scan(text).filter(a => !bad.includes(a) && a !== rule.aid);
    if (oats(text) && !bad.includes("gluten") && !/check label for gluten/.test(text)) missed.push("gluten (oats)");
    assert.deepEqual(missed, [], `${rule.aid} swap "${text}" contains ${missed} but doesn't list it. ${FIX}`);
    assert.ok(!scan(text).includes(rule.aid), `${rule.aid} swap "${text}" contains the allergen it replaces. ${FIX}`);
  }
});

test("every rule ends with a swap that is safe for everybody", () => {
  for (const rule of app.swaps) assert.equal(rule.options.at(-1)[1].length, 0, `${rule.aid} ${rule.re}: the last option has to work for every profile. ${FIX}`);
});

test("cornflakes and rice cereal are only offered as certified gluten-free", () => {
  for (const rule of app.swaps.filter(r => r.aid === "gluten")) for (const [text] of rule.options) {
    if (/corn ?flakes|rice cereal/i.test(text)) assert.match(text, /certified gluten-free (cornflakes|rice cereal)/i, `Regular cereal has barley malt: "${text}". ${FIX}`);
  }
});

test("with any two allergens on, no swap brings in the other one", () => {
  const lines = {
    eggs: ["2 large eggs", "mayonnaise", "egg noodles", "brioche buns", "Caesar dressing", "meringue"], dairy: ["milk", "butter", "heavy cream", "buttermilk", "parmesan", "cheddar", "sour cream", "cream cheese", "ice cream", "egg-free mayo", "pesto"],
    gluten: ["all-purpose flour", "bread", "panko breadcrumbs", "spaghetti", "flour tortillas", "soy sauce", "beer"], peanuts: ["peanut oil", "peanut butter"], treenuts: ["almond milk", "almond flour", "almond extract", "pesto", "chopped walnuts"],
    soy: ["soy sauce", "tofu", "hoisin"], fish: ["Worcestershire sauce", "fish sauce", "salmon fillets", "Caesar dressing"], shellfish: ["oyster sauce", "shrimp"], sesame: ["sesame oil", "tahini", "soy sauce", "hummus"],
    peas: ["frozen peas", "pea protein"], coconut: ["coconut oil", "coconut milk", "coconut aminos", "whipped topping", "shredded coconut"], sunflower: ["sunflower oil", "sunflower seeds"], berries: ["strawberries", "cranberry sauce"],
    birch: ["raw apple", "kiwi"], mustard: ["Dijon mustard"], corn: ["cornstarch", "cornmeal", "corn", "tortilla chips", "corn tortillas"], allium: ["garlic cloves", "onion", "adobo seasoning"],
    nightshade: ["russet potatoes", "tomatoes", "bell pepper", "hot sauce"], citrus: ["lemon juice", "orange"], pork: ["bacon", "Italian sausage", "pork chops", "hot dogs"], beef: ["ground beef", "beef broth", "ribeye"], cilantro: ["cilantro", "pico de gallo"],
  };
  for (const aid of ids) for (const other of ids) for (const line of lines[aid]) {
    const swap = app.swapFor(line, aid, [aid, other]);
    const hits = [...app.scan(offered(swap), [aid, other])];
    assert.deepEqual(hits, [], `"${line}" with ${aid} and ${other} on is offered "${swap}", which has ${hits}. ${FIX}`);
  }
});
