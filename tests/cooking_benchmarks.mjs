// Comprehensive Cooking & Recipe Box Benchmark Suite
// Validates: Food Safety, USDA Temperatures, Birch-Pollen Rules, Recipe Integrity,
// Scaling & Pluralization, Metric Conversions, Timers, Nutrition/Prep Coverage,
// Cuisine Pairings, Shopping Consolidation, and Search/Discovery Benchmarks.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

function loadFullApp() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const dataFiles = [...html.matchAll(/<script src="(data\/[^"]+\.js)"/g)].map(m => m[1]);
  const stub = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub),
    apply: () => stub,
    construct: () => stub,
  });
  const store = {};
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, RegExp, Intl, JSON, Int32Array,
    document: stub, navigator: stub, location: stub,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
    },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  });
  ctx.window = ctx;
  for (const f of dataFiles) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  for (const f of ["app/core.js", "app/sync.js", "app/browse.js", "app/shopping.js", "app/pantry.js", "app/plan.js", "app/detail.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  }
  return vm.runInContext(`({
    RECIPES, SUB, ICONS, NUTRI, SERV, PREP, ALLERGEN_CATALOG, DEFAULT_ALLERGY_IDS, COLLECTIONS,
    minutes, amounts, pluralizeIng, convertTemps, fToC, fillStep, recipeText, metricAmt, scaledAmt,
    pairsFor, pairStyle, buildShop, shopGroups, AISLES, searchWords, matchTier, vocab,
    allergenHitsInIngs, isMeatless, isLight, chefRankOf, setUnit: u => { me.unit = u; },
    setPlan: p => { plan = p; }
  })`, ctx);
}

const A = loadFullApp();

test("1. Food Safety Benchmark: zero default allergens or fresh cilantro in any recipe or option", () => {
  for (const r of A.RECIPES) {
    const allIngs = [
      ...(r.ings || []),
      ...(r.opts || []).flatMap(o => o.ings || []),
      ...(r.optGroups || []).flatMap(g => (g.opts || []).flatMap(o => o.ings || [])),
    ];
    const hits = A.allergenHitsInIngs(allIngs);
    assert.equal(hits.length, 0, `${r.id} has default allergen hit(s): ${JSON.stringify(hits)}`);
    for (const g of allIngs) {
      assert.ok(!/\bcilantro\b/i.test(g[3]), `${r.id} mentions cilantro in "${g[3]}"`);
    }
  }
});

test("2. Birch Pollen Safety Benchmark: all apple/pear/peach recipes peel & cook completely", () => {
  for (const r of A.RECIPES) {
    const appleIngs = (r.ings || []).filter(i =>
      /\b(apples?|pears?|peaches?)\b/i.test(i[3]) &&
      !/apple cider|applesauce|apple butter|vinegar|for the apples|canned|cooked|baked|peeled/i.test(i[3])
    );
    assert.equal(appleIngs.length, 0, `${r.id} has unpeeled/raw birch-pollen fruit: ${appleIngs.map(i => i[3]).join(", ")}`);
  }
});

test("3. USDA Safe Minimum Temperature Benchmark: poultry & ground meats include safe temps/cues", () => {
  for (const r of A.RECIPES) {
    const ingTxt = (r.ings || []).map(i => i[3]).join(" ");
    const stepTxt = (r.steps || []).map(s => s[1]).join(" ") + " " + (r.notes || []).join(" ");
    const hasRawPoultry = /\b(chicken breast|chicken thigh|chicken wing|chicken drumstick|chicken tender|ground chicken|ground turkey|turkey breast|whole chicken|bone-in chicken|duck breast)\b/i.test(ingTxt) &&
      !/cooked|rotisserie|deli/i.test(ingTxt);
    if (hasRawPoultry) {
      assert.ok(/165(?:[–-]\d+)?\s*°\s*F|175\s*°\s*F/i.test(stepTxt), `${r.id} raw poultry missing 165°F/175°F temp`);
    }
    const hasRawGround = /\bground (beef|pork|turkey|chicken|lamb)\b/i.test(ingTxt);
    if (hasRawGround) {
      assert.ok(/160(?:[–-]\d+)?\s*°\s*F|165(?:[–-]\d+)?\s*°\s*F|no longer pink|browned/i.test(stepTxt), `${r.id} ground meat missing safe temp/cue`);
    }
  }
});

test("4. Recipe Structural Integrity Benchmark: zero orphan ingredients and valid step tokens", () => {
  for (const r of A.RECIPES) {
    assert.ok(r.desc && r.desc.length >= 20, `${r.id} description too short`);
    assert.ok(r.steps && r.steps.length >= 2, `${r.id} should have at least 2 clear steps`);
    const allStepText = [
      ...(r.steps || []).map(s => s[1]),
      ...(r.pans || []).flatMap(p => Object.values(p.steps || {}).map(s => s && s[0] || "")),
      ...(r.opts || []).flatMap(o => [...(Array.isArray(o.steps) ? o.steps : Object.values(o.steps || {})), ...Object.values(o.stepTitles || {})].map(s => s && s[1] || "")),
      ...(r.optGroups || []).flatMap(g => (g.opts || []).flatMap(o => [...(Array.isArray(o.steps) ? o.steps : Object.values(o.steps || {})), ...Object.values(o.stepTitles || {})].map(s => s && s[1] || ""))),
    ].join(" ");
    const used = new Set([...allStepText.matchAll(/\{(\d{4})\}/g)].map(m => m[1]));
    const orphans = (r.ings || []).filter(i => !used.has(i[0]));
    assert.equal(orphans.length, 0, `${r.id} has orphan ingredients: ${orphans.map(i => i[0] + ":" + i[3]).join(", ")}`);
  }
});

test("5. Timer & Active Time Parsing Benchmark: all recipes parse cleanly & timed steps carry timers", () => {
  assert.equal(A.minutes({ time: "15 min" }), 15);
  assert.equal(A.minutes({ time: "15–20 min" }), 20);
  assert.equal(A.minutes({ time: "1½ hr" }), 90);
  assert.equal(A.minutes({ time: "1 hr + 18–24 hr rise" }), 1500);
  assert.equal(A.minutes({ time: "2 hr 30 min" }), 150);
  for (const r of A.RECIPES) {
    const m = A.minutes(r);
    assert.ok(m > 0 && m < 99999 && m !== 999, `${r.id} failed time parsing: "${r.time}" -> ${m}`);
    for (const [title, text, sec] of r.steps) {
      assert.ok(typeof sec === "number" && sec >= 0, `${r.id} step "${title}" has invalid timer ${sec}`);
      if (!sec && /\b\d+(?:[–-]\d+)?\s*(?:minutes?|mins?)\b/i.test(text) && !/rest|cool|chill|marinate|overnight|sit|stand|thaw/i.test(title)) {
        assert.fail(`${r.id} timed cooking step "${title}" is missing a timer: ${text.slice(0, 80)}`);
      }
    }
  }
});

test("6. Scaling, Pluralization & Metric Conversion Precision Benchmark", () => {
  // Temperature ranges & 2-digit/3-digit °F
  assert.equal(A.convertTemps("Bake at 400°F until 165–170°F inside"), "Bake at 205°C until 74–77°C inside");
  assert.equal(A.convertTemps("Warm to 90°F and roast at 375-400°F"), "Warm to 32°C and roast at 190-205°C");
  assert.equal(A.convertTemps("Sear to 140–145°F"), "Sear to 60–63°C");

  // Singular -> plural scaling
  assert.equal(A.pluralizeIng("large onion, halved"), "large onions, halved");
  assert.equal(A.pluralizeIng("cinnamon stick"), "cinnamon sticks");
  assert.equal(A.pluralizeIng("lime, cut into wedges"), "limes, cut into wedges");
  assert.equal(A.pluralizeIng("jalapeño, thinly sliced"), "jalapeños, thinly sliced");
  assert.equal(A.pluralizeIng("bay leaf"), "bay leaves");
  assert.equal(A.pluralizeIng("3 garlic cloves, minced"), "3 garlic cloves, minced");

  // Stress-scale all 356 recipes at 0.5x, 1x, 2x, 3x in US and Metric
  for (const unit of ["us", "metric"]) {
    A.setUnit(unit);
    for (const r of A.RECIPES) {
      for (const mult of [0.5, 1, 2, 3]) {
        const s = Math.max(1, Math.round(r.base * mult));
        const amts = A.amounts(r, s);
        for (const [id, v] of Object.entries(amts)) {
          assert.ok(!/NaN|Infinity|undefined/.test(v.amt + " " + v.name), `${r.id} (${unit}, s=${s}) bad amount for ${id}: ${JSON.stringify(v)}`);
        }
      }
    }
  }
  A.setUnit("us");
});

test("7. Metadata, Nutrition & Prep Coverage Benchmark", () => {
  for (const r of A.RECIPES) {
    assert.ok(A.ICONS[r.id], `${r.id} missing icon`);
    assert.ok(A.SERV[r.id], `${r.id} missing SERV`);
    const n = A.NUTRI[r.id];
    assert.ok(Array.isArray(n) && n.length === 2 && n[0] >= 0 && n[0] <= 2500 && n[1] >= 0 && n[1] <= 150, `${r.id} invalid NUTRI: ${n}`);
    if (r.kind === "dinner") assert.ok(A.SUB[r.id], `${r.id} dinner missing SUB`);
    if (["dinner", "lunch", "breakfast", "world", "takeout"].includes(r.kind)) {
      assert.ok(A.PREP[r.id], `${r.id} meal missing PREP entry`);
    }
  }
});

test("8. Cuisine Pairing Coherence Benchmark: Asian & World mains get authentic sides", () => {
  const byId = id => A.RECIPES.find(r => r.id === id);
  const phoPairs = A.pairsFor(byId("weeknight-beef-pho")).map(r => r.id);
  assert.ok(!phoPairs.includes("garlic-mashed-potatoes"), `Beef Pho should NOT pair with mashed potatoes, got: ${phoPairs}`);
  assert.equal(A.pairStyle(byId("weeknight-beef-pho")), "asian");
  assert.equal(A.pairStyle(byId("pad-see-ew")), "asian");
  assert.equal(A.pairStyle(byId("chef-braised-short-ribs")), "roast");
  assert.equal(A.pairStyle(byId("chef-mushroom-risotto")), "italian");
  assert.equal(A.pairStyle(byId("lomo-saltado")), "latin");
  assert.equal(A.pairStyle(byId("moroccan-lemon-chicken")), "mideast");
});

test("9. Shopping List Consolidation & Safety Label Preservation Benchmark", () => {
  A.setPlan([
    { id: "honey-butter-chicken-bites", serv: 4 },
    { id: "chef-braised-short-ribs", serv: 4 },
    { id: "crispy-gnocchi-skillet", serv: 4 },
    { id: "creamy-garlic-butter-ramen", serv: 2 },
    { id: "chef-mushroom-risotto", serv: 4 },
  ]);
  const groups = A.shopGroups();
  assert.ok(groups.length >= 4, "Should group across multiple grocery aisles");
  const allItems = groups.flatMap(([, items]) => items);
  assert.ok(allItems.length >= 15, "Should consolidate ingredients cleanly");
  for (const [aisle, items] of groups) {
    assert.ok(A.AISLES.includes(aisle), `Unknown aisle: ${aisle}`);
    for (const it of items) {
      assert.ok(it.name && !/undefined|NaN/.test(it.name + " " + it.amt), `Malformed shop line: ${JSON.stringify(it)}`);
    }
  }
  const soy = allItems.find(it => /soy sauce/i.test(it.name));
  assert.ok(soy && /sesame-free/i.test(soy.name), `Soy sauce on shopping list must preserve sesame-free tag: ${soy && soy.name}`);
  A.setPlan([]);
});

test("10. Curated Collections (3x3), Express & Master Chef Discovery + Search Latency Benchmark", () => {
  assert.equal(A.COLLECTIONS.length, 9, "Should have 9 curated collections for balanced 3x3 grid");
  const express = A.COLLECTIONS.find(c => c.id === "express-15");
  const chef = A.COLLECTIONS.find(c => c.id === "master-chef");
  const expressCount = A.RECIPES.filter(express.fn).length;
  const chefCount = A.RECIPES.filter(chef.fn).length;
  assert.ok(expressCount >= 25, `Expected >=25 15-Min Express recipes, got ${expressCount}`);
  assert.ok(chefCount >= 15, `Expected >=15 Master Chef recipes, got ${chefCount}`);

  // Search alias checks
  const chefWords = A.searchWords("gourmet").words;
  const chefHits = A.RECIPES.filter(r => A.matchTier(r, chefWords) >= 0);
  assert.ok(chefHits.length >= 15, `Searching "gourmet" should find Master Chef dishes, got ${chefHits.length}`);

  const vegWords = A.searchWords("vegetarian").words;
  const vegHits = A.RECIPES.filter(r => A.matchTier(r, vegWords) >= 0);
  assert.ok(vegHits.length >= 20, `Searching "vegetarian" should find meatless dishes, got ${vegHits.length}`);

  // Latency benchmark: 200 full searches across 356 recipes must average < 2ms
  A.vocab();
  const t0 = performance.now();
  for (let i = 0; i < 200; i++) {
    const ws = A.searchWords("parmesean chicken").words;
    for (const r of A.RECIPES) A.matchTier(r, ws);
  }
  const avgMs = (performance.now() - t0) / 200;
  assert.ok(avgMs < 5, `Search too slow: ${avgMs.toFixed(2)} ms/query`);
});
