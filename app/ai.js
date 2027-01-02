/* Gemini AI Kitchen Assistant, Online Recipe Importer/Auto-Adapter, Custom Recipes, and Custom Cook Timers.
   - Server key mode: uses Vercel /api/gemini when GEMINI_API_KEY is set on the server (zero setup for visitors).
   - Free personal key mode: anyone can paste their own free Google AI Studio key (stored ONLY in localStorage["rb.gemini_key"],
     deliberately outside "recipebox.*" so it is never included in exported recipe backups).
   - Custom recipes live strictly on this device in localStorage["recipebox.custom"] (included in Back up / Restore)
     and pass through a deterministic allergy safety scanner before saving. */

const CSTORE = "recipebox.custom";
const GKEY_STORE = "rb.gemini_key";
const AICFG_STORE = "rb.ai_cfg";
const AI_TIMEOUT_MS = 90000;
const AI_IDLE_MS = 45000;
const AI_PROVIDERS = {
  gemini: {
    name: "Gemini",
    tab: "✨ Gemini",
    def: "gemini-helium",
    quick: [
      ["gemini-helium", "⚡ Helium"],
      ["gemini-4-hydrogen", "💧 Hydrogen"],
      ["gemini-4-neon", "✨ Neon"],
      ["gemini-4-carbon", "💎 Carbon"]
    ],
    models: [
      ["gemini-helium", "Gemini Helium (fast · everyday)"],
      ["gemini-4-hydrogen", "Gemini 4 Hydrogen (balanced)"],
      ["gemini-4-neon", "Gemini 4 Neon (deep reasoning)"],
      ["gemini-4-carbon", "Gemini 4 Carbon (frontier)"],
      ["gemini-3.8-flash", "Gemini 3.8 Flash"],
      ["gemini-2.5-flash", "Gemini 2.5 Flash (fast)"]
    ],
    pref: ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"],
    placeholder: "Paste your Gemini key (AIza…)",
    hint: '1. Tap <b>Get Gemini key</b> → 2. Paste it here → 3. Tap <b>Save</b>. Saved on this device only (never in backups).',
    keyUrl: "https://aistudio.google.com/apikey",
    keyLabel: "Get Gemini key ↗"
  },
  grok: {
    name: "Grok",
    tab: "𝕏 Grok",
    def: "grok-4.3",
    quick: [
      ["grok-4.3", "⚡ Grok 4.3"],
      ["grok-4.7", "🚀 Grok 4.7"],
      ["grok-4.6", "🧠 Grok 4.6"],
      ["grok-5-beta", "✨ Grok 5 Beta"]
    ],
    models: [
      ["grok-4.3", "Grok 4.3 (fast · everyday)"],
      ["grok-4.7", "Grok 4.7 (flagship)"],
      ["grok-4.6", "Grok 4.6 (reasoning)"],
      ["grok-4.5", "Grok 4.5"],
      ["grok-4.20", "Grok 4.20 (long context)"],
      ["grok-5-beta", "Grok 5 Beta"]
    ],
    pref: ["grok-4.3", "grok-4.7", "grok-4.6", "grok-4.5", "grok-4.20"],
    placeholder: "Paste your xAI Grok key (xai-…)",
    hint: '1. Tap <b>Get Grok key</b> at <a href="https://console.x.ai/" target="_blank" rel="noopener">console.x.ai</a> → 2. Paste it here → 3. Tap <b>Save</b>. Saved on this device only.',
    keyUrl: "https://console.x.ai/",
    keyLabel: "Get Grok key ↗"
  },
  anthropic: {
    name: "Claude",
    tab: "🧠 Claude",
    def: "claude-haiku-5-5",
    quick: [
      ["claude-haiku-5-5", "⚡ Haiku 5.5"],
      ["claude-sonnet-5-6", "✨ Sonnet 5.6"],
      ["claude-opus-5-6", "💎 Opus 5.6"]
    ],
    models: [
      ["claude-haiku-5-5", "Claude Haiku 5.5 (fastest)"],
      ["claude-sonnet-5-6", "Claude Sonnet 5.6 (balanced)"],
      ["claude-opus-5-6", "Claude Opus 5.6 (deepest)"],
      ["claude-haiku-4-5", "Claude Haiku 4.5"],
      ["claude-sonnet-4-6", "Claude Sonnet 4.6"],
      ["claude-opus-4-6", "Claude Opus 4.6"]
    ],
    pref: ["claude-haiku-5-5", "claude-sonnet-5-6", "claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-5-6", "claude-opus-4-6"],
    placeholder: "Paste Anthropic API key (sk-ant-…)",
    hint: '1. Tap <b>Get Claude key</b> at <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a> → 2. Paste it here → 3. Tap <b>Save</b>. Saved on this device only.',
    keyUrl: "https://console.anthropic.com/settings/keys",
    keyLabel: "Get Claude key ↗"
  },
  openai: {
    name: "OpenAI",
    tab: "⚡ OpenAI",
    def: "gpt-6-luna",
    quick: [
      ["gpt-6-luna", "⚡ GPT-6 Luna"],
      ["gpt-6.2-sol", "✨ GPT-6.2 Sol"],
      ["gpt-6.3-astra", "💎 GPT-6.3 Astra"]
    ],
    models: [
      ["gpt-6-luna", "GPT-6 Luna (fastest)"],
      ["gpt-6.2-sol", "GPT-6.2 Sol (balanced)"],
      ["gpt-6.3-astra", "GPT-6.3 Astra (flagship)"],
      ["gpt-4.1-mini", "GPT-4.1 mini (fast)"],
      ["gpt-4.1", "GPT-4.1"],
      ["gpt-4o", "GPT-4o"],
      ["o4-mini", "o4-mini (reasoning)"]
    ],
    pref: ["gpt-6-luna", "gpt-6.2-sol", "gpt-4.1-mini", "gpt-4.1", "gpt-4o", "gpt-6.3-astra"],
    placeholder: "Paste OpenAI API key (sk-…)",
    hint: '1. Tap <b>Get OpenAI key</b> at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com</a> → 2. Paste it here → 3. Tap <b>Save</b>. Saved on this device only.',
    keyUrl: "https://platform.openai.com/api-keys",
    keyLabel: "Get OpenAI key ↗"
  },
  custom: {
    name: "Custom",
    tab: "🔌 Custom",
    def: "",
    models: [],
    placeholder: "API key (optional for local Ollama)",
    hint: "Connect any OpenAI-compatible API (OpenRouter, Together, Groq, or local Ollama). Requests go straight from your browser; keys stay only on this device.",
    keyUrl: "",
    keyLabel: ""
  }
};
const aiLiveModels = { gemini: [], grok: [], openai: [], anthropic: [] }; // live models discovered from each saved key

function buildAllergyPayload() {
  const act = typeof activeAllergens === "function" ? activeAllergens() : [];
  const cust = typeof customAllergens === "function" ? customAllergens() : [];
  return {
    active: act.map((a) => ({ id: a.id, name: a.name, aiRule: a.aiRule })),
    custom: cust,
    isDefault: typeof isDefaultAllergyProfile === "function" ? isDefaultAllergyProfile() : true
  };
}

function buildLocalSafetyPrompt() {
  const p = buildAllergyPayload();
  const lines = [];
  if (!p.active.length && !p.custom.length) {
    return `You are the Kitchen Assistant for "Our Recipe Box", a home cookbook. The user currently has no food allergies selected in their profile, so help warmly and practically with any ingredients, swaps, timing, or techniques.`;
  }
  lines.push(`You are the Kitchen Assistant for "Our Recipe Box", a customizable allergy-safe home cookbook.`);
  lines.push(`ABSOLUTE FOOD SAFETY RULES — NEVER suggest or keep ANY of these active allergens/avoids from the user's profile:`);
  p.active.forEach((a, i) => lines.push(`${i + 1}. ${a.aiRule}`));
  if (p.custom.length) {
    lines.push(`CUSTOM USER AVOIDS (MUST NEVER INCLUDE): ${p.custom.join(", ")}.`);
  }
  lines.push(`Always remind the cook to check labels on store-bought sauces, breads, broths, and spice blends for their active allergens.`);
  return lines.join("\n");
}

let customRecipes = [];
let aiServerReady = null; // null = unchecked, true/false after GET /api/gemini
let aiChat = []; // [{role:"user"|"assistant", text, err?, retryQ?, isTimeout?}]
let aiChatKey = ""; // current recipe id or "general"
let aiBusy = false;
let aiAbortCtrl = null;
let aiWaitTimer = 0;
let aiWaitSec = 0;
let addEditId = null; // null = new recipe, string = editing existing custom recipe

