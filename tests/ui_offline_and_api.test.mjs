// The offline worker (sw.js) and the Kitchen AI endpoint (api/gemini.js), run with a stand-in network.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- sw.js ---------- */
// `net` answers a request the way the network would; every page and file is already saved as "saved"
function worker(net) {
  const on = {}, puts = [], base = "https://box.test";
  const cache = { put: async (r) => puts.push(r.url), addAll: async () => {} };
  const ctx = vm.createContext({
    URL, Promise, Set, AbortController,
    setTimeout: (f) => setTimeout(f, 20), // no need to wait the real seconds
    caches: { open: async () => cache, keys: async () => [], match: async (r) => (typeof r === "string" || !r.url.includes("not-saved") ? { ok: true, from: "saved" } : undefined) },
    fetch: net,
    self: { location: { origin: base }, addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim() {} } },
  });
  vm.runInContext(fs.readFileSync(path.join(root, "sw.js"), "utf8"), ctx);
  const get = (url, more = {}) => {
    let answer;
    on.fetch({ request: { method: "GET", url: base + url, mode: "no-cors", ...more.req }, clientId: "", resultingClientId: "", ...more, respondWith: (p) => { answer = p; } });
    return answer && Promise.race([answer, new Promise((r) => setTimeout(() => r("still waiting"), 500))]);
  };
  return { get, puts };
}
const reply = (status, from = "network") => ({ ok: status < 400, status, from, clone() { return this; } });
const hang = () => new Promise(() => {});
const page = { req: { mode: "navigate" }, resultingClientId: "tab1" };

test("online, the newest files are used and saved", async () => {
  const w = worker(async () => reply(200));
  assert.equal((await w.get("/", page)).from, "network");
  assert.equal((await w.get("/app/main.js")).from, "network");
  assert.equal(w.puts.length, 2);
});

test("no signal, a stuck signal and a server error all open the saved copy", async () => {
  for (const net of [async () => { throw new TypeError("offline"); }, hang, async () => reply(500), async () => reply(404)]) {
    const w = worker(net);
    assert.equal((await w.get("/", page)).from, "saved");
    assert.equal((await w.get("/app/main.js", { clientId: "tab1" })).from, "saved");
    assert.equal(w.puts.length, 0);
  }
});

test("a page opened from the saved copy doesn't mix in newer files", async () => {
  let up = false;
  const w = worker(async () => (up ? reply(200) : reply(500)));
  await w.get("/", page);
  up = true;
  assert.equal((await w.get("/app/main.js", { clientId: "tab1" })).from, "saved");
  assert.equal((await w.get("/app/main.js", { clientId: "tab2" })).from, "network");
});

test("a file that was never saved still gives the server's own answer", async () => {
  assert.equal((await worker(async () => reply(404)).get("/not-saved.png")).status, 404);
});

test("a redirect is followed, not mistaken for an error", async () => {
  const w = worker(async () => ({ ...reply(0), ok: false, type: "opaqueredirect" }));
  assert.equal((await w.get("/", page)).type, "opaqueredirect");
});

test("the AI's status is never answered from the saved copy", () => {
  assert.equal(worker(async () => reply(200)).get("/api/gemini"), undefined);
});

/* ---------- api/gemini.js ---------- */
const require = createRequire(import.meta.url);
const dns = require("node:dns").promises;
const file = path.join(root, "api/gemini.js");

// one request to a freshly started endpoint; `sent` lists every outside address it asked for
async function endpoint({ serverKey = "", lookup = "93.184.216.34" } = {}) {
  delete require.cache[file];
  const handler = require(file), sent = [];
  const call = async (body, headers = {}) => {
    const was = { fetch: globalThis.fetch, lookup: dns.lookup, key: process.env.GEMINI_API_KEY };
    process.env.GEMINI_API_KEY = serverKey;
    dns.lookup = async () => [{ address: lookup, family: 4 }];
    globalThis.fetch = async (url) => {
      sent.push(String(url));
      if (/dead\.example/.test(url)) throw new TypeError("fetch failed");
      return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ candidates: [{ content: { parts: [{ text: "hi" }] } }] }), text: async () => "<title>x</title>" + "secret ".repeat(40) };
    };
    const out = { code: 0, body: null };
    const res = { setHeader() {}, status(c) { out.code = c; return this; }, json(b) { out.body = b; return this; } };
    try { await handler({ method: "POST", headers: { host: "box.test", "x-forwarded-for": "1.2.3.4", ...headers }, body }, res); }
    finally { globalThis.fetch = was.fetch; dns.lookup = was.lookup; if (was.key === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = was.key; }
    return out;
  };
  return { call, sent };
}
const chat = { action: "chat", messages: [{ role: "user", text: "hello" }] };

test("a made-up key header can't get past the limit on the shared key", async () => {
  const { call, sent } = await endpoint({ serverKey: "SHARED" });
  await call(chat, { "x-gemini-key": "junk" });
  assert.ok(!sent.some((u) => u.includes("SHARED")), "the shared key was used without counting it");
  let last;
  for (let i = 0; i < 31; i++) last = await call(chat);
  assert.equal(last.code, 429);
});

