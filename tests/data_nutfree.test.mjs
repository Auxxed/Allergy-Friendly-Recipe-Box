// "nut-free" on a peanut product means no tree nuts. It must never hide the peanuts.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(new URL("../data/safety.js", import.meta.url), "utf8") + ";globalThis.hits=n=>ingredientAllergenHits(n,ALLERGEN_CATALOG).map(h=>h.id)", ctx);

test("nut-free never clears peanuts", () => {
  for (const n of ["peanut butter (nut-free)", "nut-free peanut butter", "peanut sauce, nut-free"]) assert.ok(ctx.hits(n).includes("peanuts"), n);
  assert.ok(!ctx.hits("peanut-free chocolate").includes("peanuts"));
  assert.ok(!ctx.hits("nut-free pesto").includes("treenuts"));
});
test("albumin and gelato count as egg", () => {
  for (const n of ["albumin", "ovalbumin", "vanilla gelato"]) assert.ok(ctx.hits(n).includes("eggs"), n);
  assert.ok(!ctx.hits("egg-free gelato").includes("eggs"));
});
