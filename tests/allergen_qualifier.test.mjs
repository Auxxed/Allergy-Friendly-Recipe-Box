// A "-free" word only clears the allergen it names.
// "egg-free mayo" is safe for eggs. "dairy-free coconut milk" is not safe for coconut,
// and "egg-free peanut butter" is not safe for peanuts.
// The fix lives in ingredientAllergenHits / clearedText in data/safety.js.
// app/sync.js and scripts/check.js must both call that helper (no second copy of the strip).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadApp() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const dataFiles = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1]);
  const stub = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub),
    apply: () => stub,
    construct: () => stub,
  });
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON,
    document: stub, navigator: stub, location: stub,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of dataFiles) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  vm.runInContext(fs.readFileSync(path.join(root, "app/core.js"), "utf8"), ctx, { filename: "core.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "app/sync.js"), "utf8"), ctx, { filename: "sync.js" });
  return ctx;
}

const app = loadApp();
// Copy out of the recipe-box vm. Node's deepEqual rejects empty arrays that were born in another realm.
const ids = (name) => [...app.allergenHitsInIngs([["0001", 1, "", name]]).map(h => h.id)];

const FIX = "Fix clearedText in data/safety.js: a \"-free\" word only clears the allergen it names, and only the product written right after it. app/sync.js and scripts/check.js must call ingredientAllergenHits, not a second strip.";

test("a -free qualifier does not hide a different allergen", () => {
  assert.ok(ids("dairy-free coconut milk").includes("coconut"), "dairy-free coconut milk must still flag coconut. " + FIX);
  assert.ok(ids("egg-free peanut butter").includes("peanuts"), "egg-free peanut butter must still flag peanuts. " + FIX);
  assert.ok(ids("dairy-free almond milk").includes("treenuts"), "dairy-free almond milk must still flag tree nuts. " + FIX);
  assert.ok(!ids("egg-free peanut butter").includes("eggs"), "egg-free peanut butter must not flag eggs. " + FIX);
});

test("the safe product phrases the box already uses stay clear", () => {
  for (const name of [
    "egg-free mayo",
    "soy sauce, sesame-free",
    "dried penne (egg-free)",
    "panko breadcrumbs (egg-free, sesame-free, check label)",
    "fettuccine or wide dried pasta (egg-free)",
    "ground nutmeg",
    "kabocha or butternut squash, peeled and cubed",
    "hot black tea (or chamomile, berry-free)",
    "burger sauce (our egg-free recipe)",
  ]) {
    assert.deepEqual(ids(name), [], `${name} is a safe built-in wording and must not flag. ${FIX}`);
  }
  assert.ok(ids("soy sauce").includes("sesame"), "soy sauce with no sesame-free note must flag sesame. " + FIX);
});

test("scripts/check.js uses the shared scanner, not a second avoid list", () => {
  const src = fs.readFileSync(path.join(root, "scripts/check.js"), "utf8");
  assert.match(src, /ingredientAllergenHits/, "scripts/check.js must call ingredientAllergenHits from data/safety.js so the deploy check cannot drift from the in-app scanner. " + FIX);
  const sync = fs.readFileSync(path.join(root, "app/sync.js"), "utf8");
  assert.match(sync, /ingredientAllergenHits/, "app/sync.js allergenHitsInIngs must call ingredientAllergenHits. " + FIX);
});
