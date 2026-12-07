# Allergy-Friendly Recipe Box

**Live app:** https://allergy-friendly-recipe-box.vercel.app

A fast, offline-ready recipe box with **307 home-cooked allergy-safe recipes**, a **customizable allergen profile**, instant safe ingredient swaps, a multilingual **Chef Card** (English, Español & Kreyòl), pantry matcher, weekly meal planner, grocery list, and optional Gemini Kitchen AI.

## Use Cases

- **Households managing food allergies**: Start with 307 recipes already vetted free of eggs, peanuts, tree nuts, sesame, coconut, peas, fish, shellfish, and berries—or toggle your own custom allergen profile in Settings so the app adapts to *your* family's restrictions.
- **Dining out & travel safety**: Show the built-in multilingual **Chef Card** (English, Spanish, Haitian Creole) to restaurant staff directly from your phone, even offline.
- **Cooking from what's in your fridge**: Enter ingredients you have on hand (typo-tolerant fuzzy search handles misspellings like *"parmesean"* or *"chiken"*) to see which safe recipes you can make tonight.
- **Weekly planning & grocery runs**: Drag recipes into a 7-day plan and generate a consolidated, checkable grocery list automatically.
- **Adapting any online recipe**: Optionally enable the `/api/gemini` serverless endpoint on Vercel to import recipe URLs and automatically rewrite them with safe swaps for your allergen profile.

## Highlights

- **Zero build step**: Plain static HTML/CSS/JS—open locally or deploy to Vercel, GitHub Pages, Netlify, or any static host.
- **Strict safety checks**: `scripts/check.js` audits all 307 recipes against the banned-allergen and cross-contact rules before every deploy; `/api/gemini` enforces SSRF protection (blocking private/loopback/IPv6-mapped IPs and unsafe redirects).
- **Verified**: Property tests (`tests/property_check.mjs`), Z3 proofs (`tests/verify_invariants.py`), and the full 307-recipe integrity audit (`node scripts/check.js`).

## Run Locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Self-Hosting with Kitchen AI (Optional)

Deploy the repository to [Vercel](https://vercel.com) and set the `GEMINI_API_KEY` environment variable to enable `/api/gemini`. Without it, the entire recipe box, search, pantry matcher, Chef Card, meal planner, and grocery list still work 100% locally.

## Tests & Checks

```sh
node scripts/check.js
node --test tests/property_check.mjs
python3 tests/verify_invariants.py
```

*(Contributors & AI helpers: read [AGENTS.md](AGENTS.md) before modifying recipes or safety rules.)*
