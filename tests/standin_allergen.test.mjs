// A pantry stand-in may not sneak in an allergen the recipe line did not already have.
// Flour tortillas can stand in for corn tortillas only while gluten is off.
// Butter can stand in for shortening only while dairy is off.
// The item the recipe asked for is never blocked.
// Fix: filledBy in app/pantry.js, using allergenHitsInIngs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = "Fix filledBy in app/pantry.js: a stand-in may cover a need only when every allergen on the stand-in is already on that need (allergenHitsInIngs). Do not block the ingredient the recipe asked for.";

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
  for (const f of ["app/core.js", "app/sync.js", "app/browse.js", "app/shopping.js", "app/pantry.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  }
  return vm.runInContext(`({
    defaultIds: () => [...DEFAULT_ALLERGY_IDS],
    setAllergy(on) { me.allergy = { on, custom: [], hide: true }; clearAllergenCache(); },
    resetAllergy() { me.allergy = { on: [...DEFAULT_ALLERGY_IDS], custom: [], hide: true }; clearAllergenCache(); },
    covers(need, have) { return filledBy(need, new Set(have)); }
  })`, ctx);
}

const app = loadApp();
const on = (...extra) => app.setAllergy([...app.defaultIds(), ...extra]);

test("a stand-in cannot add an allergen the recipe line does not already have", () => {
  try {
    assert.ok(app.covers("corn tortillas", ["flour tortillas"]), "With gluten off, flour tortillas still cover corn tortillas. " + FIX);
    assert.ok(app.covers("vegetable shortening", ["butter"]), "With dairy off, butter still covers vegetable shortening. " + FIX);
    assert.ok(app.covers("chicken breast", ["chicken thighs"]), "Chicken thighs still cover chicken breast. " + FIX);

    on("gluten");
    assert.equal(app.covers("corn tortillas", ["flour tortillas"]), null, "Flour tortillas must not cover corn tortillas once gluten is on. " + FIX);
    assert.ok(app.covers("flour tortillas", ["flour tortillas"]), "The flour tortillas the recipe asked for stay available. " + FIX);
    assert.ok(app.covers("chicken breast", ["chicken thighs"]), "Turning gluten on must not block a stand-in that adds no allergen. " + FIX);

    on("dairy");
    assert.equal(app.covers("vegetable shortening", ["butter"]), null, "Butter must not cover vegetable shortening once dairy is on. " + FIX);
    assert.ok(app.covers("buttermilk", ["milk", "lemons"]), "Milk still covers buttermilk, which is already dairy. " + FIX);

    on("pork");
    assert.equal(app.covers("vegetable shortening", ["lard"]), null, "Lard must not cover vegetable shortening once pork is on. " + FIX);

    on("beef");
    assert.equal(app.covers("ground turkey", ["ground beef"]), null, "Ground beef must not cover ground turkey once beef is on. " + FIX);

    on("corn");
    assert.equal(app.covers("flour tortillas", ["corn tortillas"]), null, "Corn tortillas must not cover flour tortillas once corn is on. " + FIX);
    assert.deepEqual([...app.covers("corn or flour tortillas", ["flour tortillas", "corn tortillas"]).by], ["flour tortillas"]);

    on("gluten");
    assert.deepEqual([...app.covers("corn or flour tortillas", ["flour tortillas", "corn tortillas"]).by], ["corn tortillas"], "Prefer the allergen-free EITHER choice when both are on hand.");

    on("citrus");
    assert.equal(app.covers("buttermilk", ["milk", "lemons"]), null, "Lemons must not cover buttermilk once citrus is on. " + FIX);
    assert.deepEqual([...app.covers("buttermilk", ["milk", "lemons", "white vinegar"]).by], ["milk", "white vinegar"], "Should fall back to citrus-free milk + white vinegar for buttermilk.");
  } finally {
    app.resetAllergy();
  }
});
