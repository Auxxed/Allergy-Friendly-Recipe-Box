// Saves: storage that is full, and the same box open in two tabs.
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
const now = "2026-12-22T18:00:00";

test("a full phone says the change wasn't kept, once", () => {
  const { run, toasts } = loadApp({ now });
  run(`setTimeout=f=>f(); localStorage.setItem=()=>{ throw new Error("QuotaExceededError"); }; saveLocal(); saveLocal(); saveMe();`);
  assert.equal(toasts.length, 1); assert.match(toasts[0][0], /isn't keeping your latest changes/);
});

test("what another tab saved is taken in before this tab saves again", () => {
  const { run, store } = loadApp({ now, store: { "recipebox.v1": JSON.stringify({ have: ["onion"], haveInit: true, notes: { lasagna: "old" } }) } });
  run("load(); loadMe(); document={hidden:false,activeElement:null,querySelectorAll:()=>[],getElementById:()=>null}; redraw=()=>true; badge=()=>{};");
  // the other tab: a note, a favorite, dairy turned on and a recipe of its own
  store["recipebox.custom"] = JSON.stringify([{ id: "my-x-1", kind: "dinner", title: "X", base: 4, ings: [["0001", 1, "lb", "ground beef"]], steps: [["a", "b", 0]] }]);
  store["recipebox.v1"] = JSON.stringify({ ...JSON.parse(store["recipebox.v1"]), fav: ["my-x-1"], notes: { lasagna: "new" } });
  store["recipebox.me"] = JSON.stringify({ allergy: { on: ["dairy"], custom: [], hide: true } });
  run(`["recipebox.custom","recipebox.v1","recipebox.me"].forEach(k=>otherSaved.add(k)); takeOther(); save(); saveMe();`);
  const s = JSON.parse(store["recipebox.v1"]);
  assert.deepEqual([s.fav, s.notes.lasagna, JSON.parse(store["recipebox.me"]).allergy.on], [["my-x-1"], "new", ["dairy"]]);
});

test("multi-tab sync also picks up options, tools, and serving picks", () => {
  const { run, store, toasts } = loadApp({ now });
  run("load(); loadMe(); document={hidden:false,activeElement:null,querySelectorAll:()=>[],getElementById:()=>null}; redraw=()=>true; badge=()=>{};");
  const optRec = run("RECIPES.find(r=>optGroupsOf(r).length).id");
  const secondOpt = run(`optGroupsOf(RECIPES.find(r=>r.id===${JSON.stringify(optRec)}))[0].opts[1].id`);
  store["recipebox.opts"] = JSON.stringify({ [optRec]: secondOpt });
  store["recipebox.tools"] = JSON.stringify(["skillet", "airfryer"]);
  store["recipebox.v1"] = JSON.stringify({ cookAt: new Date(now).getTime(), servs: { lasagna: 12 }, panPick: { "banana-bread": "9×6" } });
  run(`["recipebox.opts","recipebox.tools","recipebox.v1"].forEach(k=>otherSaved.add(k)); takeOther();`);
  assert.equal(run(`optPick[${JSON.stringify(optRec)}]`), secondOpt);
  assert.deepEqual(run("[...toolHave].sort()"), ["airfryer", "skillet"]);
  assert.equal(run("servs.lasagna"), 12);
  assert.equal(run('panPick["banana-bread"]'), "9×6");
  // saveOpts and saveTools report storage-full errors through keepOn
  run(`setTimeout=f=>f(); localStorage.setItem=()=>{ throw new Error("QuotaExceededError"); }; saveOpts(); saveTools();`);
  assert.equal(toasts.length, 1);
});
