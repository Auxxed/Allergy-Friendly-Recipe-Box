# Allergy-Friendly Recipe Box

I built this so a household with food allergies can cook ordinary meals from a phone, without guessing which recipe is safe. It is a plain website: open it, pick a meal, and cook. There is no account.

The box starts with more than 380 home-cooked recipes written around a default avoid list: eggs, peas and pea protein, coconut, peanuts, tree nuts, sunflower, sesame, fish, berries, shellfish, raw apples and stone fruit, and fresh cilantro. On the Allergies tab you can turn any of those off, or add your own. The recipe list, the swaps, and the Chef Card follow whatever you pick.

**Try it:** [allergy-friendly-recipe-box.vercel.app](https://allergy-friendly-recipe-box.vercel.app)

The pictures are the real recipes, on a phone-sized screen. The week and the grocery list are filled in with a few of them so you can see those screens with something on them.

| | |
|---|---|
| <img src="docs/recipe-list.png" alt="Dinner recipes on the Recipes tab" width="240"> | <img src="docs/chef-card.png" alt="Chef Card in Spanish, from the Allergies tab" width="240"> |
| Dinner, on the Recipes tab | Chef Card in Spanish |
| <img src="docs/week-plan.png" alt="A sample week of meals" width="240"> | <img src="docs/shopping-list.png" alt="Grocery list for a few of those meals" width="240"> |
| A sample week | The grocery list |

## How to use it

1. Open the link above. The Recipes tab is home. Tap a section, like Dinner, then tap a recipe.
2. On a recipe, change the servings if you need to, then tap **Start cooking mode**. Steps go one at a time, and a step can start a timer.
3. Open **Allergies** to set the list for this phone. Tap a chip to turn an allergen on or off, or type one of your own. **Hide recipes containing my allergens** is on at the start, so the list stays inside that profile. Turn it off if you want to see every recipe, with a warning and a swap when one uses something you avoid.
4. On the same tab, open **Chef card**. Switch it to English, Español, or Kreyòl, then show it to a server or share it. It lists only the allergens you left on.
5. The **Pantry** tab is what you can make. Tick what you have. Recipes you can cook move up, and the others say what is missing.
6. **Week** is the next 7 days. Add meals, or tap **Fill the week with dinners**. On a recipe, **Add to list** puts that recipe's ingredients on the shopping list. On the Week tab, **Add this week to the shopping list** does the whole week. The **Shopping** tab groups it by aisle, and you check items off as you go.

7. Two or more meals on one day? Tap **Have it all ready at once**, pick a time to eat, and get one list of what to start when. The times are estimates.
8. **Send to another phone** (on Week and Shopping) makes a link with your week and your list. The other phone shows what's inside first, and adding it never replaces anything. On an iPhone with the app on the Home Screen, copy the link and use **Paste a link** inside the app.

9. **Check a label** (on Allergies and Shopping): paste a product's ingredients to see what clashes with your list, hidden names like albumen included, and what to ask the maker. It never says a food is safe, so still read the package every time.

Favorites, notes, the pantry, the week, and the allergy profile stay in this browser. Nothing here is an account. On the Recipes page, **Back up** saves a file you can **Restore** on another phone.

Kitchen AI is optional, and it is off on the public site right now (no server key is set). In AI settings (⚙️), you can bring your own API key and pick any model—free or paid **Gemini** (`gemini-2.5-flash`, `gemini-2.5-pro`, etc.), **OpenAI / ChatGPT** (`gpt-4.1`, `gpt-4o`, `o4-mini`), **Claude** (`claude-sonnet-4-6`, `claude-opus-4-6`), or any **OpenAI-compatible** endpoint (OpenRouter, Grok, local Ollama) with a custom model ID. Keys stay only on your phone and are never included in backups. If you host the site yourself, set `GEMINI_API_KEY` and visitors can use Gemini without bringing a key. Search, cooking, the planner, and the lists all work without it.

## Install it on your home screen

You can put the site on your phone like an app. It opens full screen. After the first visit, it can open again when the signal is bad (a grocery store, a restaurant).

**iPhone (Safari)**

1. Open the link in Safari. On an iPhone, Add to Home Screen is in Safari, not in other browsers.
2. Tap the Share button.
3. Tap **Add to Home Screen**, then **Add**.

**Android (Chrome)**

1. Open the link in Chrome.
2. Tap the menu (the three dots).
3. Tap **Install app**, or **Add to Home screen**.

## Run it on your computer

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

To host it yourself, put this folder on any static host. On Vercel, leave the build command empty and set the output directory to the project root. Set `GEMINI_API_KEY` only if you want Kitchen AI for visitors.

## Not medical advice

This is a kitchen tool, not medical advice. Allergies and labels differ from person to person, and brands change their recipes. Always read the ingredient list, including "may contain" lines, and follow what your own doctor or allergist has told you.

## Changing a recipe

If you want to add or edit a recipe, read [AGENTS.md](AGENTS.md) first. It is the instruction file for anyone, including AI helpers, who changes the food. Before you publish a change:

```sh
node scripts/check.js
```

## License

[MIT](LICENSE). Copyright Nicholas Cushman.
