# Our Recipe Box

**Live site:** https://allergy-friendly-recipe-box.vercel.app

307 home-cooked allergy-friendly recipes with a customizable allergy profile, instant safe ingredient swaps, multilingual Chef Card (English, Español & Kreyòl), pantry matcher, week planner, grocery list, and optional free Gemini Kitchen AI.

A plain static website with no build step: open `index.html` or host the folder anywhere (with optional Vercel serverless `/api/gemini` for Kitchen AI & URL recipe auto-adapting).

**AI helpers: read [AGENTS.md](AGENTS.md) before changing anything.** It has the allergy rules and how the project fits together.

## Run it on your computer

```sh
python3 -m http.server
```

Then open http://localhost:8000.

## Check before going live

```sh
node scripts/check.js
```

## Put it on your phone

Open the site in Safari, tap Share, then **Add to Home Screen**. Use the Home Screen icon from then on: your favorites, lists and notes are saved inside it.

Saves live on each phone. Use **Back up** (bottom of the Recipes tab) now and then, and **Restore** to move your saves to a new phone.
