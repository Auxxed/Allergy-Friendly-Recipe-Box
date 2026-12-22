// The shopping list has to say how much of what, in the right aisle, for our recipes and for ones people add.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// the app without a page: every data file, then the logic, with a clock and saved data we can set
function loadApp({ now = "2026-12-22T12:00:00", store = {} } = {}) {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const files = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]).filter(f => !/app\/(main|standalone)\.js/.test(f));
  const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : stub), apply: () => stub, construct: () => stub });
  const clock = { t: new Date(now).getTime() };
  class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const toasts = [];
  const ctx = vm.createContext({
    console, Math, Date: FakeDate, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl,
    document: stub, navigator: stub, location: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {}, toast: (...a) => { toasts.push(a); }, view: "recipes",
  });
  ctx.window = ctx;
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  // answers come back as plain JSON, so they compare with values made out here
  const run = code => { const j = JSON.stringify(vm.runInContext(code, ctx)); return j === undefined ? undefined : JSON.parse(j); };
  return { run, store, clock, toasts };
}
const lines = (run, plan, own = []) => { run(`for(const r of ${JSON.stringify(own)}) registerCustom(r); haveInit=true; have=new Set(); plan=${JSON.stringify(plan)};`); return run("shopGroups().flatMap(([cat,ls])=>ls.map(l=>({cat,text:l.need?l.name+' - need '+l.need:l.amt+' '+l.name,needs:l.needs,recipes:l.recipes})))"); };
const mine = ings => [{ id: "my-x-1", kind: "dinner", title: "X", base: 4, ings: ings.map(([a, u, n], i) => [String(i + 1).padStart(4, "0"), a, u, n]), steps: [["a", "b", 0]] }];

test("units from people's own recipes are written out or added up, never a bare number", () => {
  const { run } = loadApp();
  const ls = lines(run, [{ id: "my-x-1", serv: 4 }], mine([[2, "cans", "black beans"], [200, "g", "flour"], [500, "g", "ground beef"], [3, "cloves", "garlic, minced"], [1, "stick", "butter"], [1, "bunch", "scallions"], [1, "can", "water chestnuts, drained"]]));
  const find = re => ls.find(l => re.test(l.text));
  assert.match(find(/black beans/).text, /2 cans/);
  assert.match(find(/flour/).text, /all-purpose flour - need 7 oz/);
  assert.match(find(/ground beef/).text, /1¼ lb/);
  assert.match(find(/garlic/).needs, /3 garlic cloves/);
  assert.match(find(/butter/).needs, /½ cup/);
  assert.match(find(/scallions/).text, /1 bunch/);
  assert.ok(find(/water chestnuts/), "only plain water is left off");
});

test("a recipe that counts cheese in slices buys slices", () => {
  const { run } = loadApp();
  assert.equal(run(`ingKey(RECIPES.find(r=>r.id==="smash-burger-tacos").ings.map(i=>i[3]).find(n=>/^slices/.test(n)))`), "cheese slices");
});

test("broth is with the pantry goods, and fresh herbs, shallots and duck are not", () => {
  const { run } = loadApp();
  const cats = keys => keys.map(k => run(`catOf(${JSON.stringify(k)})`));
  assert.deepEqual([...new Set(cats(["chicken broth", "beef broth", "chicken or beef broth", "warm chicken or vegetable broth"]))], ["Pantry"]);
  assert.deepEqual([...new Set(cats(["shallot", "sprigs thyme", "thyme leaves", "sage leaves", "rosemary"]))], ["Produce"]);
  assert.deepEqual([...new Set(cats(["chicken breast", "ground beef", "boneless duck breasts", "pepperoni"]))], ["Meat"]);
});

test("the number on the list tab is the same before and after the list is first opened", () => {
  const { run } = loadApp();
  run(`plan=[{id:"lasagna",serv:8}]`);
  const before = run("leftToBuy()"); run("startHave()");
  assert.equal(before, run("leftToBuy()"));
});
