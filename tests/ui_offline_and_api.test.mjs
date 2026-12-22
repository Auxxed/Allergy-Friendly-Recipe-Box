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
