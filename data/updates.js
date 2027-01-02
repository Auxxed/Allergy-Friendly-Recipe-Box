/* Release notes & current app version.
   Whenever you ship a user-facing change, add a new entry at the top of UPDATES with a bumped version
   (e.g. "1.15.2" or "1.16.0"). Returning visitors see a one-time "What's new" popup on next open,
   and every version stays readable from the version badge and Updates card on Home. */
const UPDATES = [
  {
    v: "1.7.3",
    date: "Jan 2, 2027",
    title: "Live-streaming Kitchen AI + Grok, Claude, OpenAI & Gemini",
    items: [
      "Kitchen AI now streams replies word by word and uses fast low-thinking mode on Gemini Helium, Hydrogen, Neon, Carbon & 2.5 Flash so everyday questions answer in seconds instead of timing out.",
      "Added 1-tap provider switching for Gemini, Grok (xAI), Claude (Anthropic), OpenAI, and Custom endpoints, with quick-pick model pills and live key verification for every provider.",
      "Added a Stop button while answering, live elapsed timer, inline Try again & Switch model buttons on errors, and a 60-second server timeout for Grok and recipe link imports."
    ]
  },
  {
    v: "1.7.2",
    date: "Jan 2, 2027",
    title: "No-baking-powder toggle on pancakes",
    items: [
      "All four pancake recipes (Lemon Vanilla, Brown Sugar Cinnamon, Chocolate Chip, and Cinnamon Apple) now have a Baking powder toggle: switch between With baking powder and No baking powder.",
      "The No baking powder option swaps in baking soda with soured milk (lemon juice or white vinegar) and updates the ingredients, steps, timers, shopping list, and recipe notes automatically."
    ]
  },
  {
    v: "1.7.1",
    date: "Jan 2, 2027",
    title: "Faster Kitchen AI without timeouts",
    items: [
      "When using your own API key, Kitchen AI now connects directly to Gemini, OpenAI, or Claude from your phone — skipping server cold starts and 10-second proxy timeouts.",
      "Raised AI request timeout to 60 seconds and expanded output token budget for reasoning models (Helium, Hydrogen, Neon, Carbon).",
      "Saving a Gemini key now automatically switches to the best working model on your key if the selected one isn't enabled."
    ]
  },
  {
    v: "1.7.0",
    date: "Jan 1, 2027",
    title: "Much faster startup, search, browsing & pantry",
    items: [
      "Over 3× faster app startup and instant switching between Recipes, Pantry, Week, Shopping, and Allergies.",
      "Snappier search and typo-fixing (up to 25× faster typo matching) plus smoother 60 fps scrolling on long recipe lists.",
      "Instant pantry chip tapping, step check-offs, and allergy profile toggling without frame drops.",
      "Lighter initial font download and cleaner offline cache handling on phones."
    ]
  },
  {
    v: "1.6.0",
    date: "Jan 1, 2027",
    title: "1-tap Gemini Helium, Hydrogen & Neon setup",
    items: [
      "Pick Gemini Helium, Hydrogen, Neon, or Carbon with one tap inside Kitchen AI settings.",
      "Pasting your Gemini API key now verifies it automatically and loads every live Gemini model your key can use.",
      "Added a direct Get Gemini key button right inside AI settings."
    ]
  },
  {
    v: "1.5.0",
    date: "Jan 1, 2027",
    title: "What's new popup, switchable aesthetics & smarter pantry",
    items: [
      "What's new popup: see a quick summary the first time you open the app after an update, plus a full Updates history anytime.",
      "4 switchable Signature looks under Appearance: Editorial Cookbook, Scandinavian Kitchen, Modern Bistro, and Tactile Native (all with Light & Dark modes).",
      "Smarter Pantry: highlights the missing ingredients that unlock the most allergy-safe recipes right now.",
      "After cooking: lists every ingredient the recipe used (including staples, oils, and spices) so you can mark what ran out and optionally add replacements straight to your shopping list.",
      "Kitchen AI models: bring your own Gemini (free or paid), OpenAI, Claude, or custom OpenAI-compatible model key in AI settings.",
      "Stronger label scanner, profile-filtered pantry basics, pan-size overrides on the shopping list, and improved modal accessibility."
    ]
  },
  {
    v: "1.4.0",
    date: "Dec 25, 2026",
    title: "Pan sizes for desserts",
    items: [
      "Pick 8×11, 9×6, or 9×4.5-inch pans on 23 pan-baked desserts to automatically adjust ingredient amounts, baking times, timers, and steps."
    ]
  },
  {
    v: "1.3.0",
    date: "Dec 22, 2026",
    title: "Offline label checker",
    items: [
      "Paste any store product's ingredient list on the Allergies or Shopping tab to flag allergens in your profile, hidden names, and shared-line warnings — works offline."
    ]
  },
  {
    v: "1.2.0",
    date: "Dec 22, 2026",
    title: "28 new everyday recipes",
    items: [
      "Added 28 allergy-friendly lunches, breakfasts, snacks, weeknight dinners, desserts, and sauces with storage advice and timers."
    ]
  },
  {
    v: "1.1.0",
    date: "Dec 22, 2026",
    title: "Cook together & send to another phone",
    items: [
      "Cook together builds one combined timeline so multiple dishes finish at the exact time you want to eat.",
      "Send to another phone shares your weekly plan, shopping list, or custom recipes in one private link — no account needed."
    ]
  }
];
const APP_VERSION = UPDATES[0].v;
