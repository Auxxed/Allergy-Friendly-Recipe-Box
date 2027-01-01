// The label checker (app/label.js + data/label-words.js) reads store labels, not recipe lines.
// Every label here is made up. Each case lists exactly which allergens must be found, so it catches misses and false alarms.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : stub), apply: () => stub, construct: () => stub });
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const els = {};
const element = () => new Proxy({ hidden: true, value: "", textContent: "", innerHTML: "", dataset: {} }, { get: (o, k) => (k in o ? o[k] : stub) });
const store = {};
const ctx = vm.createContext({
  console, document: new Proxy({ getElementById: id => (els[id] ??= element()), addEventListener() {}, querySelectorAll: () => [], activeElement: null }, { get: (o, k) => (k in o ? o[k] : stub) }),
  location: { hash: "", pathname: "/", search: "", href: "https://box.test/" }, navigator: { onLine: true }, history: { state: null, replaceState() {}, pushState() {}, back() {}, go() {} },
  matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; } },
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame() {}, addEventListener() {}, scrollTo() {}, scrollY: 0, innerWidth: 390, innerHeight: 844, RB_MISSING: [], getComputedStyle: () => stub, URL,
});
ctx.window = ctx;
for (const m of html.matchAll(/<script src="((?:data|app)\/[^"]+\.js)"/g)) vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx, { filename: m[1] });
const run = code => vm.runInContext(code, ctx);

// profiles: the box's own, plus extras by id
const DEF = JSON.parse(run("JSON.stringify(DEFAULT_ALLERGY_IDS)"));
const EVERY = JSON.parse(run("JSON.stringify(ALLERGEN_CATALOG.map(a=>a.id))"));
function check(text, on = DEF, cust = []) {
  ctx.__in = JSON.stringify([text, on, cust]);
  return JSON.parse(run("(()=>{const [t,on,c]=JSON.parse(__in);return JSON.stringify(labelCheck(t,ALLERGEN_CATALOG.filter(a=>on.includes(a.id)),c))})()"));
}
const ids = list => [...new Set(list.flatMap(e => e.ids))].sort().join(" ");
const plus = (...x) => [...DEF, ...x];
// [what it's about, label, profile, has, may, own words]
function expect([what, text, on, has, may = "", cust]) {
  const r = check(text, on, cust);
  assert.equal(ids(r.has), has.split(" ").filter(Boolean).sort().join(" "), `${what}: has. ${JSON.stringify(r.has)}`);
  assert.equal(ids(r.may), may.split(" ").filter(Boolean).sort().join(" "), `${what}: may. ${JSON.stringify(r.may)}`);
  if (has || may) assert.equal(r.clear, false, what);
  return r;
}
const each = (name, cases) => test(name, () => { for (const c of cases) expect(c); });

