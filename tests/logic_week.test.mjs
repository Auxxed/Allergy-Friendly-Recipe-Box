// The week planner: filling it must never lose a dinner, and everything it picks has to fit the allergy profile.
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
const week = run => run("week");
const fresh = (now, on = []) => { const a = loadApp({ now }); a.run(`renderWeek=()=>{}; me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,...${JSON.stringify(on)}],custom:[],hide:true}); clearAllergenCache();`); return a; };

test("Different dinners keeps a meal added since the fill", () => {
  const { run } = fresh("2026-12-22T12:00:00");
  run(`fillWeek(); week["2026-12-25"]=["lasagna"]; refillWeek();`);
  assert.deepEqual(week(run)["2026-12-25"], ["lasagna"]);
});

test("Different dinners never leaves fewer dinners, however few recipes fit", () => {
  const { run, store } = fresh("2027-01-11T12:00:00", ["dairy", "gluten", "soy"]);
  run("fillWeek()");
  const n = Object.keys(week(run)).length;
  assert.equal(n, 7);
  for (let i = 0; i < 12; i++) {
    run("refillWeek()");
    assert.equal(Object.keys(week(run)).length, n, "roll " + (i + 1));
    assert.deepEqual(JSON.parse(store["recipebox.v1"]).week, week(run), "what's saved is what's shown");
    assert.equal(new Set(Object.values(week(run)).flat()).size, n, "no dinner twice");
  }
});

test("Undo after Different dinners brings the last dinners back", () => {
  const { run, toasts } = fresh("2027-01-11T12:00:00");
  run("fillWeek()"); const first = week(run);
  run("refillWeek()"); assert.notDeepEqual(week(run), first);
  toasts.at(-1)[2](); assert.deepEqual(week(run), first);
});

test("the day after Thanksgiving gets the soup only if it fits the profile", () => {
  for (const now of ["2026-11-25T12:00:00", "2026-11-27T12:00:00"]) {
    const { run } = fresh(now); run("fillWeek()");
    assert.deepEqual(week(run)["2026-11-27"], ["leftover-turkey-soup"], "planned on " + now);
  }
  const { run } = fresh("2026-11-25T12:00:00");
  run(`me.allergy=normAllergy({on:DEFAULT_ALLERGY_IDS,custom:["carrots"],hide:true}); clearAllergenCache(); fillWeek();`);
  assert.notDeepEqual(week(run)["2026-11-27"], ["leftover-turkey-soup"]);
  assert.deepEqual(run("Object.values(week).flat().filter(id=>!shown(RECIPES.find(r=>r.id===id)))"), []);
});

test("rolling a new dinner leaves that day's breakfast and lunch alone", () => {
  const { run } = fresh("2027-01-11T12:00:00");
  const id = (kind, not = "") => run(`RECIPES.find(r=>r.kind==="${kind}"&&r.id!=="${not}"&&(COURSE_ID[r.id]||KIND_COURSE[r.kind])===KIND_COURSE["${kind}"]).id`);
  const day = [id("breakfast"), id("dinner"), id("lunch")];
  run(`week["2027-01-12"]=${JSON.stringify(day)}; shuffleDay("2027-01-12");`);
  const now = week(run)["2027-01-12"];
  assert.equal(now.length, 3); assert.equal(now[0], day[0]); assert.equal(now[2], day[2]); assert.notEqual(now[1], day[1]);
});

test("a picker left open past midnight doesn't plan a meal for yesterday", () => {
  const { run, clock } = fresh("2027-01-11T23:58:00");
  run(`openPick("2027-01-11")`); clock.t += 5 * 60e3;
  run(`pickMeal("lasagna")`);
  assert.equal(week(run)["2027-01-11"], undefined);
});

test("bacon, duck and hot dogs aren't called meatless, and optional chicken isn't chicken", () => {
  const { run } = fresh("2027-01-11T12:00:00");
  assert.deepEqual(run(`RECIPES.filter(r=>(proteinOf(r)==="veg")===hasMeat(r)).map(r=>r.id)`), []);
  const p = id => run(`proteinOf(RECIPES.find(r=>r.id==="${id}"))`);
  assert.equal(p("loaded-potato-soup"), "pork");
  assert.equal(p("chef-duck-citrus-gastrique"), "duck");
  assert.equal(p("chef-mushroom-risotto"), "veg");
  assert.equal(p("chef-pork-osso-buco"), "pork");
});
