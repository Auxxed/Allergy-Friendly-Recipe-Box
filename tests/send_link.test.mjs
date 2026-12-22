// Send to another phone: a link carries the week, the list and your own recipes. It must add and never replace,
// add nothing twice, warn about allergens, and shrug off anything damaged or hostile.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]).map(f => new vm.Script(fs.readFileSync(path.join(root, f), "utf8"), { filename: f }));

const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub,
});
const element = id => new Proxy({ id, hidden: true, value: "", textContent: "", innerHTML: "", dataset: {} }, { get: (o, k) => (k in o ? o[k] : stub) });
// one phone: the whole app, with its own storage
function phone({ hash = "", stored = {}, full = false } = {}) {
  const els = {}, store = { ...stored }, urls = [], on = {};
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL, Proxy, atob, btoa,
    document: new Proxy({ getElementById: id => (els[id] ??= element(id)), addEventListener() {}, querySelectorAll: () => [], activeElement: null }, { get: (o, k) => (k in o ? o[k] : stub) }),
    location: { hash, pathname: "/", search: "", href: "https://box.test/" + hash }, navigator: { onLine: true },
    history: { state: null, replaceState(s, t, u) { this.state = s; if (u) { urls.push(u); ctx.location.hash = ""; } }, pushState(s) { this.state = s; }, back() {}, go() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { if (full && k === "recipebox.custom") throw new Error("full"); store[k] = String(v); }, removeItem(k) { delete store[k]; } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {},
    addEventListener(t, f) { (on[t] ??= []).push(f); }, scrollTo() {}, scrollY: 0, innerWidth: 390, innerHeight: 844, RB_MISSING: [], getComputedStyle: () => stub,
  });
  ctx.window = ctx;
  for (const s of scripts) s.runInContext(ctx);
  const run = code => vm.runInContext(code, ctx);
  return { run, els, urls, store, ctx, on, get: code => JSON.parse(run(`JSON.stringify(${code})`)), body: () => els["sd-body"]?.innerHTML || "", open: () => run("!!sd"), toast: () => els["toast-msg"]?.textContent || "" };
}
const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const enc = o => "#s=1." + Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const stew = { id: "my-beef-stew-1a2b", kind: "dinner", title: "Nana’s Stew ½", icon: "🍲", time: "2 hr", base: 4, yield: "4 servings", calories: 400, protein: 30, servNote: "1 serving", desc: "Slow & good",
  ings: [["0001", 1.5, "lb", "beef chuck"], ["0002", 2, "tbsp", "olive oil"], ["0003", 1, "", "salt to taste", { max: 1, plain: 1 }]],
  steps: [["Brown", "Heat {0002} and brown {0001}.", 0], ["Simmer", "Simmer 90 minutes.", 5400]], notes: ["Better the next day."] };
const sender = () => phone({ stored: {
  "recipebox.custom": JSON.stringify([stew]),
  "recipebox.v1": JSON.stringify({ week: { [day(0)]: ["lasagna", "garlic-bread"], [day(2)]: [stew.id] }, plan: [{ id: "lasagna", serv: 6 }, { id: stew.id, serv: 4 }], extras: [{ id: "a1", txt: "paper towels" }, { id: "a2", txt: "soap" }], got: { "x:a2": true },
    notes: { lasagna: "SECRET NOTE" }, fav: ["lasagna"] }),
  "recipebox.ratings": JSON.stringify({ lasagna: "love" }),
  "recipebox.me": JSON.stringify({ goal: 1777, allergy: { on: ["eggs"], custom: ["secretfood"], hide: true } }) } });