/* ---------- Custom recipes persistence & registration (runs before main.js boot()) ---------- */
// "Goes well with" is worked out once and kept, so it has to be worked out again when my own recipes change
function forgetPairs() { if (typeof PAIR_IDX !== "undefined") { PAIR_IDX = null; PAIR_REV = null; } if (typeof _PAIR_CACHE !== "undefined") _PAIR_CACHE.clear(); }
function registerCustom(c) {
  if (!c || typeof c.id !== "string" || !c.title || !Array.isArray(c.ings) || !Array.isArray(c.steps)) return;
  const idx = RECIPES.findIndex((r) => r.id === c.id);
  const rec = {
    id: c.id,
    kind: c.kind || "dinner",
    title: c.title,
    base: Math.max(1, Math.round(+c.base) || 4),
    yield: c.yield || ((Math.max(1, Math.round(+c.base) || 4)) + " servings"),
    time: c.time || "30 min",
    desc: c.desc || "",
    ings: c.ings,
    steps: c.steps,
    notes: Array.isArray(c.notes) ? c.notes : [],
    custom: true
  };
  if (idx >= 0) RECIPES[idx] = rec; else RECIPES.unshift(rec);
  if (typeof rebuildRecipeIndex === "function") rebuildRecipeIndex();
  ICONS[c.id] = esc(c.icon || "🍽️"); // goes into the page as is, so it can never carry markup
  if (c.calories > 0) NUTRI[c.id] = [Math.round(c.calories), Math.max(0, Math.round(c.protein || 0))]; else delete NUTRI[c.id];
  if (c.servNote) SERV[c.id] = c.servNote;
  if (typeof HAY !== "undefined") delete HAY[c.id];
  if (typeof TITLE_FOLD !== "undefined") delete TITLE_FOLD[c.id];
  if (typeof DESC !== "undefined") delete DESC[c.id];
  forgetPairs();
  if (typeof clearAllergenCache === "function") clearAllergenCache(); // an edit can add or remove an allergen
  if (typeof VOCAB !== "undefined") VOCAB = null;
  if (typeof toolCache !== "undefined") delete toolCache[c.id];
  if (typeof indexRecipePantry === "function") indexRecipePantry(rec);
}

function loadCustomRecipes() {
  try {
    const arr = JSON.parse(localStorage.getItem(CSTORE) || "[]");
    if (!Array.isArray(arr)) return;
    customRecipes = arr.filter((x) => x && typeof x.id === "string" && x.id.startsWith("my-"));
    customRecipes.forEach(registerCustom);
  } catch (e) {}
}
function saveCustomRecipes() {
  try { localStorage.setItem(CSTORE, JSON.stringify(customRecipes)); return true; } catch (e) { return false; }
}
loadCustomRecipes();

function deleteCustomRecipe(id) {
  const at = customRecipes.findIndex((x) => x.id === id), rec = customRecipes[at];
  if (!rec) return;
  const was = { fav: fav.includes(id), plan: plan.find((p) => p.id === id), days: Object.keys(week).filter((k) => week[k].includes(id)) };
  customRecipes = customRecipes.filter((x) => x.id !== id);
  saveCustomRecipes();
  const idx = RECIPES.findIndex((r) => r.id === id);
  if (idx >= 0) RECIPES.splice(idx, 1);
  if (typeof rebuildRecipeIndex === "function") rebuildRecipeIndex();
  if (typeof NEEDS !== "undefined") delete NEEDS[id];
  if (typeof ALL_KEYS !== "undefined") delete ALL_KEYS[id];
  delete ICONS[id]; delete NUTRI[id]; delete SERV[id]; forgetPairs();
  for (const k in timers) if (timers[k].rid === id) delete timers[k]; // or its alarm would ring with no button to stop it
  fav = fav.filter((x) => x !== id);
  plan = plan.filter((p) => p.id !== id);
  for (const k in week) { week[k] = week[k].filter((x) => x !== id); if (!week[k].length) delete week[k]; }
  save(); badge();
  if (typeof HAY !== "undefined") delete HAY[id];
  if (typeof VOCAB !== "undefined") VOCAB = null;
  updateHomeEyebrow();
  show("recipes");
  toast("Deleted " + rec.title, "Undo", () => {
    customRecipes.splice(Math.min(at, customRecipes.length), 0, rec);
    saveCustomRecipes(); registerCustom(rec);
    if (was.fav) fav.push(id);
    if (was.plan) plan.push(was.plan);
    for (const k of was.days) (week[k] = week[k] || []).push(id);
    save(); badge(); updateHomeEyebrow();
    if (view === "recipes") renderList(); else show(view, true);
  });
}

const WELCOMED_STORE = "recipebox.welcomed";
function renderWelcomeStrip() {
  const el = document.getElementById("welcome-strip");
  if (!el) return;
  let seen = false;
  try { seen = !!localStorage.getItem(WELCOMED_STORE); } catch (e) {}
  const show = !seen && typeof plainHome === "function" && plainHome() && typeof isDefaultAllergyProfile === "function" && isDefaultAllergyProfile();
  el.hidden = !show;
}
function dismissWelcome() {
  try { localStorage.setItem(WELCOMED_STORE, "1"); } catch (e) {}
  const el = document.getElementById("welcome-strip");
  if (el) el.hidden = true;
}

function updateHomeEyebrow() {
  const eb = document.getElementById("home-eyebrow");
  if (!eb || typeof RECIPES === "undefined" || typeof shown !== "function") return;
  const vis = RECIPES.filter(shown).length;
  const cnt = (typeof activeAllergens === "function" ? activeAllergens().length : 0) + (typeof customAllergens === "function" ? customAllergens().length : 0);
  const label = !cnt ? `${vis} recipes · add allergies →`
    : (typeof isDefaultAllergyProfile === "function" && isDefaultAllergyProfile()) ? `${vis} safe recipes · allergies →`
    : `${vis} safe · ${cnt} allergen${cnt === 1 ? "" : "s"} →`;
  eb.innerHTML = `<span class="eyebrow-dot" aria-hidden="true"></span>${esc(label)}`;
}

/* ---------- Dynamic Allergy Safety Audit (follows user's active profile) ---------- */
function auditRecipeSafety(ings) {
  return (typeof allergenHitsInIngs === "function" ? allergenHitsInIngs(ings) : []).map((h) => ({ name: h.ing, reason: h.reason }));
}

/* ---------- AI provider/model config & API bridge (Vercel /api/gemini OR direct browser call) ---------- */
function getAICfg() {
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(AICFG_STORE) || "{}") || {}; } catch (e) {}
  const provider = Object.prototype.hasOwnProperty.call(AI_PROVIDERS, raw.provider) ? raw.provider : "gemini";
  const keys = raw.keys && typeof raw.keys === "object" ? { ...raw.keys } : {};
  try {
    const legacy = (localStorage.getItem(GKEY_STORE) || "").trim();
    if (legacy && !keys.gemini) keys.gemini = legacy;
  } catch (e) {}
  const models = raw.models && typeof raw.models === "object" ? { ...raw.models } : {};
  const model = String(models[provider] || (raw.provider === provider ? raw.model : "") || AI_PROVIDERS[provider].def || "").trim();
  const baseUrl = String(raw.baseUrl || "").trim();
  return { provider, model, baseUrl, keys, models };
}
function saveAICfg(next) {
  const curCfg = getAICfg();
  const provider = Object.prototype.hasOwnProperty.call(AI_PROVIDERS, next.provider) ? next.provider : curCfg.provider;
  const keys = { ...curCfg.keys, ...(next.keys || {}) };
  const models = { ...curCfg.models, ...(next.models || {}) };
  if (typeof next.model === "string") models[provider] = next.model.trim();
  const baseUrl = typeof next.baseUrl === "string" ? next.baseUrl.trim() : curCfg.baseUrl;
  try {
    localStorage.setItem(AICFG_STORE, JSON.stringify({ provider, model: models[provider] || AI_PROVIDERS[provider].def, baseUrl, keys, models }));
    if (keys.gemini) localStorage.setItem(GKEY_STORE, keys.gemini);
    else localStorage.removeItem(GKEY_STORE);
  } catch (e) {}
}
function getUserKey(prov) {
  const c = getAICfg();
  return String(c.keys[prov || c.provider] || "").trim();
}
function setUserKey(k, prov) {
  const c = getAICfg(), p = prov || c.provider;
  saveAICfg({ provider: p, keys: { [p]: (k || "").trim() } });
}
function hasConfiguredAI() {
  const c = getAICfg();
  if (c.provider === "custom") return !!c.baseUrl && !!c.model;
  if (getUserKey(c.provider)) return true;
  return c.provider === "gemini" && !!aiServerReady;
}

async function checkAIServer() {
  if (aiServerReady !== null) return aiServerReady;
  try {
    const r = await fetch("/api/gemini", { method: "GET" });
    if (r.ok) {
      const d = await r.json();
      aiServerReady = !!d.configured;
      return aiServerReady;
    }
  } catch (e) { return false; } // no connection just now: ask again next time
  aiServerReady = false;
  return false;
}

