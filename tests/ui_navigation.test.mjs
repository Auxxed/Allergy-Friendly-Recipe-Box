// Opening the app from a link, coming back after a reload, and timers that must always have a way to stop them.
// The whole app is loaded in node's vm with a stand-in page, and boots like it does in a browser.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)].map(m => m[1]);

// an element that remembers what is set on it, and stands in for anything else
const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub,
});
const element = () => new Proxy({ hidden: true, value: "", textContent: "", innerHTML: "", dataset: {} }, { get: (o, k) => (k in o ? o[k] : stub) });

function bootApp({ hash = "", state = null, stored = {} } = {}) {
  const els = {}, store = { ...stored };
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, JSON, Intl, URL, Proxy, TextDecoder, TextEncoder,
    document: new Proxy({ getElementById: id => (els[id] ??= element()), addEventListener() {}, querySelectorAll: () => [], activeElement: null }, { get: (o, k) => (k in o ? o[k] : stub) }),
    location: { hash, pathname: "/", search: "", href: "https://box.test/" + hash }, navigator: { onLine: true },
    history: { state, replaceState(s) { this.state = s; }, pushState(s) { this.state = s; }, back() {}, go() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {},
    addEventListener() {}, scrollTo() {}, scrollY: 0, innerWidth: 390, innerHeight: 844, RB_MISSING: [], getComputedStyle: () => stub,
  });
  ctx.window = ctx;
  for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  return { run: code => vm.runInContext(code, ctx), els };
}
const where = app => app.run("[view, cur ? cur.id : '', settled].join(' ')");

test("a link to a recipe opens it", () => {
  assert.equal(where(bootApp({ hash: "#lasagna" })), "detail lasagna true");
  assert.equal(where(bootApp({ hash: "#recipe/lasagna" })), "detail lasagna true");
});