each("whole labels, default profile", [
  ["crackers", "INGREDIENTS: ENRICHED FLOUR (WHEAT FLOUR, NIACIN, REDUCED IRON), VEGETABLE OIL (CONTAINS ONE OR MORE OF: CANOLA, SUNFLOWER, PALM), SALT, SUGAR, SOY LECITHIN. CONTAINS: WHEAT, SOY.", DEF, "sunflower"],
  ["sandwich bread", "Ingredients: Unbleached enriched wheat flour, water, sugar, yeast, soybean oil, salt, dough conditioners (mono- and diglycerides), pea fiber, sesame seeds.\nContains: Wheat, Soy, Sesame.\nMade in a bakery that also uses eggs, milk and tree nuts.", DEF, "peas sesame", "eggs treenuts"],
  ["snack bar", "INGREDIENTS: DATES, CASHEWS, ALMONDS, UNSWEETENED COCONUT, SEA SALT. CONTAINS TREE NUTS (CASHEWS, ALMONDS, COCONUT). MAY CONTAIN PEANUTS, OTHER TREE NUTS AND PIECES OF NUT SHELLS.", DEF, "treenuts coconut", "peanuts treenuts"],
  ["candy with egg white", "SUGAR, CORN SYRUP, ALBUMEN, MODIFIED CORN STARCH, CITRIC ACID, ARTIFICIAL FLAVOR.", DEF, "eggs"],
  ["cheese with lysozyme", "Pasteurized milk, cheese cultures, salt, enzymes, lysozyme (preservative)", DEF, "eggs"],
  ["dark chocolate", "INGREDIENTS: UNSWEETENED CHOCOLATE, CANE SUGAR, COCOA BUTTER, SUNFLOWER LECITHIN, VANILLA. MANUFACTURED ON SHARED EQUIPMENT WITH MILK, PEANUTS, ALMONDS, AND WHEAT.", plus("dairy", "gluten"), "sunflower", "dairy peanuts treenuts gluten"],
  ["steak sauce", "Ingredients: Tomato puree, distilled vinegar, raisin paste, anchovies, tamarind, spices.", DEF, "fish"],
  ["fried snack", "Corn, vegetable oil (peanut and/or sunflower), salt. Product packed by weight, not volume.", DEF, "peanuts sunflower"],
  ["protein powder", "PROTEIN BLEND (PEA PROTEIN ISOLATE, BROWN RICE PROTEIN), MEDIUM CHAIN TRIGLYCERIDES, NATURAL FLAVORS, XANTHAN GUM, STEVIA LEAF EXTRACT.", DEF, "peas coconut"],
  ["fruit snack", "Ingredients: apple puree concentrate, strawberry puree, elderberry juice for color, pectin.", DEF, "berries"],
  ["plain rice", "INGREDIENTS: LONG GRAIN RICE, WATER, SALT.", EVERY, ""],
  ["seafood sticks", "Surimi (pollock, water, egg whites, sugar), wheat starch, crab extract, carmine.", DEF, "fish eggs shellfish"],
  ["halva", "INGREDIENTS: TEHINA (GROUND SESAME), GLUCOSE SYRUP, SUGAR, DRIED EGG WHITE.", DEF, "sesame eggs"],
  ["salad kit", "Romaine lettuce, dressing (canola oil, water, egg yolk, vinegar, anchovy paste), croutons, parmesan cheese", DEF, "eggs fish"],
]);
each("names a label uses instead of the plain one", [
  ["egg", "Ingredients: sugar, ovalbumin, salt", ["eggs"], "eggs"], ["egg", "Ingredients: cheese, E1105, salt", ["eggs"], "eggs"], ["egg", "Ingredients: oil, livetin, salt", ["eggs"], "eggs"],
  ["milk", "Ingredients: sugar, sodium caseinate, salt", ["dairy"], "dairy"], ["milk", "Ingredients: sugar, caseinates, salt", ["dairy"], "dairy"], ["milk", "Ingredients: oil, whey protein concentrate, salt", ["dairy"], "dairy"],
  ["milk", "Ingredients: oil, alpha-lactalbumin, salt", ["dairy"], "dairy"], ["milk", "Ingredients: sugar, lactose, salt", ["dairy"], "dairy"], ["milk", "Ingredients: rice, ghee, salt", ["dairy"], "dairy"], ["milk", "Ingredients: rice, milkfat, salt", ["dairy"], "dairy"],
  ["milk", "Contains dairy.", ["dairy"], "dairy"], ["milk", "Ingredients: rice, nonfat milk solids", ["dairy"], "dairy"],
  ["wheat", "Ingredients: semolina, water", ["gluten"], "gluten"], ["wheat", "Ingredients: spelt, water", ["gluten"], "gluten"], ["barley", "Ingredients: corn, barley malt extract, salt", ["gluten"], "gluten"], ["wheat", "Ingredients: seitan, water", ["gluten"], "gluten"], ["wheat", "Ingredients: triticale, einkorn", ["gluten"], "gluten"], ["wheat", "Contains gluten.", ["gluten"], "gluten"],
  ["fish", "Ingredients: barley, hops, isinglass", ["fish"], "fish"], ["fish", "Ingredients: surimi, salt", ["fish"], "fish"], ["fish", "Ingredients: sugar, tuna, bluefish", ["fish"], "fish"],
  ["shellfish", "Ingredients: chitosan, cellulose", ["shellfish"], "shellfish"], ["shellfish", "Contains crustaceans and molluscs.", ["shellfish"], "shellfish"],
  ["peanut", "Ingredients: arachis oil, salt", ["peanuts"], "peanuts"], ["peanut", "Ingredients: ground nuts, salt", ["peanuts"], "peanuts"],
  ["sesame", "Ingredients: gingelly oil, salt", ["sesame"], "sesame"], ["sesame", "Ingredients: benne seeds, salt", ["sesame"], "sesame"], ["sesame", "Ingredients: til, jaggery", ["sesame"], "sesame"], ["sesame", "Ingredients: tehina, salt", ["sesame"], "sesame"], ["sesame", "Ingredients: sesamum indicum, salt", ["sesame"], "sesame"],
  ["coconut", "Ingredients: copra, sugar", ["coconut"], "coconut"], ["coconut", "Ingredients: cocos nucifera oil, water", ["coconut"], "coconut"], ["coconut", "Ingredients: MCT, water", ["coconut"], "coconut"],
  ["sunflower", "Ingredients: helianthus annuus seed oil, salt", ["sunflower"], "sunflower"],
  ["almond", "Ingredients: prunus dulcis, sugar", ["treenuts"], "treenuts"], ["pine nut", "Ingredients: basil, pignolias, oil", ["treenuts"], "treenuts"], ["hazelnut", "Ingredients: sugar, gianduia, noisette", ["treenuts"], "treenuts"],
  ["soy", "Ingredients: glycine max, salt", ["soy"], "soy"], ["soy", "Ingredients: textured vegetable protein, salt", ["soy"], "soy"], ["soy", "Ingredients: soyabeans, water", ["soy"], "soy"],
  ["mustard", "Ingredients: brassica juncea, vinegar", ["mustard"], "mustard"], ["corn", "Ingredients: HFCS, water", ["corn"], "corn"], ["corn", "Ingredients: zein, water", ["corn"], "corn"], ["corn", "Ingredients: maize starch, water", ["corn"], "corn"],
  ["pea", "Ingredients: pisum sativum, water", ["peas"], "peas"], ["berries", "Ingredients: aronia juice, water", ["berries"], "berries"], ["pork", "Ingredients: porcine gelatin, sugar", ["pork"], "pork"], ["beef", "Ingredients: bovine collagen, sugar", ["beef"], "beef"],
  ["pepper", "Ingredients: capsicum extract, oil", ["nightshade"], "nightshade"], ["onion", "Ingredients: allium cepa, oil", ["allium"], "allium"], ["bergamot", "Ingredients: black tea, bergamot", ["citrus"], "citrus"],
  ["two languages", "INGREDIENTES: harina de trigo, azúcar, leche en polvo, huevo, cacahuate, ajonjolí", plus("dairy", "gluten"), "gluten dairy eggs peanuts sesame"],
]);
each("words that only look like an allergen", [
  ["cocoa butter and friends", "Ingredients: cocoa butter, lactic acid, cream of tartar, calcium lactate, shea butter, oat milk, coconut milk, peanut butter, sodium lactate", ["dairy"], ""],
  ["not wheat", "Ingredients: buckwheat, maltodextrin, rice flour, corn flour, tapioca flour, rolled sorghum, glucose syrup, rice noodles", ["gluten"], ""],
  ["not nuts", "Ingredients: nutmeg, coconut, water chestnuts, butternut squash, doughnut spice", ["treenuts", "peanuts"], ""],
  ["not egg", "Ingredients: eggplant, veggie broth, water, Reggiano-style seasoning", ["eggs"], ""],
  ["not pea or corn", "Ingredients: black peppercorns, corned beef, chickpeas, black-eyed peas, peaches", ["peas", "corn"], ""],
  ["not fish", "Ingredients: potatoes, canola oil, salt. Sole distributor: Cape Cod Foods.", ["fish", "shellfish"], ""],
  ["lime the mineral, lemongrass", "Ingredients: corn treated with lime, water, lemongrass, lemon balm", ["citrus"], ""],
  ["split over two lines", "Ingredients: cocoa\nbutter, butter-\nnut squash, cream of\ntartar, buck-\nwheat, nut-\nmeg, egg-\nplant", ["dairy", "gluten", "eggs", "peanuts", "treenuts"], ""],
  ["custard is not mustard", "Ingredients: custard powder, celery seed", ["mustard"], ""],
]);
each("saying it isn't there", [
  ["free claims", "Ingredients: rice, salt. Egg-free. Contains no peanuts. Free from milk.", plus("dairy"), ""],
  ["a list", "Free from: milk, eggs, peanuts, tree nuts, soy, wheat, fish, shellfish and sesame.\nIngredients: rice, water, salt", plus("dairy", "soy", "gluten"), ""],
  ["top 9", "Free of the top 9 allergens (milk, eggs, fish, shellfish, tree nuts, peanuts, wheat, soy, sesame). Ingredients: rice, water, salt.", plus("dairy", "soy", "gluten"), ""],
  ["does not contain", "This product does not contain milk, egg or nuts. Ingredients: rice, water, salt.", plus("dairy"), ""],
  ["words in a row", "Dairy, egg & nut free. Ingredients: rice, water, salt.", plus("dairy"), ""],
  ["hyphens in a row", "Milk-, egg- and nut-free. Ingredients: rice, water, salt.", plus("dairy"), ""],
  ["no hyphen, one word", "GLUTENFREE. NUT FREE. SOY FREE. Ingredients: rice, water, salt.", plus("gluten", "soy"), ""],
  ["egg-free mayonnaise", "Ingredients: egg-free mayonnaise, rice", ["eggs"], ""],
  ["peanut-free facility", "Ingredients: rice, water, salt. Made in a peanut-free facility. Our facility does not process tree nuts.", DEF, ""],
  ["made without", "Made without eggs or milk. Ingredients: rice, water, salt.", plus("dairy"), ""],
  ["your own word", "Cinnamon-free. Contains no celery. Ingredients: rice, water, salt.", [], "", "", ["cinnamon", "celery"]],
]);
each("a claim never hides something that is there", [
  ["free from one, has another", "Contains: Wheat, Milk\nFree from: Eggs", ["dairy", "eggs", "gluten"], "dairy gluten"],
  ["the claim ends at its own word", "Contains no milk, almonds, sugar, salt.", ["dairy", "treenuts"], "treenuts"],
  ["no salt added", "Ingredients: no salt added peanuts, no sugar added peanut butter", ["peanuts"], "peanuts"],
  ["free next to a list", "INGREDIENTS: WHEAT FLOUR, MILK, EGG FREE NOODLES", ["dairy", "gluten"], "dairy gluten"],
  ["gluten-free wheat starch", "Gluten free\nWheat starch, sugar, salt", ["gluten"], "gluten"],
  ["gluten-free but malted", "Ingredients: gluten-free barley malt, water", ["gluten"], "gluten"],
  ["lactose-free milk", "Ingredients: lactose-free milk, sugar", ["dairy"], "dairy"],
  ["cage-free eggs", "Ingredients: cage free eggs, free range eggs, fat free milk", ["eggs", "dairy"], "eggs dairy"],
  ["with or without", "Ingredients: rice, sold with or without nuts", ["treenuts"], "treenuts"],
  ["not suitable", "Ingredients: rice, water. Not suitable for people with egg allergies.", DEF, "", "eggs"],
  ["not free from", "Ingredients: rice, water. This product is not free from milk.", ["dairy"], "", "dairy"],
  ["cannot guarantee", "Ingredients: rice, water. We cannot guarantee that any item is free from peanuts or tree nuts.", DEF, "", "peanuts treenuts"],
  ["not a nut-free bakery", "Ingredients: rice, water. We are not a nut-free bakery.", DEF, "", "peanuts treenuts"],
  ["contains no nuts but", "Ingredients: rice, water. Contains no nuts, but is made in a factory that handles peanuts.", DEF, "", "peanuts"],
  ["dairy-free but casein", "Ingredients: non-dairy creamer (corn syrup, palm oil, sodium caseinate)", ["dairy"], "dairy"],
  ["vegan next to milk", "Vegan. May contain milk.", ["dairy"], "", "dairy"],
  ["egg-free, with pea", "Ingredients: egg-free peanut butter, dairy-free coconut milk, nut-free sunflower spread", DEF, "peanuts coconut sunflower"],
]);
each("may contain and shared lines", [
  ["facility", "Ingredients: oats, sugar. Made in a facility that also processes peanuts, tree nuts, milk, and sesame.", plus("dairy"), "", "peanuts treenuts dairy sesame"],
  ["equipment", "Ingredients: oats, sugar. Packaged on equipment that also packages products containing egg.", DEF, "", "eggs"],
  ["traces", "Ingredients: oats, sugar. May contain traces of fish", DEF, "", "fish"],
  ["wrapped over lines", "Ingredients: oats, sugar.\nMay\ncontain pea-\nnuts and\ncoconut.", DEF, "", "peanuts coconut"],
  ["also there", "Ingredients: oats, sugar. Peanuts are also processed in this facility.", DEF, "", "peanuts"],
  ["then a Contains line", "MAY CONTAIN PEANUTS CONTAINS: MILK AND EGG", plus("dairy"), "dairy eggs", "peanuts"],
  ["inside a bracket", "Ingredients: seasoning (may contain mustard), egg, salt", plus("mustard"), "eggs", "mustard"],
  ["shared line", "Ingredients: cocoa, sugar. Produced on a shared line with hazelnuts and soy", plus("soy"), "", "treenuts soy"],
]);
each("text read from a photo", [
  ["numbers for letters", "INGREDIENTS: SUGAR, M1LK, S0Y FL0UR, SESAME 5EEDS, C0CONUT, WHE4T", plus("dairy", "soy", "gluten"), "dairy soy sesame coconut gluten"],
  ["spaces in words", "I N G R E D I E N T S: sugar, M I L K, SUNFL OWER OIL, P E A N U T S", plus("dairy"), "dairy sunflower peanuts"],
  ["words run together", "INGREDIENTS:SUGAR,SKIMMILK,WHEATFLOUR,SOYLECITHIN,DRIEDEGGWHITES,PEAPROTEIN", plus("dairy", "gluten", "soy"), "dairy gluten soy eggs peas"],
  ["split with a hyphen", "Ingredients: SUN-\nFLOWER OIL, WHEAT-\nGERM, CASEI-\nNATE, MUS-\nTARD", plus("dairy", "gluten", "mustard"), "sunflower gluten dairy mustard"],
  ["split without a hyphen", "Ingredients: sugar, SUNFLO\nWER OIL, salt", DEF, "sunflower"],
  ["wrong letter", "Ingredients: sugar, mllk powder, alrnonds, almods, peanutts, sesmae", plus("dairy"), "dairy treenuts peanuts sesame"],
  ["ligatures, accents and odd dashes", "Ingrédients : wheat ﬂour, cod ﬁllet, crème fraîche, egg–yolk, soft\u00ADened sun\u00ADflower", plus("dairy", "gluten"), "gluten fish dairy eggs sunflower"],
  ["footnote marks", "Ingredients: sugar, milk¹, _egg_, **almond**, soy*†", plus("dairy", "soy"), "dairy eggs treenuts soy"],
  ["one on each line", "Ingredients\nCocoa\nButter\nSugar\nPeanut", plus("dairy"), "dairy peanuts"],
  ["no commas at all", "Ingredients " + "rice water sugar salt vinegar ".repeat(30) + "egg yolk " + "rice water sugar salt ".repeat(30), DEF, "eggs"],
]);