async function fetchAITimeout(url, opts, ms = AI_TIMEOUT_MS, externalCtrl) {
  const ctrl = externalCtrl || (typeof AbortController === "function" ? new AbortController() : null);
  let timedOut = false;
  const timer = ctrl ? setTimeout(() => { timedOut = true; ctrl.abort(); }, ms) : 0;
  try {
    return await fetch(url, ctrl ? { ...opts, signal: ctrl.signal } : opts);
  } catch (e) {
    if (e && e.name === "AbortError") {
      if (timedOut) {
        const err = new Error("AI took too long to respond. Try a faster model (like Helium, Grok 4.3, Haiku, or GPT-6 Luna) or tap Try again.");
        err.isTimeout = true;
        throw err;
      }
      const err = new Error("Stopped.");
      err.aborted = true;
      throw err;
    }
    throw e;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function geminiThinkingConfig(model, json) {
  const m = String(model || "");
  if (/^gemini-(?:4|3|helium|hydrogen|neon|carbon)/i.test(m) || /-(?:helium|hydrogen|neon|carbon)\b/i.test(m)) {
    return { thinkingLevel: "LOW" };
  }
  if (/^gemini-2\.5-/i.test(m)) {
    return { thinkingBudget: /pro/i.test(m) ? 128 : 0 };
  }
  return null;
}

async function readSSEStream(r, parseEvent, onDelta, ctrl) {
  const reader = r.body.getReader();
  const dec = new TextDecoder("utf-8", { fatal: false });
  let buf = "", full = "", idleTimer = 0, timedOut = false;
  const bumpIdle = () => {
    if (idleTimer) clearTimeout(idleTimer);
    if (ctrl) idleTimer = setTimeout(() => { timedOut = true; ctrl.abort(); }, AI_IDLE_MS);
  };
  bumpIdle();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bumpIdle();
      buf += dec.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;
        try {
          const chunk = parseEvent(JSON.parse(raw));
          if (chunk) {
            full += chunk;
            if (onDelta) onDelta(chunk, full);
          }
        } catch (e) {}
      }
    }
    if (buf.startsWith("data:")) {
      const raw = buf.slice(5).trim();
      if (raw && raw !== "[DONE]") {
        try {
          const chunk = parseEvent(JSON.parse(raw));
          if (chunk) { full += chunk; if (onDelta) onDelta(chunk, full); }
        } catch (e) {}
      }
    }
  } catch (e) {
    if (e && e.name === "AbortError") {
      if (full) return full; // keep whatever already streamed cleanly
      if (timedOut) {
        const err = new Error("AI stopped responding mid-answer. Tap Try again or switch to a faster model.");
        err.isTimeout = true;
        throw err;
      }
      const err = new Error("Stopped.");
      err.aborted = true;
      throw err;
    }
    throw e;
  } finally {
    if (idleTimer) clearTimeout(idleTimer);
    try { reader.releaseLock(); } catch (e) {}
  }
  return full;
}

