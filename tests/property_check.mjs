// Property-based tests for Allergy-Friendly-Recipe-Box search, formatting, and SSRF hardening.
import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"
import { fileURLToPath } from "node:url"
import { loadRecipeBox } from "./bench.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const B = loadRecipeBox()

// Load api/gemini.js internal helpers for SSRF & HTML extraction testing
function loadGeminiHelpers() {
  const src = fs.readFileSync(path.join(__dirname, "..", "api/gemini.js"), "utf8")
  const ctx = vm.createContext({
    process, console, URL, Map, Set, RegExp, Date, Math, Buffer, JSON, Error, String, Number, Array, Object,
    module: { exports: {} },
  })
  vm.runInContext(src + "\n;globalThis.__G = { isPrivateHost, extractRecipeFromHTML, buildSafetyPrompt, checkRate };", ctx)
  return ctx.__G
}

const G = loadGeminiHelpers()

function naiveEdits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (p2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1)
      c[j] = v; if (v < low) low = v
    }
    if (low > max) return 9
    p2 = p; p = c
  }
  return p[b.length]
}

test("edits() flat-buffer Damerau-Levenshtein matches naive oracle across 300 word pairs", () => {
  const words = [...B.vocab().keys()].slice(0, 60)
  for (let i = 0; i < 300; i++) {
    const a = words[i % words.length]
    const b = words[(i * 7 + 3) % words.length]
    for (const max of [1, 2]) {
      assert.equal(B.edits(a, b, max), naiveEdits(a, b, max))
    }
  }
  // Symmetry & transposition check
  assert.equal(B.edits("parmesan", "parmesean", 2), 1)
  assert.equal(B.edits("chiken", "chicken", 1), 1)
  assert.equal(B.closest("parmesean"), "parmesan")
  assert.equal(B.closest("chiken"), "chicken")
})

test("fold() ASCII fast-path matches Unicode NFD oracle", () => {
  const samples = [
    "Jalapeño Popper Dip", "Crème Brûlée", "Chicken & Garlic", "Sautéed Broccoli",
    "Café con Leche", "100% ASCII Title!", "", null
  ]
  for (const s of samples) {
    const exp = String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    assert.equal(B.fold(s), exp)
  }
})

test("fmt, clock, esc handle negative/NaN/Infinity/null safely", () => {
  assert.equal(B.fmt(-5), "0")
  assert.equal(B.fmt(NaN), "0")
  assert.equal(B.fmt(Infinity), "0")
  assert.equal(B.fmt(1.5), "1½")
  assert.equal(B.clock(-10), "0:00")
  assert.equal(B.clock(NaN), "0:00")
  assert.equal(B.clock(95), "1:35")
  assert.equal(B.esc(null), "")
  assert.equal(B.esc("<a&b>"), "&lt;a&amp;b&gt;")
})

test("api/gemini.js isPrivateHost blocks IPv4-mapped IPv6, CGNAT, unspecified ::, and integer IPs", () => {
  const mustBlock = [
    "localhost", "sub.localhost", "127.0.0.1", "10.0.0.1", "169.254.169.254",
    "172.16.0.1", "192.168.1.1", "100.64.0.1", "100.127.255.254",
    "::1", "::", "[::]", "[::1]",
    "[::ffff:127.0.0.1]", "[::ffff:7f00:1]", "[::ffff:a9fe:a9fe]", "[::ffff:169.254.169.254]",
    "fe80::1", "fe90::1", "fc00::1", "fd12::1", "2130706433", "0x7f000001", "foo.local", "meta.internal",
  ]
  for (const h of mustBlock) {
    assert.equal(G.isPrivateHost(h), true, `Expected ${h} to be blocked`)
  }
  const mustAllow = ["example.com", "www.seriouseats.com", "8.8.8.8", "1.1.1.1", "172.32.0.1", "100.128.0.1"]
  for (const h of mustAllow) {
    assert.equal(G.isPrivateHost(h), false, `Expected ${h} to be allowed`)
  }
})

test("api/gemini.js extractRecipeFromHTML handles null entries in recipeInstructions", () => {
  const html = `<script type="application/ld+json">${JSON.stringify({
    "@type": "Recipe",
    name: "Test Soup",
    recipeIngredient: ["1 cup broth", "2 carrots"],
    recipeInstructions: [null, { text: "Simmer 20 min" }, { itemListElement: [null, { text: "Serve hot" }] }],
  })}</script>`
  const out = G.extractRecipeFromHTML(html)
  assert.equal(out.title, "Test Soup")
  assert.ok(out.text.includes("Simmer 20 min"))
  assert.ok(out.text.includes("Serve hot"))
})

test("isMeatless accurately filters meat vs meatless recipes and honors meatless options", () => {
  const byId = id => B.RECIPES.find(r => r.id === id)
  // Meat recipes must NOT be meatless
  for (const id of ["chicken-alfredo", "bolognese", "beef-tacos", "smothered-pork-chops", "turkey-burgers", "griot", "lomo-saltado", "bbq-ribs", "french-dip-sandwiches"]) {
    assert.equal(B.isMeatless(byId(id)), false, `Expected ${id} to be excluded from meatless`)
  }
  // Truly meatless recipes & new meatless dinners must match
  for (const id of [
    "penne-alla-vodka", "cacio-e-pepe", "pizza-night", "alton-pizza", "grilled-cheese-tomato-soup",
    "fettuccine-alfredo", "spaghetti-aglio-e-olio", "pasta-al-limone", "creamy-tuscan-pasta",
    "creamy-pesto-pasta", "baked-feta-pasta", "one-pot-taco-pasta", "garlic-butter-soy-noodles",
    "black-bean-quesadillas", "cheesy-bean-rice-burritos", "veggie-fried-rice", "cheesy-white-bean-skillet"
  ]) {
    assert.equal(B.isMeatless(byId(id)), true, `Expected ${id} to be meatless`)
    assert.equal(B.hasMeat(byId(id)), false, `Expected ${id} to have no required meat`)
  }
  // Cheesy Baked Ziti has a built-in Meatless option
  const ziti = byId("baked-ziti")
  assert.equal(B.hasMeatlessOpt(ziti), true)
  assert.equal(B.isMeatless(ziti), true)
})
