// Benchmark & loader for Allergy-Friendly-Recipe-Box search, fuzzy matching, and API helpers.
import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, "..")

export function loadRecipeBox() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8")
  const dataFiles = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1])
  const stub = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub),
    apply: () => stub,
    construct: () => stub,
  })
  const store = {}
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, Intl, JSON, Int32Array,
    document: stub, navigator: stub, location: stub,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v) },
      removeItem: k => { delete store[k] },
    },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  })
  ctx.window = ctx
  for (const f of dataFiles) {
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f })
  }
  // Minimal globals expected by core.js and browse.js
  vm.runInContext(`
    var notes = {}, fav = [], plan = [], extras = [], got = {}, hidden = [], photos = {}, me = { show: true };
    var lastPick = "";
    function shown() { return true; }
    function save() {}
    function dkey(d) { return d.toISOString().slice(0, 10); }
    function titleOf(id) { const r = RECIPES.find(x => x.id === id); return r ? r.title : id; }
  `, ctx)
  vm.runInContext(fs.readFileSync(path.join(root, "app/core.js"), "utf8"), ctx, { filename: "app/core.js" })
  vm.runInContext(fs.readFileSync(path.join(root, "app/browse.js"), "utf8"), ctx, { filename: "app/browse.js" })
  return vm.runInContext(`({
    RECIPES, fmt, qtyFor, unitLabel, esc, clock, isLight, isMeatless, hasMeat, hasMeatlessOpt,
    fold, hay, hit, edits, closest, searchWords, matchTier, vocab, minutes
  })`, ctx)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const B = loadRecipeBox()
  function bench(name, fn, iters) {
    for (let i = 0; i < Math.min(10, iters); i++) fn()
    const t0 = performance.now()
    for (let i = 0; i < iters; i++) fn()
    const ms = (performance.now() - t0) / iters
    console.log(`${name.padEnd(34)}: ${ms.toFixed(4)} ms/op (${(ms * 1000).toFixed(1)} us/op)`)
  }

  // Warm vocab/hay once
  B.vocab()
  bench("closest('parmesean') typo", () => B.closest("parmesean"), 400)
  bench("closest('chiken') typo", () => B.closest("chiken"), 400)
  bench("searchWords('parmesean chiken')", () => B.searchWords("parmesean chiken"), 200)
  bench("matchTier across 307 recipes", () => {
    const ws = ["chicken", "garlic"]
    let c = 0
    for (const r of B.RECIPES) if (B.matchTier(r, ws) >= 0) c++
    return c
  }, 500)
  bench("fold(307 recipe titles)", () => {
    let s = ""
    for (const r of B.RECIPES) s = B.fold(r.title)
    return s
  }, 500)
}