function buildDirectPrompts(body) {
  const safety = buildLocalSafetyPrompt();
  if (body.action === "chat") {
    const ctx = body.context || {};
    let extra = "";
    if (ctx.recipe) {
      const r = ctx.recipe;
      extra = `\n\nCURRENTLY OPEN RECIPE: ${r.title} (${r.time}, serves ${r.serv || r.base})\nIngredients:\n${(r.ings || []).map((x) => "- " + x).join("\n")}\nSteps:\n${(r.steps || []).map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
    }
    if (ctx.pantryCount) extra += `\n\nUser's pantry on hand (${ctx.pantryCount} items): ${(ctx.pantrySample || []).join(", ")}`;
    if (Array.isArray(ctx.useSoon) && ctx.useSoon.length) extra += `\nPerishables to use soon: ${ctx.useSoon.slice(0, 20).join(", ")}`;
    return {
      sys: safety + extra + "\nBe warm, concise, and practical.",
      messages: (body.messages || []).slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", text: String(m.text || "") })),
      json: false
    };
  }
  const rawText = String(body.rawText || "").trim();
  if (!rawText) throw new Error("Paste the recipe text directly below (automatic link fetching requires Vercel with Gemini, Grok, OpenAI, or Claude).");
  return {
    sys: "",
    messages: [{ role: "user", text: safety + `\n\nConvert this recipe into a 100% safe STRICT JSON object matching the user's allergy profile above, with keys: title, kind (breakfast/lunch/dinner/side/snack/dessert/drink/cocktail/sauce/basic/takeout/world), time, base (number), yield, desc, icon (single emoji), calories (number), protein (number), servNote, ings (array of ["0001", qtyNumber, unit, name]), steps (array of [stepTitle, instructionWith{0001}, timerSeconds]), notes (string array), changes (string array of allergy swaps made).\n\nINPUT RECIPE:\n${rawText.slice(0, 14000)}` }],
    json: true
  };
}

function parseImportJSON(text) {
  const cleaned = String(text || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try { return { recipe: JSON.parse(cleaned) }; } catch (e) { throw new Error("The AI answer was cut off or unreadable. Please try again."); }
}

function geminiPartsText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts.filter((p) => p && !p.thought).map((p) => p.text || "").join("") || "";
}

async function callGeminiDirect(apiKey, body, modelOverride, allowFallback = true, onDelta = null, stripThinking = false, ctrl = null) {
  const model = modelOverride || "gemini-2.5-flash";
  const { sys, messages, json } = buildDirectPrompts(body);
  const wantStream = !json && typeof onDelta === "function" && typeof TextDecoder === "function";
  const method = wantStream ? "streamGenerateContent?alt=sse&" : "generateContent?";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${method}key=${encodeURIComponent(apiKey)}`;
  const thinking = stripThinking ? null : geminiThinkingConfig(model, json);
  const payload = {
    ...(sys ? { systemInstruction: { parts: [{ text: sys }] } } : {}),
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] })),
    generationConfig: {
      ...(json
        ? { temperature: 0.25, maxOutputTokens: 4096, responseMimeType: "application/json" }
        : { temperature: 0.4, maxOutputTokens: 2048 }),
      ...(thinking ? { thinkingConfig: thinking } : {})
    }
  };
  const r = await fetchAITimeout(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }, AI_TIMEOUT_MS, ctrl);
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    if (!stripThinking && thinking && r.status === 400 && /thinking/i.test(data.error?.message || "")) {
      return callGeminiDirect(apiKey, body, model, allowFallback, onDelta, true, ctrl);
    }
    if (allowFallback && (r.status === 404 || /not found|not supported/i.test(data.error?.message || ""))) {
      const live = aiLiveModels.gemini || [];
      const alt = (live.find(([id]) => id !== model) || [])[0] || (model === "gemini-2.5-flash" ? "gemini-2.0-flash" : "gemini-2.5-flash");
      if (alt && alt !== model) return callGeminiDirect(apiKey, body, alt, false, onDelta, false, ctrl);
    }
    throw new Error(data.error?.message || `Gemini error (HTTP ${r.status})`);
  }
  const ct = String(r.headers && typeof r.headers.get === "function" ? (r.headers.get("content-type") || "") : "").toLowerCase();
  if (wantStream && r.body && typeof r.body.getReader === "function" && ct.includes("event-stream")) {
    const text = await readSSEStream(r, (ev) => geminiPartsText(ev), onDelta, ctrl);
    if (!text) throw new Error("Gemini returned an empty response. Please try again.");
    return { text };
  }
  const data = await r.json().catch(() => ({}));
  const text = geminiPartsText(data) || (data.candidates?.[0]?.content?.parts || []).map((p) => p?.text || "").join("");
  if (!text) throw new Error("Gemini returned an empty response. Please try again.");
  return json ? parseImportJSON(text) : { text };
}

async function callOpenAICompatDirect(endpoint, apiKey, model, body, onDelta = null, ctrl = null, prov = "openai", allowFallback = true) {
  const { sys, messages, json } = buildDirectPrompts(body);
  const wantStream = !json && typeof onDelta === "function" && typeof TextDecoder === "function";
  const payload = {
    model,
    messages: [
      ...(sys ? [{ role: "system", content: sys }] : []),
      ...messages.map((m) => ({ role: m.role, content: m.text }))
    ],
    max_completion_tokens: json ? 2500 : 1200,
    ...(wantStream ? { stream: true } : {})
  };
  if (json) payload.response_format = { type: "json_object" };
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers["Authorization"] = "Bearer " + apiKey;
  const r = await fetchAITimeout(endpoint, { method: "POST", headers, body: JSON.stringify(payload) }, AI_TIMEOUT_MS, ctrl);
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    if (allowFallback && prov === "openai" && (r.status === 404 || /does not exist|not found/i.test(data.error?.message || ""))) {
      const live = aiLiveModels.openai || [];
      const alt = (live.find(([id]) => id !== model) || [])[0] || (model === "gpt-4.1-mini" ? "gpt-4o" : "gpt-4.1-mini");
      if (alt && alt !== model) return callOpenAICompatDirect(endpoint, apiKey, alt, body, onDelta, ctrl, prov, false);
    }
    throw new Error(data.error?.message || `AI error (HTTP ${r.status})`);
  }
  const ct = String(r.headers && typeof r.headers.get === "function" ? (r.headers.get("content-type") || "") : "").toLowerCase();
  if (wantStream && r.body && typeof r.body.getReader === "function" && ct.includes("event-stream")) {
    const text = await readSSEStream(r, (ev) => ev?.choices?.[0]?.delta?.content || "", onDelta, ctrl);
    if (!text) throw new Error("AI returned an empty response. Please try again.");
    return { text };
  }
  const data = await r.json().catch(() => ({}));
  const text = data.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("AI returned an empty response. Please try again.");
  return json ? parseImportJSON(text) : { text };
}

async function callAnthropicDirect(apiKey, model, body, onDelta = null, ctrl = null, allowFallback = true) {
  const { sys, messages, json } = buildDirectPrompts(body);
  const wantStream = !json && typeof onDelta === "function" && typeof TextDecoder === "function";
  const picked = model || "claude-haiku-5-5";
  const payload = {
    model: picked,
    max_tokens: json ? 2500 : 1200,
    ...(sys ? { system: sys } : {}),
    ...(wantStream ? { stream: true } : {}),
    messages: messages.map((m) => ({ role: m.role, content: m.text }))
  };
  const r = await fetchAITimeout("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify(payload)
  }, AI_TIMEOUT_MS, ctrl);
  if (!r.ok) {
    const data = await r.json().catch(() => ({}));
    if (allowFallback && (r.status === 404 || /not_found|not found/i.test(data.error?.message || data.error?.type || ""))) {
      const live = aiLiveModels.anthropic || [];
      const alt = (live.find(([id]) => id !== picked) || [])[0] || (picked === "claude-sonnet-4-6" ? "claude-haiku-4-5" : "claude-sonnet-4-6");
      if (alt && alt !== picked) return callAnthropicDirect(apiKey, alt, body, onDelta, ctrl, false);
    }
    throw new Error(data.error?.message || `Claude error (HTTP ${r.status})`);
  }
  const ct = String(r.headers && typeof r.headers.get === "function" ? (r.headers.get("content-type") || "") : "").toLowerCase();
  if (wantStream && r.body && typeof r.body.getReader === "function" && ct.includes("event-stream")) {
    const text = await readSSEStream(r, (ev) => ev?.type === "content_block_delta" && ev?.delta?.type === "text_delta" ? (ev.delta.text || "") : "", onDelta, ctrl);
    if (!text) throw new Error("Claude returned an empty response. Please try again.");
    return { text };
  }
  const data = await r.json().catch(() => ({}));
  const text = Array.isArray(data.content) ? data.content.filter((b) => b && b.type === "text").map((b) => b.text || "").join("") : "";
  if (!text) throw new Error("Claude returned an empty response. Please try again.");
  return json ? parseImportJSON(text) : { text };
}

async function callDirect(cfg, body, onDelta = null, ctrl = null) {
  const key = String(cfg.keys[cfg.provider] || "").trim();
  const model = cfg.model || AI_PROVIDERS[cfg.provider].def;
  if (cfg.provider === "openai") return callOpenAICompatDirect("https://api.openai.com/v1/chat/completions", key, model, body, onDelta, ctrl, "openai");
  if (cfg.provider === "grok") return callOpenAICompatDirect("https://api.x.ai/v1/chat/completions", key, model, body, onDelta, ctrl, "grok");
  if (cfg.provider === "anthropic") return callAnthropicDirect(key, model, body, onDelta, ctrl);
  if (cfg.provider === "custom") {
    const base = cfg.baseUrl.replace(/\/+$/, "");
    if (!/^https?:\/\//i.test(base)) throw new Error("Enter a valid http:// or https:// Base URL in AI Settings.");
    if (!model) throw new Error("Enter a model name in AI Settings.");
    const url = /\/chat\/completions$/i.test(base) ? base : base + "/chat/completions";
    return callOpenAICompatDirect(url, key, model, body, onDelta, ctrl, "custom");
  }
  return callGeminiDirect(key, body, model, true, onDelta, false, ctrl);
}

async function callAI(body, onDelta = null, ctrl = null) {
  const cfg = getAICfg();
  const userKey = getUserKey(cfg.provider);
  const payload = { ...body, provider: cfg.provider, model: cfg.model, allergies: buildAllergyPayload() };
  const needsServerUrlFetch = body.action === "import" && !!(body.url && String(body.url).trim());
  // With your own API key, stream directly to Gemini/OpenAI/Claude from the browser (fast & avoids proxy limits).
  // Grok (api.x.ai blocks browser CORS), shared server key, and URL recipe fetches route through /api/gemini.
  const canCallDirect = cfg.provider === "custom" || (userKey && cfg.provider !== "grok" && !needsServerUrlFetch);
  if (canCallDirect) {
    if (navigator.onLine === false) throw new Error("You're offline. Kitchen AI needs a connection.");
    return await callDirect(cfg, payload, onDelta, ctrl);
  }
  const headers = { "Content-Type": "application/json" };
  if (userKey) {
    headers["x-ai-key"] = userKey;
    if (cfg.provider === "gemini") headers["x-gemini-key"] = userKey;
  }
  try {
    const r = await fetchAITimeout("/api/gemini", { method: "POST", headers, body: JSON.stringify(payload) }, AI_TIMEOUT_MS, ctrl);
    if ([404, 405, 501].includes(r.status) && userKey) return await callDirect(cfg, payload, onDelta, ctrl);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(data.error || `AI request failed (${r.status})`);
      err.needsKey = !!data.needsKey;
      err.needPaste = !!data.needPaste;
      err.isTimeout = r.status === 504;
      throw err;
    }
    return data;
  } catch (e) {
    if (!(e instanceof TypeError)) throw e; // anything but "couldn't connect"
    if (navigator.onLine === false) throw new Error("You're offline. Kitchen AI needs a connection.");
    if (userKey && cfg.provider !== "grok" && !needsServerUrlFetch) return await callDirect(cfg, payload, onDelta, ctrl);
    throw new Error(cfg.provider === "grok"
      ? "Couldn't reach Grok through the app server. Open the live Vercel site (Grok blocks direct browser calls from local files)."
      : "Couldn't reach Kitchen AI. Check your connection and try again.");
  }
}

/* ---------- AI Chat Sheet UI ---------- */
function formatAIHtml(txt) {
  const lines = esc(String(txt || "")).split(/\n/);
  let out = "", inList = false;
  for (const raw of lines) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    if (/^\s*[-•*]\s+/.test(line)) {
      if (!inList) { out += "<ul>"; inList = true; }
      out += "<li>" + line.replace(/^\s*[-•*]\s+/, "") + "</li>";
    } else {
      if (inList) { out += "</ul>"; inList = false; }
      if (line.trim()) out += "<p>" + line + "</p>";
    }
  }
  if (inList) out += "</ul>";
  return out || "<p></p>";
}

function buildAIContext() {
  const ctx = {};
  if ((view === "detail" || view === "cook") && cur) {
    const A = amounts(cur), SA = stepAmts(cur, A);
    const plain = (c) => c.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\{(\d{4})\}/g, (_, id) => (SA[id] ? (SA[id].amt ? SA[id].amt + " " : "") + SA[id].name : ""));
    ctx.recipe = {
      title: cur.title, kind: cur.kind, time: cur.time, base: cur.base, serv, desc: cur.desc,
      ings: cur.ings.map(([id]) => (A[id].amt ? A[id].amt + " " : "") + A[id].name),
      steps: cur.steps.map(([t, c]) => `${t}: ${plain(c)}`),
      notes: cur.notes || []
    };
  }
  if (have && have.size) {
    ctx.pantryCount = have.size;
    ctx.pantrySample = [...have].slice(0, 35);
    if (typeof urgentPerishables === "function") {
      const urg = urgentPerishables();
      if (urg.length) ctx.useSoon = urg.map((u) => `${u.custom ? u.name : nice(u.k)} (${u.label})`);
    }
  }
  return ctx;
}

async function fetchProviderModels(prov, apiKey) {
  if (!apiKey) return [];
  if (prov === "gemini") {
    const r = await fetchAITimeout(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, { method: "GET" }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error?.message || `Key check failed (HTTP ${r.status})`);
    const list = Array.isArray(data.models) ? data.models : [];
    return list
      .filter((m) => m && Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => [String(m.name || "").replace(/^models\//, ""), String(m.displayName || m.name || "").replace(/^models\//, "")])
      .filter(([id]) => /^gemini-/i.test(id) && !/embedding|imagen|veo|tts|live|aqa/i.test(id));
  }
  if (prov === "openai") {
    const r = await fetchAITimeout("https://api.openai.com/v1/models", { method: "GET", headers: { "Authorization": "Bearer " + apiKey } }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error?.message || `OpenAI key check failed (HTTP ${r.status})`);
    return (Array.isArray(data.data) ? data.data : [])
      .map((m) => String(m && m.id || ""))
      .filter((id) => /^(?:gpt-|o[134]-|chatgpt-)/i.test(id) && !/audio|realtime|transcribe|tts|whisper|embed|image|dall|moderation|search/i.test(id))
      .map((id) => [id, id]);
  }
  if (prov === "anthropic") {
    const r = await fetchAITimeout("https://api.anthropic.com/v1/models", {
      method: "GET",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }
    }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error?.message || `Claude key check failed (HTTP ${r.status})`);
    return (Array.isArray(data.data) ? data.data : [])
      .map((m) => [String(m && m.id || ""), String(m && (m.display_name || m.id) || "")])
      .filter(([id]) => /^claude-/i.test(id));
  }
  if (prov === "grok") {
    const r = await fetchAITimeout("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-ai-key": apiKey },
      body: JSON.stringify({ action: "models", provider: "grok" })
    }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `Grok key check failed (HTTP ${r.status})`);
    return Array.isArray(data.models) ? data.models : [];
  }
  return [];
}

function modelLabel(prov, id) {
  const P = AI_PROVIDERS[prov];
  if (!P) return id;
  const hit = [...(P.models || []), ...(aiLiveModels[prov] || [])].find(([m]) => m === id);
  return hit ? hit[1].replace(/\s*\(.*\)$/, "") : id;
}

function renderProviderTabs(activeProv) {
  const el = document.getElementById("ai-provs");
  if (!el) return;
  const c = getAICfg();
  el.innerHTML = Object.entries(AI_PROVIDERS).map(([id, P]) => {
    const saved = id === "custom" ? (!!c.baseUrl && !!c.models.custom) : !!c.keys[id];
    return `<button class="pchip" type="button" data-aiprov="${esc(id)}" aria-pressed="${activeProv === id}">${esc(P.tab || P.name)}${saved ? " ✓" : ""}</button>`;
  }).join("");
}

function fillModelOptions(prov, selectedModel) {
  const P = AI_PROVIDERS[prov] || AI_PROVIDERS.gemini;
  renderProviderTabs(prov);
  const sel = document.getElementById("ai-model"), custIn = document.getElementById("ai-model-custom"), baseIn = document.getElementById("ai-base-url");
  const keyIn = document.getElementById("ai-key-in"), hint = document.getElementById("ai-key-hint"), quick = document.getElementById("ai-quick");
  const getLink = document.getElementById("ai-get-key");
  if (baseIn) baseIn.hidden = prov !== "custom";
  if (keyIn) keyIn.placeholder = P.placeholder;
  if (hint) hint.innerHTML = P.hint;
  if (getLink) {
    getLink.hidden = !P.keyUrl;
    if (P.keyUrl) { getLink.href = P.keyUrl; getLink.textContent = P.keyLabel; }
  }
  const active = selectedModel || P.def;
  if (quick) {
    const q = P.quick || [];
    quick.hidden = !q.length;
    quick.innerHTML = q.map(([id, lbl]) => `<button class="pchip" type="button" data-aimodel="${esc(id)}" aria-pressed="${active === id}">${esc(lbl)}</button>`).join("");
  }
  if (!sel || !custIn) return;
  if (prov === "custom") {
    sel.hidden = true;
    custIn.hidden = false;
    if (document.activeElement !== custIn) custIn.value = selectedModel || "";
    return;
  }
  const merged = [...P.models];
  const live = aiLiveModels[prov] || [];
  if (live.length) {
    for (const [id, lbl] of live) if (!merged.some(([x]) => x === id)) merged.push([id, lbl + " (on your key)"]);
  }
  sel.hidden = false;
  sel.innerHTML = merged.map(([id, lbl]) => `<option value="${esc(id)}">${esc(lbl)}</option>`).join("") + `<option value="__custom">Custom model…</option>`;
  const isPreset = merged.some(([id]) => id === active);
  if (!selectedModel || isPreset) {
    sel.value = active;
    custIn.hidden = true;
  } else {
    sel.value = "__custom";
    custIn.hidden = false;
    if (document.activeElement !== custIn) custIn.value = selectedModel;
  }
}

function syncKeyBox(keepOpen) {
  const c = getAICfg(), P = AI_PROVIDERS[c.provider] || AI_PROVIDERS.gemini;
  const userKey = getUserKey(c.provider), ready = hasConfiguredAI();
  const niceModel = modelLabel(c.provider, c.model || P.def);
  const statusTxt = c.provider === "custom"
    ? (ready ? `✓ Using ${c.model} via custom endpoint` : "Enter a Base URL and model name below")
    : userKey
      ? `✓ Connected · ${P.name} · ${niceModel}`
      : (c.provider === "gemini" && aiServerReady ? "✓ Built-in free Gemini ready — or pick Gemini, Grok, Claude, or OpenAI" : `Connect your ${P.name} API key below`);
  document.querySelectorAll(".ai-key-status").forEach((el) => { el.textContent = statusTxt; });
  const cfg = document.getElementById("ai-key-box");
  if (cfg && !keepOpen) cfg.hidden = ready;
  const provSel = document.getElementById("ai-prov");
  if (provSel && document.activeElement !== provSel) provSel.value = c.provider;
  fillModelOptions(c.provider, c.model);
  const baseIn = document.getElementById("ai-base-url");
  if (baseIn && document.activeElement !== baseIn) baseIn.value = c.baseUrl || "";
  const inp = document.getElementById("ai-key-in");
  if (inp && document.activeElement !== inp) inp.value = userKey;
  const clearBtn = document.getElementById("ai-key-clr");
  if (clearBtn) clearBtn.hidden = !userKey && c.provider !== "custom";
}

function renderAIChat() {
  const log = document.getElementById("ai-log"), sug = document.getElementById("ai-sugs");
  if (!log) return;
  const onRec = (view === "detail" || view === "cook") && cur;
  const actCnt = (typeof activeAllergens === "function" ? activeAllergens().length : 0) + (typeof customAllergens === "function" ? customAllergens().length : 0);
  const profTxt = actCnt ? `knows your ${actCnt} active allergen${actCnt === 1 ? "" : "s"}` : "no allergens set (general cooking mode)";
  const c = getAICfg(), P = AI_PROVIDERS[c.provider] || AI_PROVIDERS.gemini;
  const modelTag = (getUserKey(c.provider) || c.provider === "custom") && c.model ? ` · ${P.name} (${c.model})` : "";
  document.getElementById("ai-title").textContent = onRec ? "Ask about this recipe" : "Kitchen AI";
  document.getElementById("ai-sub").textContent = onRec
    ? `${cur.title} · ${profTxt}${modelTag}`
    : `Ask about safe ingredient swaps, labels, or meal ideas · ${profTxt}${modelTag}`;

  const prompts = onRec
    ? ["Safe swap for an ingredient", "Can I make this in an air fryer?", "How do I make this lighter or higher protein?", "Can I prep this ahead?"]
    : ["Is an ingredient safe for my allergies?", "Quick 30-min dinner idea", "Safe store-bought sauce tips", "Allergy-friendly baking swap"];
  sug.hidden = aiChat.length > 0;
  sug.innerHTML = prompts.map((p) => `<button class="pchip" type="button" data-aisug="${esc(p)}">${esc(p)}</button>`).join("");

  if (!aiChat.length) {
    log.innerHTML = `<div class="ai-empty"><p>Ask anything about ${onRec ? `<b>${esc(cur.title)}</b>` : "cooking safely for your allergy profile"} — swaps, air-fryer timing, label checks, or adjustments.</p></div>`;
  } else {
    const waiting = aiBusy && !aiChat[aiChat.length - 1]?.streaming;
    log.innerHTML = aiChat.map((m, i) => {
      if (m.role === "user") return `<div class="ai-msg me"><p>${esc(m.text)}</p></div>`;
      const acts = m.err ? `<div class="ai-msg-acts">${m.retryQ ? `<button class="pchip" type="button" data-airetry="${i}">↻ Try again</button>` : ""}<button class="pchip" type="button" data-aisettings="1">⚙️ Switch model / AI</button></div>` : "";
      return `<div class="ai-msg bot">${formatAIHtml(m.text)}${acts}</div>`;
    }).join("") +
      (waiting ? `<div class="ai-msg bot typing"><p>Thinking…${aiWaitSec >= 3 ? ` (${aiWaitSec}s)` : ""}</p></div>` : "");
    log.scrollTop = log.scrollHeight;
  }
  document.getElementById("ai-clear").hidden = !aiChat.length;
  const sendBtn = document.getElementById("ai-send");
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.textContent = aiBusy ? "Stop" : "Ask";
    sendBtn.type = aiBusy ? "button" : "submit";
  }
}

async function openAIChat(prefillPrompt) {
  const key = (view === "detail" || view === "cook") && cur ? cur.id : "general";
  if (key !== aiChatKey) { aiChatKey = key; aiChat = []; }
  document.getElementById("ai-bg").hidden = false;
  document.getElementById("ai-sheet").hidden = false;
  renderAIChat();
  await checkAIServer();
  syncKeyBox();
  if (prefillPrompt) {
    if (hasConfiguredAI()) { sendAIMessage(prefillPrompt); return; }
    const inp = document.getElementById("ai-q");
    if (inp) inp.value = prefillPrompt;
  }
  const inp = document.getElementById("ai-q");
  if (inp) setTimeout(() => inp.focus(), 60);
}

function stopAIRequest() {
  if (aiAbortCtrl) { try { aiAbortCtrl.abort(); } catch (e) {} aiAbortCtrl = null; }
}

function closeAIChat() {
  document.getElementById("ai-bg").hidden = true;
  document.getElementById("ai-sheet").hidden = true;
}

async function sendAIMessage(text, isRetry = false) {
  const q = String(text || "").trim();
  if (!q || aiBusy) return;
  await checkAIServer();
  if (!hasConfiguredAI()) {
    document.getElementById("ai-key-box").hidden = false;
    toast("Set up your AI model & key first");
    return;
  }
  const chat = aiChat; // the answer belongs to this recipe, even if another one is open by the time it arrives
  if (!isRetry) chat.push({ role: "user", text: q });
  const reqMsgs = chat.filter((m) => !m.err && !m.streaming).map((m) => ({ role: m.role, text: m.text }));
  aiBusy = true;
  aiWaitSec = 0;
  aiAbortCtrl = typeof AbortController === "function" ? new AbortController() : null;
  if (aiWaitTimer) clearInterval(aiWaitTimer);
  aiWaitTimer = setInterval(() => {
    aiWaitSec++;
    if (aiBusy && !chat[chat.length - 1]?.streaming) renderAIChat();
  }, 1000);
  renderAIChat();
  let streamMsg = null;
  try {
    const res = await callAI({ action: "chat", messages: reqMsgs, context: buildAIContext() }, (delta, full) => {
      if (!streamMsg) {
        streamMsg = { role: "assistant", text: full, streaming: true };
        chat.push(streamMsg);
      } else {
        streamMsg.text = full;
      }
      renderAIChat();
    }, aiAbortCtrl);
    if (streamMsg) {
      streamMsg.text = res.text || streamMsg.text;
      delete streamMsg.streaming;
    } else {
      chat.push({ role: "assistant", text: res.text });
    }
  } catch (e) {
    if (streamMsg) delete streamMsg.streaming;
    if (e.aborted) {
      if (!streamMsg) chat.push({ role: "assistant", text: "Stopped.", err: true, retryQ: q });
    } else {
      if (e.needsKey) document.getElementById("ai-key-box").hidden = false;
      chat.push({ role: "assistant", text: "⚠️ " + (e.message || "Could not reach Kitchen AI right now."), err: true, retryQ: q, isTimeout: !!e.isTimeout });
    }
  } finally {
    aiBusy = false;
    aiAbortCtrl = null;
    if (aiWaitTimer) { clearInterval(aiWaitTimer); aiWaitTimer = 0; }
    renderAIChat();
  }
}

/* ---------- Add / Import & Auto-Adapt Recipe Sheet ---------- */
const UNIT_RE = /^(tbsp|tablespoons?|tsp|teaspoons?|cups?|lb|lbs|pounds?|oz|ounces?|fl oz|cloves?|cans?|bunch(?:es)?|sprigs?|stalks?|slices?|pinch(?:es)?|dash(?:es)?|packets?|sticks?|heads?|ears?|pints?|quarts?|gallons?|ml|l|g|kg)\b\.?\s*/i;
const FRAC_MAP = { "⅛": "1/8", "¼": "1/4", "⅓": "1/3", "⅜": "3/8", "½": "1/2", "⅝": "5/8", "⅔": "2/3", "¾": "3/4", "⅞": "7/8", "⅙": "1/6", "⅚": "5/6", "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5" };
const FRACS = Object.keys(FRAC_MAP).join("");
const HEAD_RE = new RegExp("^(?:[\\d\\s.,/⁄–—" + FRACS + "-]|(?:to|or)\\s+(?=[\\d" + FRACS + "]))+", "i"); // the amount at the start of a line
const QTY_RE = /^(?:(\d+)[\s-]+)?(\d+)\/(\d+)(?!\d)|^(?:\d+(?:\.\d+)?|\.\d+)/; // 1 1/2, 1-1/2, 3/4, 2, 1.5

function readQty(s) {
  const m = s.match(QTY_RE);
  if (!m) return null;
  const val = m[3] ? (+m[3] ? (+m[1] || 0) + m[2] / m[3] : 0) : +m[0];
  return val > 0 ? { val, rest: s.slice(m[0].length) } : null;
}

// "1½ cups flour", "1,5 cups", "200g flour", "2-3 cloves garlic" -> amount, unit, name. A range keeps its higher end, so there's
// enough on the shopping list. No amount ("salt to taste") is marked plain, so the page doesn't say "1 salt to taste".
const ingLines = (text) => String(text || "").split(/\n/).map((l) => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
function parseIngLines(text) {
  return ingLines(text).map((line, i) => {
    const id = String(i + 1).padStart(4, "0"), head = (line.match(HEAD_RE) || [""])[0];
    const s = (head.replace(/⁄/g, "/").replace(/[–—]/g, "-").replace(/[^\d\s.,/a-z-]/gi, (c) => " " + FRAC_MAP[c])
      .replace(/^(\d{1,3}),(\d{3})(?!\d)/, "$1$2").replace(/^(\d+),(\d{1,2})(?!\d)/, "$1.$2") + line.slice(head.length)).trim();
    const a = readQty(s);
    if (!a) return [id, 1, "", line, { max: 1, plain: 1 }];
    let qty = a.val, rest = a.rest;
    const sep = rest.match(/^\s*(?:-|to\s|or\s)\s*(?=\d)/), b = sep && readQty(rest.slice(sep[0].length));
    if (b) {
      // "2 - 14 oz cans" is two cans, not 2 to 14
      const size = /^\s*(?:-\s*)?(?:oz|ounces?|g|grams?|lbs?|pounds?|ml|inch|in\b)/i.test(b.rest) && !(b.val > a.val && b.val / a.val < 2.5);
      if (size || b.val <= a.val) rest = " " + rest.slice(sep[0].length); else { qty = b.val; rest = b.rest; }
    }
    const um = rest.trim().match(UNIT_RE);
    if (!um && !/^\s/.test(rest)) return [id, 1, "", line, { max: 1, plain: 1 }]; // "7up", "2% milk", "3-inch piece of ginger"
    let unit = "";
    rest = rest.trim();
    if (um) { unit = um[1].toLowerCase().replace(/tablespoons?/, "tbsp").replace(/teaspoons?/, "tsp").replace(/cups/, "cup").replace(/pounds?|lbs/, "lb").replace(/ounces?/, "oz"); rest = rest.slice(um[0].length); }
    return [id, Math.round(qty * 1000) / 1000, unit, rest.trim() || line];
  });
}

function parseStepLines(text) {
  const lines = String(text || "").split(/\n/).map((l) => l.replace(/^\d+[.)]\s*/, "").trim()).filter(Boolean);
  return lines.map((line, i) => {
    const m = line.match(/^([^:]{2,36}):\s+(.+)$/);
    const title = m ? m[1].trim() : `Step ${i + 1}`;
    const body = m ? m[2].trim() : line;
    // the first time in the step: "25-30 minutes" starts at 25, and "1 hour 30 minutes" is 90
    const tm = body.match(/(?:\b(\d+)\s*(?:hours?|hrs?)\s*(?:and\s*)?)?\b(\d+(?:\.\d+)?)\s*(?:(?:-|–|to)\s*\d+\s*)?-?\s*min(?:ute)?s?\b/i);
    const mins = tm ? (+tm[1] || 0) * 60 + +tm[2] : 0;
    return [title, body, mins >= 1 && mins <= 240 ? Math.round(mins * 60) : 0];
  });
}

// one ingredient the way it's typed in the form. Odd amounts (1.2 kg) stay exact instead of rounding to the nearest ¼
const amtText = (x) => FR.some(([v]) => Math.abs(v - (x % 1)) < 0.005) ? fmt(x) : String(Math.round(x * 100) / 100);
const ingLine = (g) => (g[4] && g[4].plain) || (+g[1] === 1 && !g[2] && /\b(to taste|as needed|for serving)\b/i.test(g[3])) ? String(g[3] || "") : [amtText(+g[1] || 1), g[2] || "", g[3] || ""].filter(Boolean).join(" ");
const ingsToLines = (ings) => (ings || []).map(ingLine).join("\n");
function stepsToLines(steps, ings) {
  const map = Object.fromEntries((ings || []).map((g) => [g[0], ingLine(g)]));
  return (steps || []).map(([t, c]) => `${t}: ${String(c || "").replace(/\{(\d{4})\}/g, (_, id) => map[id] || "")}`).join("\n");
}
// a step that repeats an ingredient line word for word ("Heat 2 tbsp olive oil") follows the servings like our own recipes do
function linkSteps(steps, lines, ings) {
  const by = ings.map((g, i) => [lines[i], g]).filter(([, g]) => !(g[4] && g[4].plain)).sort((a, b) => b[0].length - a[0].length);
  return steps.map(([t, c, sec]) => {
    for (const [l, g] of by) c = c.replace(new RegExp("(^|[^\\w/.," + FRACS + "-])" + escapeRe(l) + "(?!\\w)", "gi"), "$1{" + g[0] + "}");
    return [t, c, sec];
  });
}

function updateAddSafetyBanner() {
  const box = document.getElementById("add-safety"), saveBtn = document.getElementById("add-save");
  if (!box) return;
  const ings = parseIngLines(document.getElementById("add-ings").value);
  if (!ings.length) { box.hidden = true; saveBtn.disabled = false; return; }
  const actCnt = (typeof activeAllergens === "function" ? activeAllergens().length : 0) + (typeof customAllergens === "function" ? customAllergens().length : 0);
  const hits = auditRecipeSafety(ings);
  // "brush with beaten egg" can hide in a step when it isn't in the ingredients. Steps also say things like "no egg needed", so this asks instead of blocking
  const inSteps = [...new Set(allergenHitsInIngs([["", 1, "", document.getElementById("add-title").value], ...parseStepLines(document.getElementById("add-steps").value).map((x) => ["", 1, "", x[0] + ". " + x[1]])]).map((h) => h.name))];
  box.hidden = false;
  if (!hits.length && inSteps.length) {
    box.className = "add-safety bad";
    box.innerHTML = `<b>⚠️ Check the title and steps.</b> The ingredients are clear, but these come up in the title or steps: <b>${esc(inSteps.join(", "))}</b>. Make sure nothing you avoid is being added.`;
    saveBtn.disabled = false;
  } else if (hits.length) {
    box.className = "add-safety bad";
    box.innerHTML = `<b>⚠️ Allergy check flagged ${hits.length} ingredient${hits.length > 1 ? "s" : ""} from your profile:</b><ul>${hits.map((h) => `<li><b>${esc(h.name)}</b> — ${esc(h.reason)}</li>`).join("")}</ul><p>Swap or edit the flagged lines above before saving (or update your profile in Allergies).</p>`;
    saveBtn.disabled = true;
  } else {
    box.className = "add-safety ok";
    box.innerHTML = actCnt
      ? `<b>✓ Allergy safety check passed</b> — clear of all ${actCnt} allergen${actCnt === 1 ? "" : "s"} in your active profile.`
      : `<b>✓ Ready to save</b> — no allergens are active in your profile.`;
    saveBtn.disabled = false;
  }
}

function fillAddForm(r, changes) {
  document.getElementById("add-title").value = r.title || "";
  document.getElementById("add-kind").value = r.kind || "dinner";
  document.getElementById("add-ico").value = r.icon || ICONS[r.id] || "🍽️";
  document.getElementById("add-time").value = r.time || "30 min";
  document.getElementById("add-base").value = r.base || 4;
  document.getElementById("add-cal").value = r.calories || (NUTRI[r.id] ? NUTRI[r.id][0] : "");
  document.getElementById("add-pro").value = r.protein || (NUTRI[r.id] ? NUTRI[r.id][1] : "");
  document.getElementById("add-desc").value = r.desc || "";
  document.getElementById("add-ings").value = ingsToLines(r.ings);
  document.getElementById("add-steps").value = stepsToLines(r.steps, r.ings);
  document.getElementById("add-notes").value = (r.notes || []).join("\n");
  const ch = document.getElementById("add-changes");
  if (changes && changes.length) {
    ch.hidden = false;
    ch.innerHTML = `<b>✨ Allergy adaptations made:</b><ul>${changes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  } else {
    ch.hidden = true;
    ch.innerHTML = "";
  }
  updateAddSafetyBanner();
}

/* closing the sheet (a tap beside it, Back, or going to AI settings for a key) keeps what was typed until it's saved */
const ADD_BOXES = ["add-url", "add-raw", "add-title", "add-kind", "add-ico", "add-time", "add-base", "add-cal", "add-pro", "add-desc", "add-ings", "add-steps", "add-notes"];
const addForm = () => ADD_BOXES.map((id) => document.getElementById(id).value);
const addDrafts = {}; // "new" or a recipe id -> the values in the form when it was closed
let addClean = "", addGen = 0; // the form as it was first filled in, and which opening of the sheet this is

async function openAddSheet(editRec, fresh) {
  addGen++;
  addEditId = editRec ? editRec.id : null;
  document.getElementById("add-sheet-title").textContent = editRec ? "Edit my recipe" : "Add a recipe";
  document.getElementById("add-import-wrap").hidden = !!editRec;
  document.getElementById("add-url").value = "";
  document.getElementById("add-raw").value = "";
  document.getElementById("add-import-msg").hidden = true;
  if (editRec) {
    fillAddForm(editRec, null);
  } else {
    fillAddForm({ kind: "dinner", icon: "🍽️", time: "30 min", base: 4, ings: [], steps: [], notes: [] }, null);
  }
  addClean = addForm().join("\n");
  const key = addEditId || "new", draft = !fresh && addDrafts[key];
  delete addDrafts[key];
  if (draft) {
    ADD_BOXES.forEach((id, i) => { document.getElementById(id).value = draft[i]; });
    updateAddSafetyBanner();
    toast("Picked up where you left off", "Start over", () => openAddSheet(editRec, true));
  }
  document.getElementById("add-bg").hidden = false;
  document.getElementById("add-sheet").hidden = false;
  await checkAIServer();
  syncKeyBox();
}

function closeAddSheet(saved) {
  addGen++;
  if (saved !== true && !document.getElementById("add-sheet").hidden && addForm().join("\n") !== addClean) addDrafts[addEditId || "new"] = addForm();
  document.getElementById("add-bg").hidden = true;
  document.getElementById("add-sheet").hidden = true;
  addEditId = null;
}

async function runImportAdapt() {
  const url = document.getElementById("add-url").value.trim();
  const rawText = document.getElementById("add-raw").value.trim();
  const msg = document.getElementById("add-import-msg"), btn = document.getElementById("add-import-btn");
  if (!url && !rawText) {
    msg.hidden = false; msg.textContent = "Paste a recipe link or recipe text first."; return;
  }
  await checkAIServer();
  if (!hasConfiguredAI()) {
    msg.hidden = false; msg.innerHTML = `Add an AI API key first: <button class="linkbtn" type="button" id="add-open-key">Open AI settings</button>`;
    return;
  }
  const gen = addGen; // if the sheet is closed or reused meanwhile, the answer must not land in another recipe's form
  btn.disabled = true; btn.textContent = "Adapting safely…";
  msg.hidden = false; msg.textContent = "Reading recipe and checking every ingredient against your allergy profile…";
  try {
    const res = await callAI({ action: "import", url, rawText });
    const rec = res.recipe;
    if (gen !== addGen) return;
    if (!rec || !rec.title) throw new Error("Could not extract a recipe from that input.");
    fillAddForm(rec, rec.changes || []);
    msg.hidden = false; msg.textContent = "✓ Adapted! Review the ingredients & steps below, then tap Save recipe.";
    document.getElementById("add-title").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
  } catch (e) {
    if (gen !== addGen) return;
    msg.hidden = false;
    msg.textContent = "⚠️ " + (e.message || "Could not adapt that recipe.");
    if (e.needPaste) document.getElementById("add-raw").focus();
  } finally {
    btn.disabled = false; btn.textContent = "✨ Adapt safely with AI";
  }
}

// the first whole emoji: some, like 👨‍🍳, are several characters long and turn to � when cut
function oneEmoji(s) {
  s = String(s || "").trim();
  try { return [...new Intl.Segmenter().segment(s)].map((x) => x.segment)[0] || ""; } catch (e) { return [...s].slice(0, 7).join(""); }
}

function saveAddForm() {
  const title = document.getElementById("add-title").value.trim();
  const ings = parseIngLines(document.getElementById("add-ings").value);
  const steps = linkSteps(parseStepLines(document.getElementById("add-steps").value), ingLines(document.getElementById("add-ings").value), ings);
  if (!title) { toast("Give the recipe a title first"); document.getElementById("add-title").focus(); return; }
  if (!ings.length) { toast("Add at least one ingredient"); document.getElementById("add-ings").focus(); return; }
  if (!steps.length) { toast("Add at least one step"); document.getElementById("add-steps").focus(); return; }
  const hits = auditRecipeSafety(ings);
  if (hits.length) { updateAddSafetyBanner(); toast("Fix flagged allergy ingredients first"); return; }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "recipe";
  const id = addEditId || ("my-" + slug + "-" + Date.now().toString(36).slice(-4));
  const base = Math.max(1, Math.round(+document.getElementById("add-base").value) || 4);
  const obj = {
    id,
    kind: document.getElementById("add-kind").value || "dinner",
    title,
    icon: oneEmoji(document.getElementById("add-ico").value) || "🍽️",
    time: document.getElementById("add-time").value.trim() || "30 min",
    base,
    yield: `${base} serving${base === 1 ? "" : "s"}`,
    calories: Math.max(0, Math.round(+document.getElementById("add-cal").value) || 0),
    protein: Math.max(0, Math.round(+document.getElementById("add-pro").value) || 0),
    servNote: "1 serving",
    desc: document.getElementById("add-desc").value.trim(),
    ings,
    steps,
    notes: document.getElementById("add-notes").value.split(/\n/).map((x) => x.trim()).filter(Boolean)
  };
  const i = customRecipes.findIndex((x) => x.id === id), before = customRecipes.slice();
  if (i >= 0) customRecipes[i] = obj; else customRecipes.unshift(obj);
  if (!saveCustomRecipes()) {
    customRecipes = before;
    toast("There's no room left to save this on your phone. Remove a photo from a recipe, then try again.", "OK", () => {});
    return;
  }
  registerCustom(obj);
  updateHomeEyebrow();
  closeAddSheet(true);
  delete document.getElementById("d-mynote").dataset.rid; // so the page redraws this recipe's notes and tips after an edit
  open(id);
  toast(i >= 0 ? "Updated " + title : "Saved " + title + " to your recipe box");
}

/* ---------- Custom Kitchen Timer in Cook Mode (#4) ---------- */
function cookPop(on) {
  document.getElementById("c-timer-pop").hidden = !on;
  document.getElementById("c-timer-btn").setAttribute("aria-expanded", String(on));
}
function startCustomTimer(mins, label) {
  const sec = Math.max(15, Math.round(Number(mins) * 60));
  if (!sec || isNaN(sec)) return;
  const key = "custom_" + Date.now().toString(36);
  const name = (label || "").trim() || `${mins} min timer`;
  timers[key] = { left: sec, total: sec, running: true, ringing: false, end: Date.now() + sec * 1000, rid: "__custom__", step: name, custom: true, label: name };
  keepAwake();
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); } catch (e) {}
  cooked();
  renderTbar();
  cookPop(false);
  toast(`Started ${name} (${clock(sec)})`);
}

