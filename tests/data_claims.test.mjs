// Claims on an ingredient line that must not hide a real allergen, and names the scanner has to know.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({ console });
ctx.window = ctx;
vm.runInContext(fs.readFileSync(path.join(root, "data/safety.js"), "utf8"), ctx);
const hits = (line, id) => vm.runInContext(`ingredientAllergenHits(${JSON.stringify(line)},ALLERGEN_CATALOG.filter(a=>a.id===${JSON.stringify(id)})).length>0`, ctx);

const cases = [
  ["milk free from eggs", "dairy", true], ["milk free from eggs", "eggs", false], ["free from eggs", "eggs", false],
  ["brownies with or without nuts", "treenuts", true], ["brownies with or without nuts", "peanuts", true],
  ["granola, not free from nuts", "treenuts", true], ["granola without nuts", "treenuts", false], ["chocolate, free of nuts", "treenuts", false],
  ["gluten-free wheat starch", "gluten", true], ["gluten free barley malt", "gluten", true], ["wheat-free rye bread", "gluten", true],
  ["gluten-free flour", "gluten", false], ["gluten-free buckwheat flour", "gluten", false], ["gluten-free pasta", "gluten", false], ["buns (gluten-free)", "gluten", false],
  ["buns (not gluten-free)", "gluten", true], ["non-vegan mayo", "eggs", true], ["vegan mayo", "eggs", false],
  ["dairy", "dairy", true], ["dairy-free cheese", "dairy", false], ["no dairy", "dairy", false], ["non-dairy whipping cream", "dairy", false], ["non-dairy topping", "dairy", false], ["non-dairy creamer", "dairy", true],
  ["sodium caseinates", "dairy", true], ["milkfat", "dairy", true], ["vital gluten", "gluten", true], ["albumen powder", "eggs", true], ["lysozyme", "eggs", true], ["soyabeans", "soy", true],
  ["Cape Cod potato chips", "fish", false], ["cod fillets", "fish", true], ["free-range eggs", "eggs", true], ["eggs, free range", "eggs", true],
];
test("claims don't hide a real allergen, and the usual label names are known", () => {
  for (const [line, id, want] of cases) assert.equal(hits(line, id), want, `${line} / ${id}`);
});