test("a broken or outdated link still opens the app, and says so", () => {
  for (const hash of ["#100%", "#%E0%A4%A", "#no-such-recipe"]) {
    const app = bootApp({ hash });
    assert.equal(where(app), "recipes  true", hash);
    assert.match(app.els["toast-msg"].textContent, /doesn't match a recipe/, hash);
  }
  assert.match(bootApp({ hash: "#my-stew-1a2b" }).els["toast-msg"].textContent, /added on another phone/);
});

test("a reload comes back to the screen you were on", () => {
  const stored = { "recipebox.v1": JSON.stringify({ cookAt: Date.now(), checked: { lasagnas0: true, lasagnas1: true } }) };
  const cook = bootApp({ stored, state: { rb: 1, v: "cook", id: "lasagna", n: 2 } });
  assert.equal(where(cook), "cook lasagna true");
  assert.equal(cook.run("cookStep"), 2);
  assert.equal(where(bootApp({ state: { rb: 1, v: "list", id: "", n: 1 } })), "list  true");
  assert.equal(where(bootApp({ state: { rb: 1, v: "detail", id: "gone-recipe", n: 1 } })), "recipes  true");
});

test("a timer paused from the bar stays in the bar", () => {
  const app = bootApp();
  app.run(`timers.custom_1 = { left: 200, total: 300, running: false, ringing: false, held: true, custom: true, label: "Rice", rid: "__custom__" }; renderTbar();`);
  assert.equal(app.els.tbar.hidden, false);
  assert.match(app.els.tbar.innerHTML, /Rice/);
  assert.match(app.els.tbar.innerHTML, />Resume</);
});

test("deleting my own recipe also stops its timer", () => {
  const app = bootApp({ stored: { "recipebox.custom": JSON.stringify([{ id: "my-stew-1a2b", kind: "dinner", title: "Stew", base: 4, ings: [["0001", 1, "lb", "beef chuck"]], steps: [["Simmer", "Simmer 10 minutes.", 600]] }]) } });
  app.run(`timers["my-stew-1a2bs0"] = { left: 0, total: 600, running: false, ringing: true, rid: "my-stew-1a2b", step: 0 }; deleteCustomRecipe("my-stew-1a2b");`);
  assert.equal(app.run("activeTimers()"), false);
});

test("Chef Tools never shows a swap with something the person avoids", () => {
  const app = bootApp();
  const shown = ids => JSON.parse(app.run(`(()=>{ me.allergy={...defaultAllergy(),on:${JSON.stringify(ids)}}; if(typeof clearAllergenCache==="function") clearAllergenCache(); chTab="swaps"; renderCheat(); return JSON.stringify([...document.getElementById("ch-body").innerHTML.matchAll(/<b>(.*?)<\\/b><small>(.*?)<\\/small>/g)].map(m=>[m[1],m[2],allergenHitsInIngs([["",1,"",m[2]]]).map(h=>h.name)])); })()`));
  const all = JSON.parse(app.run("JSON.stringify(ALLERGEN_CATALOG.map(a=>a.id))"));
  for (const ids of [["eggs", "sesame"], ...all.map(id => [id]), ["dairy", "gluten"], ["dairy", "gluten", "citrus", "corn", "eggs", "sesame", "peas"]])
    for (const [need, text, hits] of shown(ids)) assert.deepEqual(hits, [], `${ids}: ${need} -> ${text}`);
  // store-bought crumbs often hide egg and sesame, so the safe kind is always named
  for (const ids of [["eggs"], ["dairy"], ["gluten"]]) for (const [, text] of shown(ids)) if (/crumbs/.test(text)) assert.match(text, /egg-free, sesame-free (bread)?crumbs/);
  assert.ok(shown(["dairy", "gluten"]).every(([, text]) => !/None of our swaps/.test(text)));
});

test("open modal sheets isolate the background and #usedup is focusable", () => {
  assert.match(html, /id="usedup"[^>]*tabindex="-1"/);
  const app = bootApp();
  const res = JSON.parse(app.run(`(()=>{
    const wrap = { attrs: {}, inert: false, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } };
    const tbar = document.getElementById("tbar");
    tbar.attrs = {}; tbar.setAttribute = function(k, v) { this.attrs[k] = v; }; tbar.removeAttribute = function(k) { delete this.attrs[k]; };
    document.querySelector = s => s === ".wrap" ? wrap : null;
    document.getElementById("cheat-sheet").hidden = false;
    syncSheet();
    const openState = { wrapHidden: wrap.attrs["aria-hidden"], wrapInert: wrap.inert, tbarInert: tbar.inert };
    document.getElementById("cheat-sheet").hidden = true;
    syncSheet();
    const closedState = { wrapHidden: wrap.attrs["aria-hidden"] || null, wrapInert: wrap.inert, tbarInert: tbar.inert };
    return JSON.stringify({ openState, closedState });
  })()`));
  assert.deepEqual(res.openState, { wrapHidden: "true", wrapInert: true, tbarInert: true });
  assert.deepEqual(res.closedState, { wrapHidden: null, wrapInert: false, tbarInert: false });
});

test("opening Looks batches font previews into one call and 1x scale clears servs cleanly", () => {
  const app = bootApp();
  const res = JSON.parse(app.run(`(()=>{
    let fullCalls = 0, previewCalls = 0;
    window.rbFont = () => { fullCalls++; };
    window.rbFontPreviews = () => { previewCalls++; };
    showLooks(true);
    open("lasagna");
    cookAt = 0;
    setServ(cur.base * 2);
    const doubled = servs.lasagna;
    setServ(cur.base);
    return JSON.stringify({ fullCalls, previewCalls, doubled, reset: servs.lasagna || null, cookAt });
  })()`));
  assert.deepEqual(res, { fullCalls: 0, previewCalls: 1, doubled: 16, reset: null, cookAt: 0 });
});

test("AI keys and model settings stay outside recipebox.* backups", () => {
  const store = {};
  const app = bootApp({ stored: store });
  const keys = JSON.parse(app.run(`(()=>{
    saveAICfg({ provider: "anthropic", model: "claude-opus-4-6", keys: { anthropic: "sk-ant-secret" } });
    return JSON.stringify({ cfg: getAICfg(), inBackup: [AICFG_STORE, GKEY_STORE].some(k => k.startsWith("recipebox.")) });
  })()`));
  assert.equal(keys.cfg.provider, "anthropic");
  assert.equal(keys.cfg.model, "claude-opus-4-6");
  assert.equal(keys.cfg.keys.anthropic, "sk-ant-secret");
  assert.equal(keys.inBackup, false);
});

test("all four signature aesthetics switch cleanly and match pre-paint boot", () => {
  const app = bootApp();
  for (const id of ["editorial", "nordic", "bistro", "tactile"]) {
    const out = JSON.parse(app.run(`(()=>{
      setMe({ look: ${JSON.stringify(id)}, theme: "dark" });
      return JSON.stringify({ look: me.look, inLooks: LOOKS.some(l => l.id === ${JSON.stringify(id)} && l.group === "Signature") });
    })()`));
    assert.deepEqual(out, { look: id, inLooks: true }, id);
    if (id !== "editorial") assert.ok(html.includes(id), `${id} in index.html pre-paint script`);
  }
});

test("returning phone with saved options, custom recipes, pantry, and week boots cleanly", () => {
  const stored = {
    "recipebox.editorial_v1": "1",
    "recipebox.opts": JSON.stringify({ "buffalo-wings": "oven", "garlic-parmesan-wings": "air" }),
    "recipebox.custom": JSON.stringify([{ id: "my-soup-1", kind: "dinner", title: "My Soup", base: 4, ings: [["0001", 1, "lb", "chicken breast"]], steps: [["Cook", "Cook {0001}.", 600]] }]),
    "recipebox.v1": JSON.stringify({ haveInit: true, have: ["salt", "butter", "chicken breast"], fav: ["lasagna", "my-soup-1"], plan: [{ id: "lasagna", serv: 8, at: 1 }] }),
    "recipebox.me": JSON.stringify({ look: "editorial", theme: "dark", allergy: { on: ["eggs", "dairy", "gluten"], custom: ["avocado"], hide: true } }),
  };
  const app = bootApp({ stored });
  assert.equal(where(app), "recipes  true");
  assert.equal(app.run("RECIPES.some(r => r.id === 'my-soup-1')"), true);
});

test("update popup shows once per new version, lists missed releases, and full history opens on demand", () => {

  // 1. Fresh/updated visit: checkAppUpdate opens popup for APP_VERSION, dismissing remembers it
  const app = bootApp();
  const first = JSON.parse(app.run(`(()=>{
    checkAppUpdate();
    const opened = !document.getElementById("updates-sheet").hidden;
    const title = document.getElementById("up-title").textContent;
    closeUpdates();
    const closed = document.getElementById("updates-sheet").hidden;
    checkAppUpdate();
    const reopened = !document.getElementById("updates-sheet").hidden;
    return JSON.stringify({ opened, title, closed, reopened, seen: getSeenVersion(), ver: APP_VERSION });
  })()`));
  assert.equal(first.opened, true);
  assert.match(first.title, new RegExp("v" + first.ver.replace(/\./g, "\\.")));
  assert.equal(first.closed, true);
  assert.equal(first.reopened, false);
  assert.equal(first.seen, first.ver);

  // 2. Returning from an older version shows every missed release, and full history shows all
  const old = bootApp({ stored: { "recipebox.seen_v": "1.3.0" } });
  const hist = JSON.parse(old.run(`(()=>{
    checkAppUpdate();
    const missedHtml = document.getElementById("up-body").innerHTML;
    openUpdates(false);
    const allHtml = document.getElementById("up-body").innerHTML;
    return JSON.stringify({ missedHasLatest: missedHtml.includes("v" + APP_VERSION), missedHas14: missedHtml.includes("v1.4.0"), missedHas11: missedHtml.includes("v1.1.0"), allHas11: allHtml.includes("v1.1.0") });
  })()`));
  assert.deepEqual(hist, { missedHasLatest: true, missedHas14: true, missedHas11: false, allHas11: true });
});

test("pancake no-baking-powder toggle updates ingredients, notes, and shopping list", () => {
  const app = bootApp();
  const ids = ["lemon-vanilla-pancakes", "brown-sugar-pancakes", "chocolate-chip-pancakes", "apple-cinnamon-pancakes"];
  for (const id of ids) {
    const res = JSON.parse(app.run(`(()=>{
      open(${JSON.stringify(id)});
      setOpt(cur, "no-bp");
      const optsHtml = document.getElementById("d-opts").innerHTML;
      const notesHtml = document.getElementById("d-notes").innerHTML;
      const hasBp = cur.ings.some(g => /baking powder/i.test(g[3]));
      const hasSoda = cur.ings.some(g => /baking soda/i.test(g[3]));
      plan = [{ id: cur.id, serv: cur.base }];
      const shopItems = buildShop();
      const shopHasBp = shopItems.some(i => /baking powder/i.test(i.key));
      const shopHasSoda = shopItems.some(i => /baking soda/i.test(i.key));
      setOpt(cur, "with-bp");
      const restoredBp = cur.ings.some(g => /baking powder/i.test(g[3]));
      return JSON.stringify({ optsHtml, notesHtml, hasBp, hasSoda, shopHasBp, shopHasSoda, restoredBp });
    })()`));
    assert.ok(res.optsHtml.includes("No baking powder"), `${id} missing toggle chip`);
    assert.equal(res.hasBp, false, `${id} still has baking powder in no-bp mode`);
    assert.equal(res.hasSoda, true, `${id} missing baking soda in no-bp mode`);
    assert.equal(res.shopHasBp, false, `${id} shopping list still includes baking powder`);
    assert.equal(res.shopHasSoda, true, `${id} shopping list missing baking soda`);
    assert.doesNotMatch(res.notesHtml, /baking powder and milk/i, `${id} notes stayed stale`);
    assert.equal(res.restoredBp, true, `${id} did not restore baking powder on toggle back`);
  }
});

test("Kitchen AI supports Gemini/Grok/Claude/OpenAI provider pills, fast SSE streaming, and inline retry", async () => {
  const app = bootApp();
  const provs = JSON.parse(app.run(`(()=>{
    syncKeyBox(true);
    return JSON.stringify({
      provsHtml: document.getElementById("ai-provs").innerHTML,
      geminiQuick: document.getElementById("ai-quick").innerHTML,
      hasGrok: !!AI_PROVIDERS.grok && AI_PROVIDERS.grok.quick.length > 0,
      hasClaude: !!AI_PROVIDERS.anthropic && AI_PROVIDERS.anthropic.quick.length > 0,
      hasOpenAI: !!AI_PROVIDERS.openai && AI_PROVIDERS.openai.quick.length > 0
    });
  })()`));
  assert.ok(provs.provsHtml.includes("Gemini") && provs.provsHtml.includes("Grok") && provs.provsHtml.includes("Claude") && provs.provsHtml.includes("OpenAI"));
  assert.equal(provs.hasGrok, true);
  assert.equal(provs.hasClaude, true);
  assert.equal(provs.hasOpenAI, true);

  // Test direct Gemini SSE streaming + thinkingLevel LOW + Grok routing through /api/gemini
  const streamRes = await app.run(`(async ()=>{
    saveAICfg({ provider: "gemini", model: "gemini-helium", keys: { gemini: "AIza-test", grok: "xai-test" } });
    const seen = [];
    const chunks = [
      'data: {"candidates":[{"content":{"parts":[{"text":"Use 1 "}]}}]}\\n\\n',
      'data: {"candidates":[{"content":{"parts":[{"text":"large lemon."}]}}]}\\n\\n'
    ];
    let i = 0;
    fetch = async (url, opts) => {
      seen.push({ url: String(url), body: opts.body ? JSON.parse(opts.body) : null, headers: opts.headers });
      if (/streamGenerateContent/.test(url)) {
        return {
          ok: true, status: 200,
          headers: { get: (k) => /content-type/i.test(k) ? "text/event-stream" : null },
          body: { getReader: () => ({ read: async () => i < chunks.length ? { done: false, value: new TextEncoder().encode(chunks[i++]) } : { done: true }, releaseLock() {} }) }
        };
      }
      return { ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => ({ text: "grok server ok" }) };
    };
    const deltas = [];
    const gem = await callAI({ action: "chat", messages: [{ role: "user", text: "How many lemons?" }] }, (d) => deltas.push(d));
    saveAICfg({ provider: "grok", model: "grok-4.3", keys: { grok: "xai-test" } });
    const grok = await callAI({ action: "chat", messages: [{ role: "user", text: "Swap butter?" }] });
    aiChat = [{ role: "user", text: "Hi" }, { role: "assistant", text: "⚠️ Timed out", err: true, retryQ: "Hi", isTimeout: true }];
    renderAIChat();
    return JSON.stringify({
      gemText: gem.text,
      deltas,
      gemThinking: seen[0].body.generationConfig.thinkingConfig,
      grokUrl: seen[1].url,
      grokKey: seen[1].headers["x-ai-key"],
      grokText: grok.text,
      retryHtml: document.getElementById("ai-log").innerHTML
    });
  })()`);
  const parsed = JSON.parse(streamRes);
  assert.equal(parsed.gemText, "Use 1 large lemon.");
  assert.deepEqual(parsed.deltas, ["Use 1 ", "large lemon."]);
  assert.deepEqual(parsed.gemThinking, { thinkingLevel: "LOW" });
  assert.equal(parsed.grokUrl, "/api/gemini");
  assert.equal(parsed.grokKey, "xai-test");
  assert.equal(parsed.grokText, "grok server ok");
  assert.ok(parsed.retryHtml.includes("Try again") && parsed.retryHtml.includes("Switch model"));
});
