# Allergy-Friendly Recipe Box: instructions for AI helpers

Read this whole file before changing anything. It applies to every AI that works on this project (Grok, Claude, Codex, Cursor, anything else).

## What this is

A phone-first recipe app. Every built-in recipe is written around the household's food allergies. It is a plain static website: no framework, no build step, no package installs. Open `index.html` and it runs.

It started as a Claude artifact and moved to its own site on Nov 30, 2026.

## How it loads

`index.html` loads every file with plain `<script src>` tags: first `data/*.js`, then `app/*.js`. They are classic scripts, not modules, so they share global names (`RECIPES`, `NUTRI`, `STORE`, and so on). **Order matters.** A file can only use names from files loaded before it.

- `data/recipes-1.js` creates `const RECIPES = [...]`. Every other recipe file adds to it with `RECIPES.push(...)`.
- `app/core.js` adds the lighter versions and tags. `app/main.js` boots the page last.

## Project map

| Path | What's in it |
|---|---|
| `data/safety.js` | **The household allergy and avoid rules. The source of truth. Read it before any recipe change.** Also store-bought label warnings and the allergy guide. |
| `data/recipes-1.js` … `recipes-13.js`, `additions.js`, `staples.js`, `thanksgiving.js`, `holidays.js` | Recipes |
| `data/lighter.js` | Lighter versions of existing recipes |
| `data/recipe-info.js` | Per-recipe extras keyed by recipe id: `ICONS` (emoji), `NUTRI` ([calories, protein g] per serving), `SUB` (group like "Chicken"), `SERV` |
| `data/pans.js` | Pan-size buttons for desserts: our 8×11, 9×6 and 9×4.5-inch pans, with servings, baking times and yields for each. A new pan-baked dessert needs an entry here |
| `data/updates.js` | App version (`APP_VERSION`) and release history (`UPDATES`). Bump the top entry whenever shipping a user-facing change so returning phones see the one-time "What's new" popup and full update log |
| `data/prep.js` | Meal-prep and storage info per recipe |
| `data/kitchen.js` | Tools each recipe needs, kitchen tips, the color themes (`LOOKS`) |
| `data/pantry.js` | Pantry item names, either/or items, substitutions |
| `data/shopping.js` | Grocery list aisles and names |
| `app/*.js` | The app: `browse` (recipe list), `detail` (recipe page and cook mode), `pantry`, `plan` (week plan), `shopping`, `holidays`, `together` (cook several dishes so they finish at once), `send` (links that carry a week, a list or an own recipe to another phone), `label` (checks a pasted store label against the profile; its extra names are in `data/label-words.js`, and it must never say "safe"), `ai` (optional Kitchen AI), `sync` (local saves), `standalone` (Back up / Restore and offline cache), `main` (boot) |
| `api/gemini.js` | Vercel serverless function behind Kitchen AI (works only when `GEMINI_API_KEY` is set on the host) |
| `index.html`, `styles.css` | Markup and styles |
| `manifest.webmanifest`, `icons/`, `sw.js` | Home Screen app icon, name, and network-first offline cache |
| `scripts/check.js` | Checks to run before every deploy |
| `tests/` | Property and cooking checks that CI also runs (`node --test tests/*.mjs`) |

To find a recipe, search for its id or title across `data/` instead of reading every file.

## Food safety rules (never bend these)

1. **Never add an ingredient that `data/safety.js` says to avoid.** Read its `ASK_RULES` and `GUIDE` first. In short: no eggs, peas or pea protein, coconut, peanuts or tree nuts, sunflower, sesame, fish, berries or shellfish. Apples only peeled and fully cooked. Things marked "check first" (mustard, allspice, lentils, chickpeas, raisins, raw peaches) must be flagged in the recipe with a safe option.
2. **No fresh cilantro, ever, not even as a garnish.** It tastes like soap. Use fresh parsley or leave it out. Ground coriander, adobo and sazón are fine.
3. Store-bought items that can hide allergens (mayo, bread, tortillas, chocolate chips, soy sauce, broth, spice blends) must name the safe version, like "egg-free mayo" or "soy sauce, sesame-free".
4. Substitutions in `data/pantry.js` must never swap a safe item for an unsafe one.
5. Meals are regular meals with vegetables mixed in, not vegetable-focused dishes.
6. If you aren't sure an ingredient is safe, don't add it. Ask.

## Saved data rules (don't break people's saves)

Favorites, shopping-list ticks, notes, photos, pantry and plans are saved in the browser under `localStorage` keys that start with `recipebox.`, and they point at **recipe ids** and **pantry item names**.

- Never rename a recipe `id`, a pantry item name or a storage key without adding a migration (see `MOVED` in `app/sync.js` for how older names are mapped).
- Don't change the backup file format in `app/standalone.js` (`app: "our-recipe-box"`, `v: 1`) without keeping old backups restorable.

## Adding a recipe

1. Copy the exact shape of a neighboring recipe in the same file. Shape:
   ```js
   { id:"garlic-spinach", kind:"side", also:["veggie"], title:"Garlicky Sautéed Spinach", base:3,
     yield:"3 small side servings", time:"10 min", desc:"One or two sentences.",
     ings:[["0001",1,"tbsp","olive oil"], ["0002",3,"","garlic cloves, thinly sliced"]],
     steps:[["Garlic","Heat {0001} … add {0002} …",60]],   // [title, text, timer seconds or 0]
     notes:["Optional tips."] }
   ```
   - `kind` is one of: breakfast, lunch, dinner, side, snack, dessert, drink, cocktail, sauce, basic, takeout, world.
   - Ingredient ids are `"0001"`, `"0002"`… and steps refer to them as `{0001}`.
   - `id` is lowercase-with-dashes and must be unique.
2. Add its emoji to `ICONS` and its calories and protein to `NUTRI` in `data/recipe-info.js` (and `SUB` for meals). Copy a similar recipe's entries.
3. Put it at the end of the newest recipe file (the highest-numbered `data/recipes-N.js`, now `recipes-13.js`) unless it clearly belongs in a holiday file. If you create a new data file, add a `<script src>` for it in `index.html` next to the other data files.
4. Check every ingredient against `data/safety.js`.

## Before every deploy

```sh
node scripts/check.js
```

It checks that every file parses, that the data files load in page order, that recipe ids are unique, that every `{0001}` in a step points at a real ingredient, and it fails on any ingredient that looks like one of the household's allergens or cilantro. It also reads the steps, notes, options, tips and holiday plans, and fails on a line that suggests one ("top with toasted almonds"). Warnings are fine ("no egg", "skip the walnuts"). Fix anything it reports. Never edit the check just to make it pass. To see the page, run `python3 -m http.server` in this folder and open http://localhost:8000.

Also look at your diff: only the lines you meant to change should change.

## Deploying

The site is hosted on Vercel as a static site (no build command, output directory is the project root). When this folder is a GitHub repo connected to Vercel, every push to `main` goes live in about a minute.

## Syncing between two phones

Saves live locally in `localStorage` (`recipebox.*`), with manual Back up / Restore in `app/standalone.js` and links that carry a week and list (`app/send.js`). If live syncing between two phones is wanted later, wire a real database (such as Supabase or Firebase Firestore) with simple sign-in into `app/sync.js`.
