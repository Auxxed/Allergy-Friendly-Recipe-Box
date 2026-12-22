// scripts/check.js also reads the words around a recipe: steps, notes, options, kitchen tips.
// It has to catch a line that suggests a food on the avoid list, and leave honest warnings alone.
// This plants lines in a copy of the site and runs the real check on it.
// Fix: section 5 of scripts/check.js.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function checkWith(planted) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "recipe-check-"));
  try {
    for (const f of ["index.html", "sw.js", "app", "data", "scripts"]) fs.cpSync(path.join(root, f), path.join(dir, f), { recursive: true });
    fs.appendFileSync(path.join(dir, "data/additions.js"), "\n" + planted);
    const run = spawnSync(process.execPath, ["scripts/check.js"], { cwd: dir, encoding: "utf8" });
    return { code: run.status, out: run.stdout + run.stderr };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const plant = (notes, steps) => `{ const r = RECIPES.find(x => x.id === "banana-bread");
  r.notes.push(...${JSON.stringify(notes)});
  r.steps.push(...${JSON.stringify(steps.map(s => ["Planted", s, 0]))}); }`;

const BAD_NOTES = [
  "Or top with toasted almonds.",
  "For some crunch, add a few chopped peanuts.",
  "Swap in coconut milk for some of the cream.",
  "Almond milk works too.",
  "Don't have butter, use coconut oil.",
  "Great with a few sesame seeds on top.",
  "A handful of frozen peas makes it a full meal.",
  "It's also good with a fried egg.",
  "This one is mild, so stir in a little tahini.",
  "Garnish with fresh cilantro.",
  "For a classic finish, scatter strawberries over the top.",
  "Leftovers are nice with raw apple slices.",
  "You can add a splash of fish sauce.",
];
const BAD_STEPS = [
  "Brush the tops with egg wash.",
  "Sprinkle with some sunflower seeds.",
  "Fold in the shrimp and cook 2 minutes.",
  "Scatter fresh cilantro on top, if you like it.",
];
const GOOD_NOTES = [
  "Most versions use eggs. This one doesn't.",
  "Skip the walnuts, pecans and coconut.",
  "Check the label for egg, sesame and sunflower oil.",
  "Restaurant wings are often fried in peanut oil.",
  "Made without eggs, nuts or coconut.",
  "Use parsley instead of cilantro.",
  "Use egg-free mayo and sesame-free soy sauce.",
  "Rub in the butter until the bits are pea-size.",
  "Peanuts and tree nuts are left out on purpose.",
  "Store-bought buns can be brushed with egg or topped with sesame.",
];
const GOOD_STEPS = [
  "Simmer until the sauce is thick, then fish out the bay leaf.",
  "Whisk until smooth. There's no egg to temper here.",
  "Toss with the soy sauce, sesame-free.",
];

test("a line that suggests an allergen fails the check", () => {
  const { code, out } = checkWith(plant(BAD_NOTES, BAD_STEPS));
  assert.equal(code, 1, "check.js passed with unsafe lines in it");
  assert.deepEqual([...BAD_NOTES, ...BAD_STEPS].filter(l => !out.includes(l)), [], "these lines got through");
});

test("a warning about an allergen passes the check", () => {
  const { code, out } = checkWith(plant(GOOD_NOTES, GOOD_STEPS));
  assert.deepEqual([...GOOD_NOTES, ...GOOD_STEPS].filter(l => out.includes(l)), [], "these lines are fine, but the check stopped on them");
  assert.equal(code, 0, out);
});

test("option text and kitchen tips are read too", () => {
  const { out } = checkWith(`RECIPES.find(x => x.opts && x.opts.length).opts[0].desc = "Finished with toasted walnuts.";
    PREP["banana-bread"][3] = "Spread it with peanut butter.";`);
  for (const l of ["Finished with toasted walnuts.", "Spread it with peanut butter."]) assert.ok(out.includes(l), "missed: " + l);
});