test("extra profiles", () => {
  const label = "INGREDIENTS: CHICKEN, WATER, DEXTROSE, MUSTARD FLOUR, SOY SAUCE (WATER, SOYBEANS, WHEAT, SALT), WHEY, CORN STARCH, SPICES.";
  for (const id of ["dairy", "gluten", "soy", "mustard", "corn"]) expect(["marinade", label, [id], id]);
  expect(["marinade", label, DEF, ""]);
  // soy sauce can have sesame in it. When the label lists what's in the soy sauce, there's nothing left to ask
  assert.ok(!check(label, ["sesame"]).ask.some(a => a.term === "soy sauce"));
  const bare = check("Ingredients: chicken, water, soy sauce, salt.", ["sesame"]);
  assert.ok(bare.ask.some(a => a.term === "soy sauce") && !bare.clear);
});
test("your own words are found, by any name, in any form", () => {
  expect(["avocado", "Ingredients: AVOCADOS, salt", [], "custom:avocado", "", ["avocado"]]);
  expect(["msg", "Ingredients: salt, monosodium glutamate, Yellow 5", [], "custom:msg", "", ["MSG"]]);
  assert.ok(check("Salt, water, FD&C Red No. 40", [], ["red 40"]).has.length);
  assert.ok(check("Salt, water, sulphur dioxide", [], ["sulfites"]).has.length);
  assert.equal(check("Salt, water, sugar", [], ["avocado"]).clear, true);
  assert.ok(check("Salt, water, jalapeño powder", [], ["jalapeno"]).has.length);
});
test("only what is switched on counts", () => {
  const label = "Ingredients: milk, eggs, wheat flour, almonds, soy, sesame.";
  for (const id of ["dairy", "eggs", "gluten", "treenuts", "soy", "sesame"]) expect(["one at a time", label, [id], id]);
  const none = check(label, []);
  assert.deepEqual([none.has.length, none.may.length, none.ask.length, none.clear], [0, 0, 0, true]); // the sheet asks for a profile instead of showing this
});
test("vague words go under Ask the maker, with the reason", () => {
  const terms = (t, on) => check(t, on).ask.map(a => a.term);
  const all = terms("Ingredients: natural flavors, spices, vegetable oil, lecithin, modified food starch, chicken broth, salt.", plus("soy", "corn"));
  for (const t of ["natural flavors", "spices and seasoning", "vegetable oil", "lecithin", "starch or dextrin"]) assert.ok(all.includes(t), t);
  assert.ok(terms("Ingredients: vegetable broth, salt", ["allium"]).includes("broth or stock"));
  assert.ok(terms("Ingredients: lecithin (an emulsifier), salt", DEF).includes("lecithin"));
  assert.ok(terms("Ingredients: vegetable oil (canola and other oils), salt", DEF).includes("vegetable oil"));
  assert.ok(terms("Ingredients: oats, salt", ["gluten"]).includes("oats"));
  // the label says what it is, or says it isn't there
  assert.deepEqual(terms("Ingredients: vegetable oil (canola), lecithin (soy), soy lecithin, no artificial flavors, corn starch.", DEF), []);
  // chickpeas, raisins and allspice are double-checks in the allergy guide, so they are here too
  assert.ok(terms("Ingredients: lentils, salt", ["peas"]).length);
  assert.ok(terms("Ingredients: raisins, allspice", ["berries"]).length);
  for (const a of check("Ingredients: natural flavors, lecithin", DEF).ask) assert.ok(a.why.length > 10);
});
test("hidden names say what they are", () => {
  const why = (t, on) => check("Ingredients: water, " + t, on).has[0].why.join(" ");
  assert.equal(why("albumin", ["eggs"]), "Albumin is egg white.");
  assert.equal(why("copra", ["coconut"]), "Copra is dried coconut.");
  assert.match(why("whey", ["dairy"]), /milk/); assert.match(why("mayonnaise", ["eggs"]), /made with egg/);
  assert.equal(why("eggs", ["eggs"]), "");
});
test("a partial or unreadable paste is never called clear", () => {
  const shape = (t, on) => { const r = check(t, on); return [r.shape, r.clear].join(" "); };
  assert.equal(shape("", DEF), "empty false"); assert.equal(shape("12 34 %", DEF), "empty false");
  assert.equal(shape("rice", DEF), "nolist false"); assert.equal(shape("Crunchy Oat Rounds, family size", DEF), "nolist false");
  assert.equal(shape("INGREDIENTS:", DEF), "nolist false");
  assert.equal(shape("CONTAINS: SOY", DEF), "contains false"); assert.equal(shape("Contains: wheat, soy, milk and corn.", ["eggs"]), "contains false");
  assert.equal(shape("Ingredients: rice, water, salt,", DEF), "cut false"); assert.equal(shape("Ingredients: rice, seasoning blend (salt, sugar", DEF), "cut false");
  assert.equal(shape("成分：米、水、塩、砂糖、醤油", DEF), "foreign false"); assert.equal(shape("Zutaten: Reis, Wasser, Salz, Zucker", DEF), "foreign false");
  assert.equal(shape("Ingredients: " + "rice, water, salt, ".repeat(900) + "peanuts", DEF), "long false");
  assert.equal(shape("Ingredients: rice, water, salt", DEF), "list true"); assert.equal(shape("rice, water, salt, sugar", DEF), "nohead true");
});
test("highlights sit on the pasted words, and pasted text can't run as code", () => {
  const text = "Ingredients: Sugar, SUN-\nFLOWER oil, M1LK & <img src=x onerror=alert(1)>, crème brûlée, natural flavors, egg.";
  const r = check(text, plus("dairy")), cut = r.marks.map(m => text.slice(m.a, m.b));
  for (const w of ["SUN-\nFLOWER", "M1LK", "crème brûlée", "natural flavors", "egg"]) assert.ok(cut.includes(w), w + " in " + JSON.stringify(cut));
  for (let i = 1; i < r.marks.length; i++) assert.ok(r.marks[i].a >= r.marks[i - 1].b);
  ctx.__r = JSON.stringify(r);
  const out = run("labelHTML(JSON.parse(__r))");
  assert.doesNotMatch(out, /<img/); assert.match(out, /&lt;img/);
  assert.doesNotMatch(run("labelHTML(labelCheck('Ingredients: rice, water, salt',ALLERGEN_CATALOG,[]))"), /\bsafe\b/i);
});
test("every catalog allergen has label words, and its own name is always found", () => {
  for (const id of EVERY) assert.ok(run(`!!LABEL_WORDS[${JSON.stringify(id)}]`), id);
  const plain = { eggs: "egg", dairy: "milk", gluten: "wheat", peanuts: "peanut", treenuts: "tree nuts", soy: "soy", fish: "fish", shellfish: "shellfish", sesame: "sesame", peas: "peas", coconut: "coconut", sunflower: "sunflower", berries: "berries", birch: "raw apple", mustard: "mustard", corn: "corn", allium: "garlic", nightshade: "tomato", citrus: "citrus", pork: "pork", beef: "beef", cilantro: "cilantro" };
  for (const id of EVERY) {
    assert.ok(plain[id], "add a plain name for " + id);
    for (const t of [`Ingredients: rice, ${plain[id]}, salt.`, `CONTAINS: ${plain[id].toUpperCase()}`]) assert.ok(check(t, [id]).has.some(h => h.ids.includes(id)), id + ": " + t);
    assert.ok(check(`Ingredients: rice, salt. May contain ${plain[id]}.`, [id]).may.some(h => h.ids.includes(id)), id + " may");
    const free = check(`Ingredients: rice, salt. Contains no ${plain[id].replace("raw apple", "kiwi")}.`, [id]);
    if (id !== "birch") assert.equal(free.has.length + free.may.length, 0, id + " contains no: " + JSON.stringify(free.has));
  }
});
test("every ingredient the recipe scanner catches is caught on a label too", () => {
  // our own recipe lines, scanned with everything on: the label checker may add to the scanner, never lose from it
  const lost = JSON.parse(run(`JSON.stringify((()=>{const out=[],seen=new Set();
    for(const r of RECIPES) for(const i of r.ings){ const n=i[3]; if(seen.has(n)||/-free|vegan|\\bno\\b|without|optional|sauce/i.test(n)) continue; seen.add(n);
      const want=ALLERGEN_CATALOG.filter(a=>ingredientAllergenHits(n,[a]).some(h=>h.reason===a.name)).map(a=>a.id); if(!want.length) continue;
      const r=labelCheck("Ingredients: water, "+n+", salt.",ALLERGEN_CATALOG,[]), got=new Set([...r.has,...r.may].flatMap(e=>e.ids));
      for(const id of want) if(!got.has(id)) out.push(n+" -> "+id); }
    return out;})())`));
  assert.deepEqual(lost, []);
});
test("a huge or hostile paste stays quick", () => {
  const t0 = Date.now();
  for (const t of ["apple raw ".repeat(3000), "apple ".repeat(5000), "egg-".repeat(5000), "milk and ".repeat(3000), "no ".repeat(5000), "(".repeat(12000), "may contain ".repeat(1500), "a".repeat(12000), "peanut, ".repeat(2000), "peanut and ".repeat(1500), "p e a n u t ".repeat(1000), "egg-free, ".repeat(1200), "with\n".repeat(3000), "nut free ".repeat(1500)]) check(t, EVERY, ["avocado"]);
  assert.ok(Date.now() - t0 < 15000, "took " + (Date.now() - t0) + " ms");
});