async function adaptCurrentRecipe() {
  if (!cur) return;
  const r = cur, A = amounts(r), SA = stepAmts(r, A);
  const plain = (c) => c.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\{(\d{4})\}/g, (_, id) => (SA[id] ? (SA[id].amt ? SA[id].amt + " " : "") + SA[id].name : ""));
  const raw = [
    `Title: ${r.title}`,
    `Yield: ${r.yield} (serves ${r.base}) | Time: ${r.time}`,
    r.desc ? `Description: ${r.desc}` : "",
    "Ingredients:",
    ...r.ings.map(([id]) => "- " + (A[id].amt ? A[id].amt + " " : "") + A[id].name),
    "Steps:",
    ...r.steps.map(([t, c], i) => `${i + 1}. ${t}: ${plain(c)}`),
    ...(r.notes && r.notes.length ? ["Notes:", ...r.notes.map((x) => "- " + x)] : [])
  ].filter(Boolean).join("\n");

  await openAddSheet(null, true);
  document.getElementById("add-sheet-title").textContent = "Adapt for my allergies";
  document.getElementById("add-raw").value = raw;
  await checkAIServer();
  if (hasConfiguredAI()) {
    runImportAdapt();
  } else {
    const msg = document.getElementById("add-import-msg");
    msg.hidden = false;
    msg.innerHTML = `Recipe loaded below! Add an AI key in settings to auto-rewrite it for your allergies: <button class="linkbtn" type="button" id="add-open-key">Open AI settings</button>`;
  }
}

