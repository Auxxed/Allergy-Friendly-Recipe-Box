// The allergy profile has to see everything a dish is made of: what is inside our own homemade parts,
// and words people type themselves, whatever accents, plurals or commas they use.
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
const profile = (run, on, custom = []) => run(`me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,...${JSON.stringify(on)}],custom:${JSON.stringify(custom)},hide:true}); clearAllergenCache();`);
const isShown = (run, id) => run(`shown(RECIPES.find(r=>r.id===${JSON.stringify(id)}))`);
const missed = (run, re) => run(`RECIPES.filter(r=>r.ings.some(i=>${re}.test(i[3]))&&!allergenHits(r).length).map(r=>r.id)`);

test("the box still fits the default profile", () => {
  const { run } = loadApp();
  assert.deepEqual(run("RECIPES.filter(r=>allergenHits(r).length).map(r=>r.id)"), []);
});

test("milk inside our egg-free mayo counts when dairy is on", () => {
  const { run } = loadApp();
  profile(run, ["dairy"]);
  assert.equal(isShown(run, "salade-russe"), false);
  assert.deepEqual(run(`allergenHitsInIngs([["1",1,"","egg-free mayo"]]).map(h=>h.id)`), ["dairy"]);
  // a name that says the food was left out is believed
  assert.deepEqual(run(`allergenHitsInIngs([["1",1,"","egg-free mayo (dairy-free)"]])`), []);
});

test("no shown recipe calls for a homemade part that is hidden", () => {
  const { run } = loadApp();
  for (const id of run("ALLERGEN_CATALOG.map(a=>a.id)")) {
    profile(run, [id]);
    assert.deepEqual(run("RECIPES.filter(shown).filter(r=>partsOf(r).some(p=>!shown(p))).map(r=>r.id)"), [], id);
  }
});

test("typed avoid words find accents, plurals and other forms", () => {
  const { run } = loadApp();
  const cases = { jalapeno: "/jalape/i", "JALAPEÑOS": "/jalape/i", sazon: "/saz[oó]n/i", tomatoes: "/tomato/i", onions: "/\\bonion/i", "bell peppers": "/bell pepper/i", Limes: "/\\blimes?\\b/i", cherry: "/cherr(y|ies)/i", cherries: "/cherr(y|ies)/i", potatoes: "/potato/i", egg: "/\\beggs\\b/i", "all purpose flour": "/all-purpose flour/i" };
  for (const [word, re] of Object.entries(cases)) { profile(run, [], [word]); assert.deepEqual(missed(run, re), [], word); }
  profile(run, [], ["ham"]);
  assert.deepEqual(run(`allergenHitsInIngs([["1",1,"","graham crackers"],["2",1,"","hamburger buns, egg-free"]])`), [], "ham is not graham or hamburger");
});

test("several foods typed at once are several avoids", () => {
  const { run } = loadApp();
  assert.deepEqual(run(`normAllergy({on:[],custom:["tomatoes, onions","garlic and celery","half and half",""]}).custom`), ["tomatoes", "onions", "garlic", "celery", "half and half"]);
});

test("typing a whole allergen turns that allergen on", () => {
  const { run } = loadApp();
  assert.deepEqual(run(`normAllergy({on:[],custom:["Dairy","wheat","coconut milk"]})`), { on: ["dairy", "gluten"], custom: ["coconut milk"], hide: true });
});

test("the 26th avoid is kept", () => {
  const { run } = loadApp();
  assert.equal(run(`normAllergy({on:[],custom:Array.from({length:30},(_,i)=>"food"+i)}).custom.length`), 30);
});

test("changing a recipe's ingredients refreshes what we worked out from them", () => {
  const rec = ings => ({ id: "my-x-1", kind: "dinner", title: "X", base: 4, ings, steps: [["a", "b", 0]] });
  const { run } = loadApp({ store: { "recipebox.custom": JSON.stringify([rec([["0001", 1, "lb", "ground beef"]])]) } });
  profile(run, ["dairy"]);
  const look = () => run(`(()=>{ const r=RECIPES.find(x=>x.id==="my-x-1"); return [shown(r),labelsFor(r).map(l=>l[0])]; })()`);
  assert.deepEqual(look(), [true, []]);
  run(`registerCustom(${JSON.stringify(rec([["0001", 1, "lb", "ground beef"], ["0002", 2, "tbsp", "butter"], ["0003", 2, "tbsp", "soy sauce, sesame-free"]]))})`);
  assert.equal(look()[0], false, "the butter just added is seen");
  assert.ok(look()[1].includes("soy sauce"), "and so is the soy sauce label check");
});