test("another website can't use the shared key", async () => {
  const { call, sent } = await endpoint({ serverKey: "SHARED" });
  assert.equal((await call(JSON.stringify(chat), { origin: "https://other.test", "content-type": "text/plain" })).code, 403);
  assert.equal((await call(chat, { origin: "null" })).code, 403);
  assert.equal(sent.length, 0);
  assert.equal((await call(chat, { origin: "https://box.test" })).code, 200);
  assert.equal((await call(chat)).code, 200);
});

test("a recipe link can't reach inside the host's own network", async () => {
  const inside = await endpoint({ serverKey: "SHARED", lookup: "127.0.0.1" });
  const r = await inside.call({ action: "import", url: "http://looks-public.example/recipe" });
  assert.equal(r.code, 422);
  assert.deepEqual(inside.sent, []);
  for (const url of ["http://localhost/", "http://169.254.169.254/", "http://[::1]/", "http://2130706433/"]) assert.equal((await inside.call({ action: "import", url })).code, 422, url);
  assert.deepEqual(inside.sent, []);
});

test("problems come back in plain words", async () => {
  const { call } = await endpoint({ serverKey: "SHARED" });
  assert.match((await call({ action: "import", url: "https://dead.example/pie" })).body.error, /Couldn't reach that website/);
  assert.equal((await call("null")).code, 400);
  assert.equal((await call("{oops")).code, 400);
});

test("URL import rejects binary pages and caps streamed HTML size", async () => {
  delete require.cache[file];
  const handler = require(file);
  const was = { fetch: globalThis.fetch, lookup: dns.lookup, key: process.env.GEMINI_API_KEY };
  process.env.GEMINI_API_KEY = "SHARED";
  dns.lookup = async () => [{ address: "93.184.216.34", family: 4 }];
  let canceled = false;
  globalThis.fetch = async (url) => {
    if (/pdf\.example/.test(url)) return { ok: true, status: 200, headers: { get: (h) => h.toLowerCase() === "content-type" ? "application/pdf" : null }, text: async () => "%PDF-1.4" };
    if (/huge\.example/.test(url)) {
      let n = 0;
      const chunk = new TextEncoder().encode("<p>" + "chicken soup ".repeat(8000) + "</p>");
      return {
        ok: true, status: 200,
        headers: { get: (h) => h.toLowerCase() === "content-type" ? "text/html; charset=utf-8" : null },
        body: {
          getReader: () => ({
            read: async () => (n++ < 20 ? { done: false, value: chunk } : { done: true }),
            cancel: async () => { canceled = true; },
            releaseLock() {}
          })
        }
      };
    }
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify({ title: "Soup", ings: [], steps: [] }) }] } }] }) };
  };
  const invoke = async (body) => {
    const out = { code: 0, body: null };
    const res = { setHeader() {}, status(c) { out.code = c; return this; }, json(b) { out.body = b; return this; } };
    await handler({ method: "POST", headers: { host: "box.test", "x-forwarded-for": "5.6.7.8" }, body }, res);
    return out;
  };
  try {
    const pdf = await invoke({ action: "import", url: "https://pdf.example/menu.pdf" });
    assert.equal(pdf.code, 422);
    assert.match(pdf.body.error, /isn't a readable web page/);
    const huge = await invoke({ action: "import", url: "https://huge.example/giant" });
    assert.equal(huge.code, 200);
    assert.equal(canceled, true, "stream stopped at 500KB limit");
  } finally {
    globalThis.fetch = was.fetch; dns.lookup = was.lookup;
    if (was.key === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = was.key;
  }
});

