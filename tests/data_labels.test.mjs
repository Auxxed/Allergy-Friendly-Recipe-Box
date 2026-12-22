// Store-bought food is where allergens hide. Two jobs: the ingredient line names the safe version
// ("panko breadcrumbs (egg-free, sesame-free)"), and the recipe's "Check labels" part says what to look for.
// Fix: the ingredient line or the recipe's lab:[...] list, or LABELS in data/safety.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const ctx = vm.createContext({ console });
ctx.window = ctx;
for (const [, f] of html.matchAll(/<script src="(data\/[^"]+\.js)"/g)) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const { RECIPES, LABELS } = vm.runInContext("({RECIPES:[...RECIPES,...LIGHTER],LABELS})", ctx);

const optsOf = r => [...(r.opts || []), ...(r.optGroups || []).flatMap(g => g.opts)];
const namesOf = r => [...r.ings, ...optsOf(r).flatMap(o => o.ings || [])].map(g => g[3]);
const stepsOf = r => [...r.steps, ...optsOf(r).flatMap(o => [...Object.values(o.steps || {}), ...Object.values(o.stepTitles || {}).filter(Boolean)])].map(s => s[1]);
const labelled = (r, n) => (r.lab || []).includes(n) || namesOf(r).some(x => LABELS.find(l => l[0] === n)[1].test(x));

test("every lab entry is a real label check", () => {
  const known = new Set([...LABELS].map(l => l[0]));
  assert.deepEqual([...RECIPES].flatMap(r => (r.lab || []).filter(n => !known.has(n)).map(n => r.id + ": " + n)), []);
});

test("an ingredient that says check label has a label check to read", () => {
  const bad = [...RECIPES].flatMap(r => namesOf(r).filter(n => /check (the )?label/i.test(n) && ![...LABELS].some(l => l[1].test(n))).map(n => r.id + ": " + n));
  assert.deepEqual(bad, []);
});

// store food with a history of egg, sesame, nut or sunflower in it
const NAME_IT = [
  [/\b(buns?|rolls?|pitas?|flatbreads?|sandwich bread|(italian|french|white|crusty|day-old) bread|baguette|ciabatta)\b/i, "egg-free, sesame-free"],
  [/bread\s?crumbs|panko/i, "egg-free, sesame-free"],
  [/\b(spaghetti(?! squash)|fettuccine|linguine|penne|rigatoni|ziti|rotini|macaroni|orzo|ditalini|lasagna noodles|dried pasta|ramen noodles|gnocchi)\b/i, "egg-free"],
  [/chocolate chips/i, "nut-free, sunflower-free"],
  [/ice cream/i, "egg-free, nut-free"],
  [/marinara|\bpizza sauce/i, "sunflower-free"],
  [/pizza dough|canned biscuits|puff pastry|crescent/i, "egg-free"],
  [/refried beans|tater tots|french fries/i, "sunflower-free"],
  [/\bmayo/i, "egg-free"],
  [/soy sauce/i, "sesame-free"],
];
test("store-bought food names the safe version", () => {
  const bad = [];
  for (const r of RECIPES) for (const n of namesOf(r)) {
    if (/\bour\b|^(butter|salt|water|olive|canola)\b/i.test(n)) continue; // our own recipe, or "salt (for the pasta water)"
    for (const [re, tag] of NAME_IT) if (re.test(n) && !tag.split(", ").every(t => n.toLowerCase().includes(t))) bad.push(`${r.id}: "${n}" should say (${tag})`);
  }
  assert.deepEqual(bad, []);
});

// things a step puts on the table that aren't in the ingredient list
const SERVED = [
  ["tortilla chips", /tortilla chips/i], ["tortillas", /\btortillas\b/i], ["bread & buns", /\b(crusty|toasted|warm) bread\b/i],
  ["marinara", /marinara/i], ["maple syrup", /maple syrup/i], ["ice cream", /ice cream/i], ["hot sauce", /hot sauce/i], ["salsa", /\bsalsa\b/i],
  ["sprinkles", /sprinkles/i], ["ketchup", /ketchup/i], ["marshmallows", /marshmallow/i], ["soy sauce", /soy sauce/i],
];
test("store-bought food a step serves has a label check", () => {
  const bad = [];
  for (const r of RECIPES) for (const s of stepsOf(r)) for (const [n, re] of SERVED)
    if (re.test(s.replace(/\bour\b[^.,;]*/gi, "")) && !labelled(r, n)) bad.push(`${r.id}: "${n}"`);
  assert.deepEqual([...new Set(bad)], []);
});