test("mustard is a double-check for our own list, and never comes back clear", () => {
  for (const label of ["Ingredients: vinegar, mustard seed, salt", "Ingredients: vinegar, dijon, salt", "Ingredients: brassica juncea, vinegar, water", "Ingredients: rice, salt, water. May contain mustard."]) {
    const r = check(label);
    assert.equal(r.clear, false, label);
    assert.ok(r.ask.some(e => e.term === "mustard" && e.chk), label);
  }
  assert.equal(check("Ingredients: tomatoes, salt, basil. Contains no mustard.").ask.length, 0);
  assert.equal(check("Ingredients: vinegar, mustard seed, salt", ["dairy"]).clear, true, "not on a different profile");
  assert.ok(check("Ingredients: vinegar, mustard seed, salt", plus("mustard")).has.length, "a real match once it's switched on");
});

test("glued OCR words and commercial abbreviations are caught", () => {
  for (const [text, ids, want] of [
    ["Ingredients: basil, olive oil, pinenuts, salt", ["treenuts"], "pinenuts"],
    ["Ingredients: oats, honey, brazilnuts, salt", ["treenuts"], "brazilnuts"],
    ["Ingredients: water, splitpeas, carrots, salt", ["peas"], "splitpeas"],
    ["Ingredients: water, greenpeas, snappeas, salt", ["peas"], "greenpeas"],
    ["Ingredients: oats, salt, monkeynuts, sugar", ["peanuts"], "monkeynuts"],
    ["Ingredients: sugar, cocoa butter, nfdm, salt", ["dairy"], "nfdm"],
    ["Ingredients: sugar, amf, vanilla, salt", ["dairy"], "amf"],
    ["Ingredients: water, crawdads, salt, butter", ["shellfish"], "crawdads"],
  ]) {
    const r = check(text, ids);
    assert.ok(r.has.some(h => h.word.includes(want) && h.ids.includes(ids[0])), `${want} in ${text}: ${JSON.stringify(r.has)}`);
  }
  const dia = check("Ingredients: corn, canola oil, diacetyl, salt", ["dairy"]);
  assert.equal(dia.clear, false);
  assert.ok(dia.ask.some(a => a.term === "diacetyl"));
});
