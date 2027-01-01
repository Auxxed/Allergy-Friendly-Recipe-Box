// What to use up and what to keep stocked: nothing past its date, nothing the profile avoids.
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
const DAY = 864e5, now = "2026-12-22T18:00:00", t0 = new Date(now).getTime();
const home = (items) => ({ "recipebox.v1": JSON.stringify({ have: Object.keys(items), haveInit: true, haveAt: Object.fromEntries(Object.entries(items).map(([k, days]) => [k, { t: t0 - days * DAY }])) }) });

test("ground beef a week past its date is never suggested, and fresh ground beef is", () => {
  const old = loadApp({ now, store: home({ "ground beef": 9, onion: 1 }) });
  old.run("load(); renderWeek=()=>{}; fillWeek();");
  assert.deepEqual(old.run("activePerishables().map(x=>x.k)").includes("ground beef"), false);
  assert.deepEqual(old.run("tonightList().list.filter(x=>x.urg.includes('ground beef')).length"), 0);
  assert.doesNotMatch(old.toasts.at(-1)[0], /ground beef/);
  assert.equal(old.run("urgentPerishables().some(x=>x.k==='ground beef')"), true, "it's still listed to check");
  const ok = loadApp({ now, store: home({ "ground beef": 1, onion: 1 }) });
  ok.run("load()");
  assert.equal(ok.run("activePerishables().some(x=>x.k==='ground beef')"), true);
});

test("staples leave out what the profile avoids", () => {
  const { run } = loadApp({ now });
  const left = on => run(`(me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,...${JSON.stringify(on)}],custom:[],hide:true}), clearAllergenCache(), STAPLES.flatMap(g=>g.items).filter(s=>!stapleFits(s)).map(s=>s.k))`);
  assert.deepEqual(left([]), []);
  const dairy = left(["dairy"]);
  for (const k of ["butter", "milk", "sour cream"]) assert.ok(dairy.includes(k), k);
  assert.equal(dairy.includes("all-purpose flour"), false);
});

test("pantry basics leave out ingredients the allergy profile avoids", () => {
  const { run } = loadApp({ now });
  const seeded = on => run(`(have.clear(), haveAt={}, haveInit=false, me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,...${JSON.stringify(on)}],custom:[],hide:true}), clearAllergenCache(), startHave(), [...have])`);
  const dairy = seeded(["dairy"]);
  assert.equal(dairy.includes("butter"), false);
  assert.equal(dairy.includes("milk"), false);
  assert.equal(dairy.includes("salt"), true);
  const glutenSoy = seeded(["gluten", "soy"]);
  assert.equal(glutenSoy.includes("all-purpose flour"), false);
  assert.equal(glutenSoy.includes("soy sauce"), false);
  assert.equal(glutenSoy.includes("olive or canola oil"), true);
});

test("after cooking, used-up list includes staples and spices and can queue replacements", () => {
  const { run } = loadApp({ now });
  const res = run(`(()=>{
    const r = RECIPES.find(x => x.id === "lasagna");
    // even before visiting Pantry, usedUpKeys includes basics/spices from the recipe
    const beforeInit = usedUpKeys(r);
    startHave();
    addHave("ground beef");
    addHave("italian sausage");
    const all = usedUpKeys(r);
    // simulate selecting garlic (a basic) + ground beef with rebuy checked
    uu = { r, ks: all, sel: new Set(["garlic", "ground beef"]), ret: null };
    document.getElementById = id => id === "uu-rebuy" ? { checked: true } : { hidden: false, textContent: "", innerHTML: "", querySelector: () => null };
    badge = () => {}; rerenderHave = () => {};
    applyUsedUp();
    return {
      beforeHasGarlic: beforeInit.includes("garlic"),
      allHasBeefAndGarlic: all.includes("ground beef") && all.includes("garlic"),
      removed: !have.has("garlic") && !have.has("ground beef"),
      queued: extras.map(x => x.txt.toLowerCase()).sort()
    };
  })()`);
  assert.equal(res.beforeHasGarlic, true);
  assert.equal(res.allHasBeefAndGarlic, true);
  assert.equal(res.removed, true);
  assert.deepEqual(res.queued, ["garlic", "ground beef"]);
});

test("smart pantry unlocks suggest high-impact missing ingredients and respect allergies", () => {
  const { run } = loadApp({ now });
  const res = run(`(()=>{
    me.allergy = normAllergy({ on: [...DEFAULT_ALLERGY_IDS, "dairy"], custom: [], hide: true });
    clearAllergenCache();
    have.clear(); haveAt = {}; haveInit = false; startHave();
    const scored = RECIPES.filter(shown).map(r => shortOf(r, have));
    const picks = pantryUnlocks(scored);
    const unsafe = picks.filter(u => allergenHitsInIngs([["0000", 1, "", u.k]]).length > 0);
    return { count: picks.length, sorted: picks.every((p, i) => !i || picks[i-1].one >= p.one), unsafe: unsafe.length };
  })()`);
  assert.ok(res.count >= 1);
  assert.equal(res.sorted, true);
  assert.equal(res.unsafe, 0);
});
