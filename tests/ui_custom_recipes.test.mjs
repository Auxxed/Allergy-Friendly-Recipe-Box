// Recipes people type or import themselves: amounts, timers, scaling, editing and allergy checks.
// Fix: app/ai.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]);

const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub,
});
function loadApp() {
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL,
    document: stub, navigator: stub, location: stub, history: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of scripts.filter(f => f !== "app/main.js")) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  return (code) => vm.runInContext(code, ctx);
}
const run = loadApp();
const get = code => JSON.parse(run(`JSON.stringify(${code})`));

const parse = line => get(`parseIngLines(${JSON.stringify(line)})[0].slice(1)`);

test("amounts people really type are read as amounts", () => {
  const cases = [
    ["1 1/2 cups flour", 1.5, "cup", "flour"], ["1½ cups flour", 1.5, "cup", "flour"], ["1-1/2 cups sugar", 1.5, "cup", "sugar"],
    ["1 1⁄2 cups milk", 1.5, "cup", "milk"], ["½ tsp salt", 0.5, "tsp", "salt"], ["1,5 cups milk", 1.5, "cup", "milk"],
    ["1,000 g potatoes", 1000, "g", "potatoes"], ["200g flour", 200, "g", "flour"], ["1.5kg beef", 1.5, "kg", "beef"],
    ["2-3 cloves garlic", 3, "cloves", "garlic"], ["2–3 cloves garlic", 3, "cloves", "garlic"], ["2 to 3 tbsp oil", 3, "tbsp", "oil"],
    ["1 (14 oz) can beans", 1, "", "(14 oz) can beans"], ["2 - 14 oz cans tomatoes", 2, "", "14 oz cans tomatoes"], ["4 large potatoes", 4, "", "large potatoes"],
  ];
  for (const [line, qty, unit, name] of cases) assert.deepEqual(parse(line), [qty, unit, name], line);
});

test("a line with no amount doesn't turn into one of something", () => {
  for (const line of ["Salt to taste", "a pinch of salt", "2% milk", "3-inch piece of ginger", "7up"]) {
    const g = get(`parseIngLines(${JSON.stringify(line)})`);
    assert.equal(g[0][3], line);
    assert.equal(get(`amounts({id:"my-x",base:4,ings:${JSON.stringify(g)}},8)["0001"].amt`), "", line);
  }
});

test("a step's timer matches the time it says", () => {
  const sec = s => get(`parseStepLines(${JSON.stringify(s)})[0][2]`);
  assert.equal(sec("Bake 25-30 minutes"), 25 * 60);
  assert.equal(sec("Simmer 5 to 10 min"), 5 * 60);
  assert.equal(sec("Braise 1 hour 30 minutes"), 90 * 60);
  assert.equal(sec("Rest overnight"), 0);
});

test("steps follow the servings when they repeat an ingredient line", () => {
  const text = "2 tbsp olive oil\n1 lb beef chuck\nsalt to taste";
  run(`t_ings=parseIngLines(${JSON.stringify(text)}); t_steps=linkSteps(parseStepLines("Sear: Heat 2 tbsp olive oil, add 1 lb beef chuck and salt to taste. Not 12 tbsp olive oil."),ingLines(${JSON.stringify(text)}),t_ings)`);
  assert.equal(get("t_steps[0][1]"), "Heat {0001}, add {0002} and salt to taste. Not 12 tbsp olive oil.");
  assert.match(get(`fillStep(t_steps[0][1],amounts({id:"my-x",base:4,ings:t_ings},8))`), /2 lb<\/b> beef chuck/);
  // and the edit form shows the same words that were typed
  assert.equal(get("ingsToLines(t_ings)"), text);
  assert.match(get("stepsToLines(t_steps,t_ings)"), /^Sear: Heat 2 tbsp olive oil, add 1 lb beef chuck/);
});

test("editing a recipe updates the allergy check, search and calories", () => {
  const rec = (title, ing, cal) => JSON.stringify({ id: "my-dip-1a2b", kind: "side", title, base: 4, calories: cal, ings: [["0001", 1, "cup", ing]], steps: [["Mix", "Mix.", 0]] });
  run(`registerCustom(${rec("Tahini Dip", "tahini", 200)})`);
  assert.ok(get(`allergenHits(RECIPES.find(r=>r.id==="my-dip-1a2b")).length`) > 0);
  assert.equal(get(`matchTier(RECIPES.find(r=>r.id==="my-dip-1a2b"),["tahini"])`), 0);
  run(`registerCustom(${rec("Bean Dip", "black beans", 0)})`);
  assert.equal(get(`allergenHits(RECIPES.find(r=>r.id==="my-dip-1a2b")).length`), 0);
  assert.equal(get(`matchTier(RECIPES.find(r=>r.id==="my-dip-1a2b"),["tahini"])`), -1);
  assert.equal(get(`matchTier(RECIPES.find(r=>r.id==="my-dip-1a2b"),["bean"])`), 0);
  assert.equal(run(`NUTRI["my-dip-1a2b"]`), undefined);
});

test("an icon is one whole emoji and can't carry markup", () => {
  assert.equal(get(`oneEmoji("👨‍🍳🍲")`), "👨‍🍳");
  run(`registerCustom({id:"my-x-1a2b",title:"X",icon:"<!--",ings:[],steps:[]})`);
  assert.equal(get(`ICONS["my-x-1a2b"]`), "&lt;!--");
});
