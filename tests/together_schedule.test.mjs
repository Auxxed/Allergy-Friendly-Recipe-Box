// Cook together: the times are worked back from the meal with each recipe's own timers, and midnight is no trouble.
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
const ctx = vm.createContext({
  console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL,
  document: stub, navigator: stub, location: stub, history: stub, matchMedia: () => ({ matches: false, addEventListener() {} }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
});
ctx.window = ctx;
for (const f of scripts.filter(f => f !== "app/main.js")) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const run = code => vm.runInContext(code, ctx);
const get = code => JSON.parse(run(`JSON.stringify(${code})`));

const at = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime();
// the plan for some dishes: eat and now are times; every line comes back with its clock time
const plan = (ids, eat, now) => {
  const S = get(`(()=>{ const S=ctSchedule(${JSON.stringify(ids)}.map(id=>RECIPES.find(r=>r.id===id)),new Date(${eat}),new Date(${now}));
    return {late:S.late,ready:S.ready.getTime(),ahead:S.ahead,lines:S.lines.map(x=>({id:x.id,step:x.step,text:x.text,oven:x.oven,at:S.ready.getTime()+x.t*6e4,min:x.min})),hands:S.hands&&[S.hands.A.r.id,S.hands.B.r.id],oven:S.oven&&[S.oven.ta,S.oven.tb].sort()}; })()`);
  return S;
};

test("every recipe gets a sane set of steps, and no timer is cut short", () => {
  const bad = get(`RECIPES.flatMap(r=>{ const d=dishPlan(r), out=[];
    if(!d.steps.length||!(d.len>0)||d.len>4400) out.push(r.id+" length "+d.len);
    for(const s of d.steps){ if(!Number.isFinite(s.at)||!(s.min>=0)||s.at<-1e-9||s.at+s.min>d.len+1e-6) out.push(r.id+" "+s.title);
      const sec=s.title==="Get everything ready"?0:r.steps[s.i][2]; if(sec&&s.min<sec/60-1e-6) out.push(r.id+" short "+s.title); }
    return out; })`);
  assert.deepEqual(bad, []);
});

test("the steps add up to the recipe's total time", () => {
  for (const [id, mins] of [["lasagna", 120], ["garlic-butter-rice", 30], ["roasted-broccoli", 25], ["griot", 150], ["banana-pudding", 300], ["jerk-chicken", 171]])
    assert.ok(Math.abs(get(`dishPlan(RECIPES.find(r=>r.id===${JSON.stringify(id)})).len`) - mins) <= 5, `${id}: ${get(`dishPlan(RECIPES.find(r=>r.id===${JSON.stringify(id)})).len`)}`);
});

test("everything ends at the meal, and nothing starts before now", () => {
  const S = plan(["lasagna", "garlic-bread", "cucumber-tomato-salad"], at(23, 18), at(23, 9));
  assert.equal(S.late, false);
  assert.equal(S.ready, at(23, 18));
  assert.equal(S.lines[0].at, at(23, 16)); // a 2-hour lasagna
  assert.ok(S.lines.every(x => x.at <= at(23, 18)));
  assert.ok(S.lines.some(x => x.id === "garlic-bread" && x.oven === 400 && /in the oven/.test(x.text)));
});

test("too soon: says when it would really be ready", () => {
  const S = plan(["lasagna", "garlic-bread"], at(23, 18), at(23, 17, 2));
  assert.equal(S.late, true);
  assert.equal(S.ready, at(23, 19, 5)); // 2 hours from 5:02, on the next 5 minutes
  assert.ok(S.lines.every(x => x.at >= at(23, 17)));
  // the next day has room again
  assert.equal(plan(["lasagna", "garlic-bread"], at(24, 18), at(23, 17, 2)).late, false);
});

test("overnight waits go first, the night before, unless that night is already gone", () => {
  const S = plan(["pernil", "garlic-butter-rice"], at(24, 18), at(23, 12));
  assert.deepEqual(Object.keys(S.ahead), ["The night before"]);
  assert.equal(S.ahead["The night before"][0].id, "pernil");
  assert.ok(S.lines.every(x => x.at >= at(24, 7)), "nothing else happens overnight");
  const pik = plan(["griot", "pikliz"], at(25, 18), at(23, 12));
  assert.deepEqual(Object.keys(pik.ahead), ["The day before"]);
  // on the day itself it can't have been started last night
  const late = plan(["pernil", "garlic-butter-rice"], at(24, 18), at(24, 9));
  assert.equal(late.late, true);
  assert.deepEqual(late.ahead, {});
  assert.ok(late.ready >= at(24, 23));
});

test("meals after midnight, and months that end, work", () => {
  // eating at 12:30 AM on the 24th: the lasagna starts on the 23rd at 10:30 PM
  const S = plan(["lasagna", "garlic-bread"], at(24, 0, 30), at(23, 20));
  assert.equal(S.late, false);
  assert.equal(S.lines[0].at, at(23, 22, 30));
  assert.deepEqual(S.ahead, {});
  const time = (eat, day, now) => run(`eatAt=${eat}; eatDate(${JSON.stringify(day)},new Date(${now})).getTime()`);
  assert.equal(time(30, "2026-12-23", at(23, 20)), at(24, 0, 30));                 // 12:30 AM belongs to that night
  assert.equal(time(30, "2026-12-31", at(23, 20)), new Date(2027, 0, 1, 0, 30).getTime());
  assert.equal(time(120, "2026-12-24", at(24, 0, 10)), at(24, 2));                  // already in that night
  assert.equal(time(18 * 60, "", at(23, 20)), at(23, 18));
  run("eatAt=18*60");
});

test("one calm warning for two oven temperatures or two dishes that need your hands", () => {
  assert.deepEqual(plan(["roasted-broccoli", "garlic-bread"], at(23, 18), at(23, 9)).oven, [400, 425]);
  assert.equal(plan(["lasagna", "cucumber-tomato-salad"], at(23, 18), at(23, 9)).oven, null);
  const both = get(`(()=>{ const mk=id=>({id,kind:"dinner",title:id,base:4,time:"20 min",ings:[["0001",1,"lb","beef"]],steps:[["Sear","Sear it, stirring.",600],["Glaze","Glaze it, stirring.",600]],notes:[]});
    const S=ctSchedule([mk("One"),mk("Two")],new Date(${at(23, 18)}),new Date(${at(23, 9)})); return !!S.hands&&!S.oven; })()`);
  assert.equal(both, true);
});

test("options and pans that change the steps are respected", () => {
  const pan = get(`(()=>{ const r=RECIPES.find(x=>x.pans&&x.pans.some(p=>p.steps||p.time)); const p=r.pans.find(p=>p.steps||p.time), a=stepsNow(r); servs[r.id]=Math.round(r.base*p.k); const b=stepsNow(r); delete servs[r.id];
    return {time:[a.time,b.time],same:JSON.stringify(a.steps)===JSON.stringify(b.steps),want:p.time||r.time}; })()`);
  assert.equal(pan.time[1], pan.want);
  assert.ok(!pan.same || pan.time[0] !== pan.time[1]);
  const opt = get(`(()=>{ const r=RECIPES.find(x=>optGroupsOf(x).some(g=>g.opts.some(o=>o.steps))), g=optGroupsOf(r).find(g=>g.opts.some(o=>o.steps)), o=g.opts.find(o=>o.steps); setOpt(r,o.id,g.key); return JSON.stringify(stepsNow(r).steps)===JSON.stringify(r.steps); })()`);
  assert.equal(opt, true);
});

test("odd recipes people type don't break it", () => {
  for (const time of ["", "a while", "1½ hr", "90 minutes", "999999 hr", "20-30 min", "2 hr + overnight", "<b>5</b>"]) {
    const d = get(`dishPlan({id:"my-x",kind:"dinner",title:"X",base:4,time:${JSON.stringify(time)},ings:[],notes:[],steps:[["Step 1","Mix it.",0],["Bake","Bake at 350°F for 20 minutes.",1200],["Serve","Eat.",0]]})`);
    assert.ok(d.len > 0 && d.len < 1e4 && d.steps.every(s => Number.isFinite(s.at)), time);
  }
  assert.equal(get(`minsIn("1½ hr")`), 90);
  assert.deepEqual(get(`timeParts("1 hr + 18–24 hr rise")`), { base: 60, more: true, extra: 1080 });
});