const linkFrom = p => p.run("sendURL(sendPack().o)").replace(/^[^#]*/, "");
const state = p => p.get("({week,plan:plan.map(p=>[p.id,p.serv]),extras:extras.map(x=>x.txt),own:customRecipes.map(c=>c.id)})");

test("a week, a list and your own recipe arrive whole on the other phone", () => {
  const link = linkFrom(sender()), b = phone({ hash: link });
  assert.ok(link.length < 1200, "compact: " + link.length);
  const inside = Buffer.from(link.slice(5), "base64url").toString();
  for (const secret of ["SECRET NOTE", "1777", "secretfood", "love", "soap"]) assert.ok(!inside.includes(secret), secret);
  assert.equal(b.open(), true);
  assert.match(b.body(), /3 meals, 2 recipes on the list, 1 extra item/);
  assert.deepEqual(state(b), { week: {}, plan: [], extras: [], own: [] }, "nothing changes before Add");
  assert.equal(b.ctx.location.hash, "", "a reload doesn't ask again");
  b.run("addSent()");
  assert.deepEqual(state(b), { week: { [day(0)]: ["lasagna", "garlic-bread"], [day(2)]: [stew.id] }, plan: [["lasagna", 6], [stew.id, 4]], extras: ["paper towels"], own: [stew.id] });
  const got = JSON.parse(b.store["recipebox.custom"])[0];
  assert.deepEqual(got, stew);
  assert.match(b.run(`fillStep(RECIPES.find(r=>r.id==="${stew.id}").steps[0][1],amounts(RECIPES.find(r=>r.id==="${stew.id}"),8))`), /3 lb/);
});

test("the same link twice adds nothing twice, and Undo takes back only what it added", () => {
  const link = linkFrom(sender());
  const mine = { "recipebox.v1": JSON.stringify({ week: { [day(0)]: ["garlic-bread", "griot"] }, plan: [{ id: "lasagna", serv: 2 }], extras: [{ id: "b1", txt: "Paper Towels" }] }) };
  const b = phone({ hash: link, stored: mine }), before = state(b);
  b.run("addSent()");
  const after = state(b);
  assert.deepEqual(after.week[day(0)], ["garlic-bread", "griot", "lasagna"]);
  assert.deepEqual(after.plan, [["lasagna", 2], [stew.id, 4]], "servings already there are kept");
  assert.deepEqual(after.extras, ["Paper Towels"]);
  const c = phone({ hash: link, stored: { ...b.store } });
  assert.match(c.body(), /already have all of this/);
  assert.doesNotMatch(c.body(), /Add to mine/);
  c.run("addSent()");
  assert.deepEqual(state(c), after);
  b.run("toastFn()");
  assert.deepEqual(state(b), before);
  assert.equal(b.run(`okId("${stew.id}")`), false);
  // and it can be added again after Undo
  b.run(`openSent(${JSON.stringify(link.slice(1))}); addSent()`);
  assert.deepEqual(state(b), after);
});

test("the phone that made the link already has it all", () => {
  const a = sender(), link = linkFrom(a);
  a.run(`openSent(${JSON.stringify(link.slice(1))})`);
  assert.match(a.body(), /already have all of this/);
});

test("a different recipe with the same id is never replaced", () => {
  const link = linkFrom(sender()), theirs = { ...stew, title: "My Other Stew", ings: [["0001", 1, "lb", "pork shoulder"]], steps: [["Cook", "Cook it.", 0]] };
  const b = phone({ hash: link, stored: { "recipebox.custom": JSON.stringify([theirs]) } });
  b.run("addSent()");
  const own = b.get("customRecipes.map(c=>[c.id,c.title])");
  assert.equal(own.length, 2);
  assert.deepEqual(own.find(x => x[0] === stew.id), [stew.id, "My Other Stew"]);
  const copy = own.find(x => x[0] !== stew.id);
  assert.equal(copy[1], stew.title);
  assert.deepEqual(state(b).week[day(2)], [copy[0]], "the plan points at the one that was sent");
  const c = phone({ hash: link, stored: { ...b.store } });
  assert.match(c.body(), /already have all of this/);
});

test("a meal with something this phone avoids is flagged and left out, and a new recipe with one is never saved", () => {
  const eggy = { ...stew, id: "my-eggs-9z9z", title: "Egg Toast", ings: [["0001", 2, "", "large eggs"]], steps: [["Cook", "Fry it.", 0]] };
  const link = enc({ w: [[day(1), eggy.id, "lasagna"]], l: [[eggy.id, 2]], r: [[eggy.id, eggy.title, "dinner", "🍳", "5 min", 2, 0, 0, "", "2 large eggs", "Cook: Fry it.", ""]] });
  const b = phone({ hash: link });
  assert.match(b.body(), /something this phone avoids/);
  assert.match(b.body(), /⚠️ Has Eggs/);
  b.run("addSent()");
  assert.deepEqual(state(b), { week: { [day(1)]: ["lasagna"] }, plan: [], extras: [], own: [] });
  const c = phone({ hash: link });
  assert.match(c.body(), /won't be added/);
  assert.doesNotMatch(c.body(), /sd-any/);
  c.run("sd.any=true; renderSent(); addSent()"); // the add-recipe form won't save it, so a link can't either
  assert.deepEqual(state(c), { week: { [day(1)]: ["lasagna"] }, plan: [], extras: [], own: [] });
  const solo = phone({ hash: enc({ r: [[eggy.id, eggy.title, "dinner", "🍳", "5 min", 2, 0, 0, "", "2 large eggs", "Cook: Fry it.", ""]] }) });
  assert.doesNotMatch(solo.body(), /Add to mine|already have/);
  // a built-in recipe counts too, against this phone's own list
  const d = phone({ hash: enc({ w: [[day(1), "lasagna"]] }), stored: { "recipebox.me": JSON.stringify({ allergy: { on: ["dairy"], custom: [], hide: true } }) } });
  assert.match(d.body(), /⚠️ Has Milk/);
  d.run("addSent()");
  assert.deepEqual(state(d).week, {});
  d.run(`openSent(${JSON.stringify(enc({ w: [[day(1), "lasagna"]] }).slice(1))}); sd.any=true; renderSent(); addSent()`);
  assert.deepEqual(state(d).week, { [day(1)]: ["lasagna"] }, "one already in the box can still be planned on purpose");
  // and one that only says it in a step is worth a look
  const e = phone({ hash: enc({ r: [["my-loaf-1", "Loaf", "side", "🍞", "1 hr", 4, 0, 0, "", "2 cups flour", "Brush: Brush with beaten egg.", ""]] }) });
  assert.match(e.body(), /Check the title, steps and notes/);
});

test("past days are skipped and said so, and dates that aren't dates are dropped", () => {
  const b = phone({ hash: enc({ w: [[day(-1), "lasagna"], [day(1), "griot"], ["2026-02-31", "griot"], ["9999-01-01", "griot"], ["__proto__", "griot"], [day(1), "lasagna"]] }) });
  assert.match(b.body(), /already over/);
  b.run("addSent()");
  assert.deepEqual(state(b).week, { [day(1)]: ["griot"] });
  assert.match(phone({ hash: enc({ w: [[day(-1), "lasagna"]] }) }).toast(), /days are over/);
});

test("HTML in a link is only ever text", () => {
  const x = `<img src=x onerror=alert(1)>"'&`;
  const link = enc({ w: [[day(0), "my-x-1", x, "<script>"]], l: [["my-x-1", 3], [x, 2]], x: [x, "ok"],
    r: [["my-x-1", x, x, x, x, 4, 1, 1, x, `2 cups ${x}\n{0001} {0099}`, `${x}: ${x} {0099} {0{0001}077}\nMix: 2 cups ${x}`, x], [`my-"onclick=`, "Bad id", "dinner", "", "", 1, 0, 0, "", "1 egg", "Mix: it", ""]] });
  const b = phone({ hash: link });
  assert.equal(b.open(), true);
  assert.doesNotMatch(b.body(), /<img|<script/i);
  b.run("sd.any=true; addSent()");
  const own = b.get("customRecipes");
  assert.equal(own.length, 1);
  assert.equal(own[0].kind, "dinner");
  b.run(`open("my-x-1"); startCook(); cookGo(1); cookGo(1); show("plan"); show("list"); openTogether({ids:["my-x-1","lasagna"]});`);
  for (const id in b.els) assert.doesNotMatch(String(b.els[id].innerHTML), /<img src=x|<script/i, id);
});

test("garbage never throws and never opens a preview", () => {
  const good = linkFrom(sender()).slice(1), b = phone();
  const links = ["s=", "s=1", "s=1.", "s=1.!!!!", "s=1.AAAA", "s=0.", "s=99999999.x", good.slice(0, 60), good.slice(0, good.length - 7), good.replace(/[A-M]/g, "z"), "s=1." + "A".repeat(50000),
    ...["null", "[]", "1", `"x"`, "{}", `{"w":1,"l":"x","x":{},"r":[1,null,[],[[]]]}`, `{"w":[null,[],[1],["${day(0)}",null,{},[],"nope"]],"l":[null,[],["lasagna"],["lasagna","4"],["lasagna",null]],"x":[null,1,{},""," "]}`, `{"__proto__":{"w":[]}}`,
      `{"w":[["${day(0)}","__proto__","constructor","toString"]],"r":[["__proto__","T","dinner","","",1,0,0,"","1 egg","a","b"]]}`].map(s => enc(s).slice(1))];
  for (const l of links) { b.run(`openSent(${JSON.stringify(l)})`); assert.equal(b.open(), false, l.slice(0, 80)); assert.ok(b.toast().length > 10); }
  // every place a link could be cut or changed: no crash
  for (let i = 0; i < good.length; i += 3) b.run(`openSent(${JSON.stringify(good.slice(0, i) + "x" + good.slice(i + 1))}); closeSend()`);
  assert.deepEqual(state(b), { week: {}, plan: [], extras: [], own: [] });
  b.run(`openSent("s=2.abc")`);
  assert.match(b.toast(), /newer version/);
});

test("numbers and lengths are held to what the app allows", () => {
  const b = phone({ hash: enc({ l: [["lasagna", 1e9], ["griot", -5], ["pikliz", 2.4]], x: [" " + "y".repeat(500), ...Array(300).fill("z")], r: [["my-big-1", "T".repeat(200), "nope", "🍲🍲🍲", "x".repeat(99), 1e9, 1e9, -1, "d".repeat(900), "1 cup rice\n".repeat(200), "Mix: it\n".repeat(200), "n\n".repeat(200)]] }) });
  b.run("addSent()");
  const s = b.get("({plan,extras,c:customRecipes[0],max:planMax(RECIPES.find(r=>r.id==='lasagna'))})");
  assert.deepEqual(s.plan.map(p => p.serv), [s.max, 1, 2]);
  assert.deepEqual(s.extras.map(x => x.txt.length), [79, 1]);
  assert.ok(s.c.title.length <= 90 && s.c.time.length <= 30 && s.c.desc.length <= 220 && s.c.ings.length <= 120 && s.c.steps.length <= 80 && s.c.notes.length <= 40);
  assert.deepEqual([s.c.kind, s.c.base, s.c.calories, s.c.protein, s.c.icon], ["dinner", 24, 3000, 0, "🍲"]);
});

test("own recipes that make the link too long are left out, and it says so", () => {
  const long = { ...stew, id: "my-novel-1111", title: "Novel", steps: [["Read", "word ".repeat(2000), 0]] };
  const a = phone({ stored: { "recipebox.custom": JSON.stringify([long, stew]), "recipebox.v1": JSON.stringify({ week: { [day(0)]: [long.id, stew.id] } }) } });
  const p = a.get("(()=>{ const p=sendPack(); return {n:p.o.r.map(r=>r[0]),left:p.left,len:sendURL(p.o).length,max:SEND_MAX}; })()");
  assert.deepEqual([p.n, p.left], [[stew.id], ["Novel"]]);
  assert.ok(p.len <= p.max);
  assert.match(phone({ hash: linkFrom(a) }).body(), /1 recipe isn't in this box/);
});

test("a full phone keeps what it had", () => {
  const b = phone({ hash: linkFrom(sender()), full: true });
  b.run("addSent()");
  assert.match(b.toast(), /no room left/);
  assert.deepEqual(state(b), { week: {}, plan: [], extras: [], own: [] });
});

test("recipe links still work, first and while the app is open", () => {
  assert.equal(phone({ hash: "#lasagna" }).run("view+cur.id"), "detaillasagna");
  const b = phone(), go = hash => { b.ctx.location.hash = hash; b.on.popstate.forEach(f => f({ state: null })); };
  go("#griot"); assert.equal(b.run("view+cur.id"), "detailgriot");
  go(linkFrom(sender())); assert.equal(b.open(), true);
  go("#lasagna"); assert.equal(b.open(), false); assert.equal(b.run("view+cur.id"), "detaillasagna");
});

test("a pasted message opens the same preview, and anything else says why not", () => {
  const link = linkFrom(sender()), b = phone();
  const paste = t => { b.run("openPaste()"); b.run(`document.getElementById("sd-paste").value=${JSON.stringify(t)}; openPasted()`); return b.els["sd-msg"].textContent; };
  assert.match(paste("hi, no link here https://box.test/#lasagna"), /doesn't look like a link/);
  assert.match(paste("https://box.test/#s=1.AAAA"), /damaged/);
  assert.equal(b.open(), false);
  paste(`Here's our week! https://box.test/${link} see you at 6`);
  assert.equal(b.open(), true);
  assert.doesNotMatch(b.body(), /Home Screen/);
  b.run("addSent()");
  assert.deepEqual(state(b), (() => { const c = phone({ hash: link }); c.run("addSent()"); return state(c); })());
});

test("on an iPhone, Safari explains that the Home Screen app keeps its own lists", () => {
  const b = phone();
  Object.assign(b.ctx.navigator, { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)", standalone: false });
  b.run(`openSent(${JSON.stringify(linkFrom(sender()).slice(1))})`);
  assert.match(b.body(), /Home Screen/);
  b.ctx.navigator.standalone = true;
  b.run(`openSent(${JSON.stringify(linkFrom(sender()).slice(1))})`);
  assert.doesNotMatch(b.body(), /Home Screen/);
});
