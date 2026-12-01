# Our Recipe Box: instructions for AI helpers

Read this whole file before changing anything. It applies to every AI that works on this project (Grok, Claude, Codex, Cursor, anything else).

## What this is

A phone-first recipe app for a couple. Every recipe is built around her food allergies. It is a plain static website: no framework, no build step, no package installs. Open `index.html` and it runs.

It started as a Claude artifact and moved to its own site on Nov 30, 2026.

## How it loads

`index.html` loads every file with plain `<script src>` tags: first `data/*.js`, then `app/*.js`. They are classic scripts, not modules, so they share global names (`RECIPES`, `NUTRI`, `STORE`, and so on). **Order matters.** A file can only use names from files loaded before it.

- `data/recipes-1.js` creates `const RECIPES = [...]`. Every other recipe file adds to it with `RECIPES.push(...)`.
- `app/core.js` adds the lighter versions and tags. `app/main.js` boots the page last.

## Project map

| Path | What's in it |
|---|---|
| `data/safety.js` | **Her allergy and avoid rules. The source of truth. Read it before any recipe change.** Also store-bought label warnings and the allergy guide. |
| `data/recipes-1.js` … `recipes-8.js`, `additions.js`, `staples.js`, `thanksgiving.js`, `holidays.js` | Recipes |
| `data/lighter.js` | Lighter versions of existing recipes |
| `data/recipe-info.js` | Per-recipe extras keyed by recipe id: `ICONS` (emoji), `NUTRI` ([calories, protein g] per serving), `SUB` (group like "Chicken"), `SERV` |
| `data/prep.js` | Meal-prep and storage info per recipe |
| `data/kitchen.js` | Tools each recipe needs, kitchen tips, the color themes (`LOOKS`) |
| `data/pantry.js` | Pantry item names, either/or items, substitutions |
| `data/shopping.js` | Grocery list aisles and names |
| `data/seed.js` | Saves carried over from the Claude version. Only used the first time a browser opens the site. Don't edit. |
| `app/*.js` | The app: `browse` (recipe list), `detail` (recipe page and cook mode), `pantry`, `plan` (week plan), `shopping`, `holidays`, `sync` (saving), `standalone` (first-visit setup and Back up / Restore), `main` (boot) |
| `index.html`, `styles.css` | Markup and styles |
| `manifest.webmanifest`, `icons/` | Home Screen app icon and name |
| `scripts/check.js` | Checks to run before every deploy |

To find a recipe, search for its id or title across `data/` instead of reading every file.

## Food safety rules (never bend these)

1. **Never add an ingredient that `data/safety.js` says to avoid.** Read its `ASK_RULES` and `GUIDE` first. In short: no eggs, peas or pea protein, coconut, peanuts or tree nuts, sunflower, sesame, fish, berries or shellfish. Apples only peeled and fully cooked. Things marked "check with her" (mustard, allspice, lentils, chickpeas, raisins, raw peaches) must be flagged in the recipe with a safe option.
2. **No fresh cilantro, ever, not even as a garnish.** She has the soap gene. Use fresh parsley or leave it out. Ground coriander, adobo and sazón are fine.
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
3. Put it at the end of the newest recipe file (`data/recipes-8.js`) unless it clearly belongs in a holiday file. If you create a new data file, add a `<script src>` for it in `index.html` next to the other data files.
4. Check every ingredient against `data/safety.js`.

## Before every deploy

```sh
node scripts/check.js
```

It checks that every file parses, that the data files load in page order, that recipe ids are unique, that every `{0001}` in a step points at a real ingredient, and it fails on any ingredient that looks like one of her allergens or cilantro. Fix anything it reports. Never edit the check just to make it pass. To see the page, run `python3 -m http.server` in this folder and open http://localhost:8000.

Also look at your diff: only the lines you meant to change should change.

## Deploying

The site is hosted on Vercel as a static site (no build command, output directory is the project root). When this folder is a GitHub repo connected to Vercel, every push to `main` goes live in about a minute.

## Things that only work inside Claude

`app/sync.js` still has code for the Claude version: saving to a Claude account, the "shared kitchen" between two phones, and "Ask Claude" buttons. It all checks for `window.claude` first, which doesn't exist on this site, so it never runs and those buttons stay hidden. Leave it alone unless you are replacing it.

If syncing between two phones is wanted again, it needs a real database (for example Supabase or Firebase) plus a simple sign-in, wired in where `startCloudInner()` in `app/sync.js` connects today.