/* ---------- Event Wiring ---------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "d-ai" || b.id === "home-ai" || b.id === "g-ai") openAIChat();
  else if (b.id === "d-apwarn-ai") openAIChat("How can I swap the allergens in this recipe to fit my allergy profile?");
  else if (b.id === "d-apwarn-adapt") adaptCurrentRecipe();
  else if (b.id === "d-apwarn-swaps") { showAllergySwaps = !showAllergySwaps; renderDetail(); }
  else if (b.id === "wstrip-close") dismissWelcome();
  else if (b.id === "ai-close") closeAIChat();
  else if (b.id === "ai-clear") { stopAIRequest(); aiChat = []; renderAIChat(); }
  else if (b.id === "ai-send" && aiBusy) { stopAIRequest(); }
  else if (b.dataset.airetry) {
    const idx = Number(b.dataset.airetry), m = aiChat[idx];
    if (m && m.retryQ) {
      const q = m.retryQ;
      aiChat.splice(idx, 1);
      sendAIMessage(q, true);
    }
  }
  else if (b.dataset.aisettings) {
    const bx = document.getElementById("ai-key-box");
    if (bx) { bx.hidden = false; syncKeyBox(true); }
  }
  else if (b.dataset.aiprov) {
    const prov = b.dataset.aiprov;
    if (!Object.prototype.hasOwnProperty.call(AI_PROVIDERS, prov)) return;
    const c = getAICfg();
    const provSel = document.getElementById("ai-prov");
    if (provSel) provSel.value = prov;
    const hasSaved = prov === "custom" ? (!!c.baseUrl && !!c.models.custom) : !!c.keys[prov];
    if (hasSaved || (prov === "gemini" && aiServerReady)) {
      saveAICfg({ provider: prov, model: c.models[prov] || AI_PROVIDERS[prov].def });
      syncKeyBox(true); renderAIChat();
      toast(`Switched to ${AI_PROVIDERS[prov].name}`);
    } else {
      fillModelOptions(prov, c.models[prov] || AI_PROVIDERS[prov].def || "");
      const keyIn = document.getElementById("ai-key-in"); if (keyIn) { keyIn.value = c.keys[prov] || ""; keyIn.focus(); }
      const clr = document.getElementById("ai-key-clr"); if (clr) clr.hidden = !c.keys[prov] && prov !== "custom";
    }
  }
  else if (b.dataset.aimodel) {
    const id = b.dataset.aimodel, prov = document.getElementById("ai-prov")?.value || "gemini";
    const keyVal = document.getElementById("ai-key-in")?.value.trim();
    const patch = { provider: prov, model: id };
    if (keyVal) patch.keys = { [prov]: keyVal };
    saveAICfg(patch);
    syncKeyBox(true); renderAIChat();
    toast(`Switched to ${modelLabel(prov, id)}`);
  }
  else if (b.id === "ai-key-toggle") { const bx = document.getElementById("ai-key-box"); bx.hidden = !bx.hidden; if (!bx.hidden) { syncKeyBox(true); document.getElementById("ai-key-in").focus(); } }
  else if (b.id === "ai-key-save") {
    const prov = document.getElementById("ai-prov")?.value || "gemini";
    const selVal = document.getElementById("ai-model")?.value || "";
    const custModel = document.getElementById("ai-model-custom")?.value.trim() || "";
    const model = prov === "custom" || selVal === "__custom" ? custModel : selVal;
    const baseUrl = document.getElementById("ai-base-url")?.value.trim() || "";
    const val = document.getElementById("ai-key-in").value.trim();
    if (prov === "custom" && (!baseUrl || !/^https?:\/\//i.test(baseUrl))) { toast("Enter a valid http:// or https:// Base URL"); return; }
    if ((prov === "custom" || selVal === "__custom") && !model) { toast("Enter a model ID first"); return; }
    const picked = model || AI_PROVIDERS[prov].def;
    saveAICfg({ provider: prov, model: picked, baseUrl, keys: { [prov]: val } });
    if (prov !== "custom" && val) {
      b.disabled = true; b.textContent = "Checking…";
      fetchProviderModels(prov, val).then((live) => {
        aiLiveModels[prov] = live;
        let activeModel = picked, switched = false;
        if (live.length && !live.some(([id]) => id === activeModel)) {
          const pref = AI_PROVIDERS[prov].pref || [];
          const best = pref.find((id) => live.some(([m]) => m === id)) || live[0][0];
          activeModel = best; switched = true;
          saveAICfg({ provider: prov, model: best, keys: { [prov]: val } });
        }
        syncKeyBox(); renderAIChat();
        toast(switched
          ? `✓ ${AI_PROVIDERS[prov].name} verified · switched to ${modelLabel(prov, activeModel)} (available on your key)`
          : `✓ ${AI_PROVIDERS[prov].name} verified · ${modelLabel(prov, activeModel)} ready (${live.length} models found)`);
      }).catch((err) => {
        syncKeyBox(true); renderAIChat();
        toast(`Saved, but key check said: ${err.message || "check your key"}`, "OK", () => {});
      }).finally(() => { b.disabled = false; b.textContent = "Save"; });
      return;
    }
    syncKeyBox(); renderAIChat();
    toast(val || prov === "custom" ? `Saved ${modelLabel(prov, picked)} on this device` : "Saved AI settings");
  }
  else if (b.id === "ai-key-clr") {
    const prov = document.getElementById("ai-prov")?.value || getAICfg().provider;
    saveAICfg({ provider: "gemini", model: AI_PROVIDERS.gemini.def, baseUrl: prov === "custom" ? "" : undefined, keys: { [prov]: "" } });
    syncKeyBox(true); renderAIChat();
    toast("Cleared saved API key");
  }
  else if (b.dataset.aisug) { sendAIMessage(b.dataset.aisug); }
  else if (b.id === "home-add" || b.id === "add-open-btn") openAddSheet(null);
  else if (b.id === "add-close") closeAddSheet();
  else if (b.id === "add-import-btn") runImportAdapt();
  else if (b.id === "add-open-key") { closeAddSheet(); openAIChat().then(() => { document.getElementById("ai-key-box").hidden = false; }); }
  else if (b.id === "add-save") saveAddForm();
  else if (b.id === "d-edit-custom" && cur && cur.custom) { openAddSheet(customRecipes.find((x) => x.id === cur.id) || cur); }
  else if (b.id === "d-del-custom" && cur && cur.custom) { deleteCustomRecipe(cur.id); }
  else if (b.id === "c-timer-btn") {
    cookPop(document.getElementById("c-timer-pop").hidden);
  }
  else if (b.dataset.ctmin) { startCustomTimer(Number(b.dataset.ctmin), document.getElementById("c-ct-lbl")?.value); }
  else if (b.id === "c-ct-go") {
    const m = parseFloat(document.getElementById("c-ct-min").value);
    if (!m || m <= 0) { toast("Enter minutes for the timer"); return; }
    startCustomTimer(m, document.getElementById("c-ct-lbl").value);
    document.getElementById("c-ct-min").value = "";
    document.getElementById("c-ct-lbl").value = "";
  }
});

document.addEventListener("submit", (e) => {
  if (e.target.id === "ai-form") {
    e.preventDefault();
    const inp = document.getElementById("ai-q"), txt = inp.value.trim();
    if (!txt) return;
    inp.value = "";
    sendAIMessage(txt);
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "ai-prov") {
    const prov = e.target.value, c = getAICfg();
    fillModelOptions(prov, c.models[prov] || AI_PROVIDERS[prov]?.def || "");
    const keyIn = document.getElementById("ai-key-in"); if (keyIn) keyIn.value = c.keys[prov] || "";
    const clr = document.getElementById("ai-key-clr"); if (clr) clr.hidden = !c.keys[prov] && prov !== "custom";
  } else if (e.target.id === "ai-model") {
    const cust = document.getElementById("ai-model-custom");
    if (cust) { cust.hidden = e.target.value !== "__custom"; if (!cust.hidden) cust.focus(); }
  }
});

document.addEventListener("input", (e) => {
  if (["add-ings", "add-steps", "add-title"].includes(e.target.id)) updateAddSafetyBanner();
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!document.getElementById("ai-sheet").hidden) { e.stopPropagation(); closeAIChat(); }
  else if (!document.getElementById("add-sheet").hidden) { e.stopPropagation(); closeAddSheet(); }
  else if (!document.getElementById("decide-sheet").hidden) { e.stopPropagation(); closeDecider(); }
}, true);

["ai-bg", "add-bg", "decide-bg"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", () => { if (id === "ai-bg") closeAIChat(); else if (id === "add-bg") closeAddSheet(); else closeDecider(); });
});
