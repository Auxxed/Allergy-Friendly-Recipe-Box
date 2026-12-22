// The holiday planners: the days after a holiday, the small hours of the night, and choices saved last year.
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
const P = id => `hpPlan("${id}")`;

test("the days after a holiday keep their jobs and their ticks", () => {
  const { run, clock } = loadApp({ now: "2026-12-31T20:00:00" });
  run(`hpUse("newyear"); hpSettings(${P("newyear")}).done["st-soup-joumou-0"]=1; hpSave();`);
  clock.t = new Date("2027-01-01T10:00:00").getTime();
  assert.equal(run("hpCur().id"), "newyear");
  assert.equal(run(`hpDays(${P("newyear")})`), -1);
  assert.equal(run(`hpToday(${P("newyear")}).left`) > 0, true, "Soup Joumou is today's job");
  assert.equal(run(`hpSettings(${P("newyear")}).done["st-soup-joumou-0"]`), 1);
  assert.equal(run("nextHoliday().P.id"), "newyear");
  clock.t = new Date("2027-01-02T10:00:00").getTime();
  assert.equal(run(`hpDays(${P("newyear")})`) > 360, true);
  assert.deepEqual(run(`hpSettings(${P("newyear")}).done`), {}, "next year starts with no ticks");
});

test("Thanksgiving leftovers: the last reminder shows on day four, then it's over", () => {
  const { run, clock } = loadApp({ now: "2026-11-30T10:00:00" });
  assert.equal(run(`hpToday(${P("thanksgiving")}).o`), 4);
  clock.t = new Date("2026-12-01T10:00:00").getTime();
  assert.equal(run(`hpDays(${P("thanksgiving")})`), 359);
});

test("New Year's Eve is still on at half past midnight", () => {
  const { run, clock } = loadApp({ now: "2027-01-01T00:30:00" });
  assert.equal(run(`hpDays(${P("newyear")})`), 0);
  assert.equal(run(`hpToday(${P("newyear")}).o`), 0);
  clock.t = new Date("2027-01-01T04:30:00").getTime();
  assert.equal(run(`hpDays(${P("newyear")})`), -1);
});

test("the planner moves on once the holiday you picked is over", () => {
  const { run, clock } = loadApp({ now: "2026-11-20T10:00:00" });
  run(`hpUse("thanksgiving")`);
  clock.t = new Date("2026-12-05T10:00:00").getTime();
  assert.notEqual(run("hpCur().id"), "thanksgiving");
  run(`hpUse("thanksgiving")`);
  assert.equal(run("hpCur().id"), "thanksgiving", "but it still opens when asked for");
});

test("a main dish hidden by the profile gives way to one that fits, and the choice is kept", () => {
  const { run } = loadApp({ now: "2026-12-20T10:00:00" });
  run(`hpSettings(${P("christmas")}).main="ham"; me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,"pork"],custom:[],hide:true}); clearAllergenCache();`);
  assert.equal(run(`hpMain(${P("christmas")},hpSettings(${P("christmas")})).id`), "prime-rib-roast");
  assert.equal(run(`hpSettings(${P("christmas")}).main`), "ham");
  run(`me.allergy=normAllergy({on:[...DEFAULT_ALLERGY_IDS,"pork","beef","dairy"],custom:[],hide:true}); clearAllergenCache();`);
  assert.equal(run(`(hpMain(${P("christmas")},hpSettings(${P("christmas")}))||{id:""}).id`), "");
});