test("own AI key selects custom Gemini, OpenAI, or Claude models while shared key stays locked", async () => {
  delete require.cache[file];
  const handler = require(file);
  const was = { fetch: globalThis.fetch, key: process.env.GEMINI_API_KEY };
  process.env.GEMINI_API_KEY = "SHARED";
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    calls.push({ url: String(url), headers: opts.headers, body: JSON.parse(opts.body) });
    if (/openai\.com/.test(url)) return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "openai ok" } }] }) };
    if (/anthropic\.com/.test(url)) return { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: "claude ok" }] }) };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: "gemini ok" }] } }] }) };
  };
  const invoke = async (body, headers = {}) => {
    const out = { code: 0, body: null };
    const res = { setHeader() {}, status(c) { out.code = c; return this; }, json(b) { out.body = b; return this; } };
    await handler({ method: "POST", headers: { host: "box.test", "x-forwarded-for": "9.9.9.9", ...headers }, body }, res);
    return out;
  };
  try {
    // Shared key ignores requested Pro model
    await invoke({ ...chat, provider: "gemini", model: "gemini-2.5-pro" });
    assert.match(calls[0].url, /gemini-2\.5-flash/);
    // Personal Gemini key uses requested Pro / Neon / Helium model
    await invoke({ ...chat, provider: "gemini", model: "gemini-4-neon" }, { "x-ai-key": "MY_GEM" });
    assert.match(calls[1].url, /gemini-4-neon/);
    await invoke({ ...chat, provider: "gemini", model: "gemini-helium" }, { "x-ai-key": "MY_GEM" });
    assert.match(calls[2].url, /gemini-helium/);
    await invoke({ ...chat, provider: "gemini", model: "gemini-4-hydrogen" }, { "x-ai-key": "MY_GEM" });
    assert.match(calls[3].url, /gemini-4-hydrogen/);
    // OpenAI key routes to OpenAI with requested model
    const oa = await invoke({ ...chat, provider: "openai", model: "gpt-4.1" }, { "x-ai-key": "sk-test" });
    assert.equal(oa.body.text, "openai ok");
    assert.equal(calls[4].body.model, "gpt-4.1");
    // Claude key routes to Anthropic with requested model
    const cl = await invoke({ ...chat, provider: "anthropic", model: "claude-opus-4-6" }, { "x-ai-key": "sk-ant-test" });
    assert.equal(cl.body.text, "claude ok");
    assert.equal(calls[5].body.model, "claude-opus-4-6");
    // OpenAI/Claude without a user key never fall back to shared Gemini key
    const noKey = await invoke({ ...chat, provider: "anthropic", model: "claude-sonnet-4-6" });
    assert.equal(noKey.code, 400);
    assert.equal(noKey.body.needsKey, true);
  } finally {
    globalThis.fetch = was.fetch;
    if (was.key === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = was.key;
  }
});

test("Grok provider, Gemini low-thinking config, 400 thinking retry, and vercel.json maxDuration", async () => {
  const vcfg = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.equal(vcfg.functions["api/gemini.js"].maxDuration, 60);

  delete require.cache[file];
  const handler = require(file);
  const was = { fetch: globalThis.fetch, key: process.env.GEMINI_API_KEY };
  process.env.GEMINI_API_KEY = "SHARED";
  const calls = [];
  let rejectThinkingOnce = true;
  globalThis.fetch = async (url, opts) => {
    const body = opts.body ? JSON.parse(opts.body) : null;
    calls.push({ url: String(url), method: opts.method, headers: opts.headers, body });
    if (/api\.x\.ai\/v1\/models/.test(url)) {
      return { ok: true, status: 200, json: async () => ({ data: [{ id: "grok-4.7" }, { id: "grok-4.3" }, { id: "grok-imagine-video-1.5" }] }) };
    }
    if (/api\.x\.ai\/v1\/chat\/completions/.test(url)) {
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "grok ok" } }] }) };
    }
    if (/gemini-helium/.test(url) && rejectThinkingOnce && body?.generationConfig?.thinkingConfig) {
      rejectThinkingOnce = false;
      return { ok: false, status: 400, json: async () => ({ error: { message: "thinkingConfig not supported" } }) };
    }
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: "gemini ok" }] } }] }) };
  };
  const invoke = async (body, headers = {}) => {
    const out = { code: 0, body: null };
    const res = { setHeader() {}, status(c) { out.code = c; return this; }, json(b) { out.body = b; return this; } };
    await handler({ method: "POST", headers: { host: "box.test", "x-forwarded-for": "8.8.8.8", ...headers }, body }, res);
    return out;
  };
  try {
    // Grok requires its own key
    const grokNoKey = await invoke({ ...chat, provider: "grok", model: "grok-4.7" });
    assert.equal(grokNoKey.code, 400);
    assert.equal(grokNoKey.body.needsKey, true);

    // Grok chat routes to api.x.ai with user key
    const grokOk = await invoke({ ...chat, provider: "grok", model: "grok-4.7" }, { "x-ai-key": "xai-test" });
    assert.equal(grokOk.code, 200);
    assert.equal(grokOk.body.text, "grok ok");
    assert.equal(calls[0].body.model, "grok-4.7");

    // Grok model discovery filters out non-chat media models
    const grokModels = await invoke({ action: "models", provider: "grok" }, { "x-ai-key": "xai-test" });
    assert.equal(grokModels.code, 200);
    assert.deepEqual(grokModels.body.models, [["grok-4.7", "grok-4.7"], ["grok-4.3", "grok-4.3"]]);

    // Gemini 2.5 Flash sends thinkingBudget: 0
    await invoke({ ...chat, provider: "gemini", model: "gemini-2.5-flash" }, { "x-ai-key": "MY_GEM" });
    assert.deepEqual(calls[2].body.generationConfig.thinkingConfig, { thinkingBudget: 0 });

    // Gemini Helium sends thinkingLevel: LOW, and retries cleanly without thinkingConfig if 400 rejects it
    const hel = await invoke({ ...chat, provider: "gemini", model: "gemini-helium" }, { "x-ai-key": "MY_GEM" });
    assert.equal(hel.code, 200);
    assert.deepEqual(calls[3].body.generationConfig.thinkingConfig, { thinkingLevel: "LOW" });
    assert.equal(calls[4].body.generationConfig.thinkingConfig, undefined);
  } finally {
    globalThis.fetch = was.fetch;
    if (was.key === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = was.key;
  }
});
