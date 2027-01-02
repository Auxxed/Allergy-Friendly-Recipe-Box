/* Vercel Serverless Function for Our Recipe Box:
   - GET  /api/gemini  -> { configured: boolean, model: string }
   - POST /api/gemini  -> action: "chat" (kitchen Q&A) | "import" (fetch URL / adapt pasted recipe safely)
   Zero npm dependencies: uses Node 20/22 global fetch().
   Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables for free zero-setup AI for visitors. */

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-2.0-flash";
const MAX_HTML_BYTES = 500000;
const AI_TIMEOUT_MS = 55000;
const MODEL_RE = /^[a-zA-Z0-9._:/-]{2,80}$/;
const RATE = new Map(); // ip -> { n, reset }

const DEFAULT_SAFETY_PROMPT = `You are the Kitchen Assistant for "Our Recipe Box", a customizable allergy-safe home cookbook.

ABSOLUTE FOOD SAFETY RULES (NEVER VIOLATE THESE):
Avoid ALL of these active allergens:
1. EGGS (no whole eggs, egg whites, yolks, mayonnaise, aioli, meringue, egg wash, egg noodles, brioche/challah). Safe swaps: egg-free mayo, buttermilk/yogurt, cooked applesauce, cornstarch/baking powder in baking, milk wash.
2. PEAS (no green peas, split peas, snow/snap peas, pea protein, pea starch). Note: regular beans (black, kidney, pinto, navy) ARE fine.
3. COCONUT (no coconut oil, coconut milk/cream, coconut aminos, shredded coconut, MCT oil). Safe swaps: heavy cream, evaporated milk, butter, olive/canola oil.
4. PEANUTS & ALL TREE NUTS (no peanut butter, almond/cashew/walnut/pecan/pistachio/hazelnut/macadamia/pine nuts, pesto with pine nuts, Nutella, almond milk/flour).
5. SUNFLOWER (no sunflower oil, sunflower seeds, sunflower butter, sunflower lecithin). Use olive oil, canola oil, or real butter.
6. SESAME (no sesame oil, sesame seeds, tahini, halva, furikake, hummus). Always specify "soy sauce, sesame-free" when using soy sauce.
7. ALL FISH (no salmon, tuna, cod, bass, anchovies, fish sauce, traditional Worcestershire with anchovies). Use anchovy-free Worcestershire or sesame-free soy sauce + cider vinegar.
8. BERRIES OF ANY KIND (no strawberries, blueberries, raspberries, blackberries, cranberries, acai). Use citrus, mango, pineapple, banana, or cooked peeled apples instead.
9. SHELLFISH (no shrimp, crab, lobster, clams, mussels, oysters, scallops, squid).
10. RAW APPLES, PEARS, PEACHES & CHERRIES (birch pollen cross-reaction): ONLY safe when peeled and thoroughly cooked/baked/canned. Never raw!
11. NO FRESH CILANTRO (not even as garnish). Use fresh parsley, green onions, or omit.

DOUBLE-CHECK ITEMS (flag clearly if used and offer a safe alternative):
- Mustard / Dijon / mustard seed, allspice, lentils, chickpeas, raisins.

STORE-BOUGHT LABEL WARNINGS:
- Always name the safe version for risky store-bought items (e.g., "egg-free mayo", "soy sauce, sesame-free", "egg-free pasta", "olive or canola oil", "real butter").`;

function buildSafetyPrompt(allergies) {
  if (!allergies || typeof allergies !== "object") return DEFAULT_SAFETY_PROMPT;
  const active = Array.isArray(allergies.active) ? allergies.active.filter((a) => a && a.name).slice(0, 30) : [];
  const custom = Array.isArray(allergies.custom) ? allergies.custom.map((x) => String(x || "").trim().slice(0, 50)).filter(Boolean).slice(0, 25) : [];
  if (!active.length && !custom.length) {
    return `You are the Kitchen Assistant for "Our Recipe Box", a home cookbook.
The user currently has NO active food allergies selected in their profile, so help warmly and practically with any ingredients, techniques, swaps, or meal ideas without restricting ingredients.`;
  }
  const lines = [
    `You are the Kitchen Assistant for "Our Recipe Box", a customizable allergy-safe home cookbook.`,
    ``,
    `ABSOLUTE FOOD SAFETY RULES (NEVER VIOLATE THESE):`,
    `The user's active allergy profile MUST NEVER include:`
  ];
  active.forEach((a, i) => lines.push(`${i + 1}. ${String(a.aiRule || a.name).slice(0, 320)}`));
  if (custom.length) {
    lines.push(`CUSTOM INGREDIENTS TO STRICTLY AVOID: ${custom.join(", ")}.`);
  }
  lines.push(``);
  lines.push(`STORE-BOUGHT LABEL WARNINGS:`);
  lines.push(`- When suggesting store-bought items (sauces, breads, broths, dressings, pasta, spreads), name the safe version matching the user's active allergies and remind them to check labels.`);
  return lines.join("\n");
}

function _isPrivateIPv4(h) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (!m) return false;
  const a = +m[1], b = +m[2], c = +m[3], d = +m[4];
  if (a > 255 || b > 255 || c > 255 || d > 255) return true;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateHost(host) {
  const h = String(host || "").toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!h || h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^\d+$/.test(h) || /^0x[0-9a-f]+$/.test(h)) return true; // integer / hex IPv4 shorthand
  if (_isPrivateIPv4(h)) return true;
  // IPv4-mapped IPv6: ::ffff:a.b.c.d or URL-normalized ::ffff:xxxx:yyyy
  const mappedDec = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(h);
  if (mappedDec) return _isPrivateIPv4(mappedDec[1]);
  const mappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16), lo = parseInt(mappedHex[2], 16);
    return _isPrivateIPv4(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
  }
  if (h === "::" || h === "::1" || /^0{0,4}(:0{0,4})*:0{0,3}[01]$/.test(h)) return true;
  if (/^(fc|fd|fe[89ab])[0-9a-f]{0,2}:/.test(h)) return true;
  return false;
}

function checkRate(ip) {
  const now = Date.now(), slot = RATE.get(ip);
  if (RATE.size > 500) {
    for (const [k, v] of RATE) if (now > v.reset) RATE.delete(k);
  }
  if (!slot || now > slot.reset) {
    RATE.set(ip, { n: 1, reset: now + 10 * 60 * 1000 });
    return true;
  }
  if (slot.n >= 30) return false;
  slot.n++;
  return true;
}

const MAX_BODY_BYTES = 512 * 1024;
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    if (req.body.length > MAX_BODY_BYTES) throw new Error("Request too large");
    return JSON.parse(req.body || "{}");
  }
  const chunks = [];
  let total = 0;
  for await (const c of req) {
    total += c.length;
    if (total > MAX_BODY_BYTES) throw new Error("Request too large");
    chunks.push(c);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function extractRecipeFromHTML(html) {
  // 1. Prefer structured JSON-LD Recipe schema (used by most recipe sites)
  const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const findRecipe = (node) => {
    if (!node || typeof node !== "object") return null;
    if (Array.isArray(node)) {
      for (const item of node) { const hit = findRecipe(item); if (hit) return hit; }
      return null;
    }
    const t = node["@type"];
    const isRec = Array.isArray(t) ? t.some((x) => /recipe/i.test(String(x))) : /recipe/i.test(String(t || ""));
    if (isRec && (node.recipeIngredient || node.recipeInstructions)) return node;
    if (node["@graph"]) return findRecipe(node["@graph"]);
    return null;
  };
  for (const m of scripts) {
    try {
      const json = JSON.parse(m[1].trim());
      const rec = findRecipe(json);
      if (rec) {
        const steps = Array.isArray(rec.recipeInstructions)
          ? rec.recipeInstructions.flatMap((s) => !s ? [] : typeof s === "string" ? [s] : Array.isArray(s.itemListElement) ? s.itemListElement.map((x) => (x && (x.text || x.name)) || "") : [s.text || s.name || ""]).filter(Boolean)
          : typeof rec.recipeInstructions === "string" ? [rec.recipeInstructions] : [];
        return {
          title: rec.name || "",
          text: [
            `Title: ${rec.name || ""}`,
            rec.description ? `Description: ${rec.description}` : "",
            rec.recipeYield ? `Yield: ${Array.isArray(rec.recipeYield) ? rec.recipeYield[0] : rec.recipeYield}` : "",
            rec.totalTime ? `Total time: ${rec.totalTime}` : "",
            rec.prepTime ? `Prep time: ${rec.prepTime}` : "",
            rec.cookTime ? `Cook time: ${rec.cookTime}` : "",
            "Ingredients:",
            ...(Array.isArray(rec.recipeIngredient) ? rec.recipeIngredient.map((x) => "- " + x) : []),
            "Instructions:",
            ...steps.map((s, i) => `${i + 1}. ${s}`)
          ].filter(Boolean).join("\n")
        };
      }
    } catch (e) {}
  }
  // 2. Fallback: strip scripts/styles/tags and take readable text
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 14000);
  return { title, text: cleaned };
}

// a public-looking name can still point at a private address, so check where it really leads
async function leadsInside(host) {
  if (isPrivateHost(host)) return true;
  const to = await require("node:dns").promises.lookup(host.replace(/^\[|\]$/g, ""), { all: true }).catch(() => []);
  return to.some((x) => isPrivateHost(x.address));
}

async function readLimitedText(r, maxBytes) {
  if (r.body && typeof r.body.getReader === "function") {
    const reader = r.body.getReader();
    const dec = new TextDecoder("utf-8", { fatal: false });
    let out = "", total = 0;
    try {
      while (total < maxBytes) {
        const { done, value } = await reader.read();
        if (done) break;
        const need = maxBytes - total;
        const slice = value.byteLength > need ? value.subarray(0, need) : value;
        total += slice.byteLength;
        out += dec.decode(slice, { stream: total < maxBytes });
        if (total >= maxBytes) { try { await reader.cancel(); } catch (e) {} break; }
      }
      out += dec.decode();
    } finally {
      try { reader.releaseLock(); } catch (e) {}
    }
    return out;
  }
  return (await r.text()).slice(0, maxBytes);
}

async function fetchRecipeURL(rawUrl) {
  let u;
  try { u = new URL(rawUrl); } catch (e) { throw new Error("Please enter a valid http:// or https:// link."); }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8500);
  try {
    let r;
    for (let hop = 0; hop <= 5; hop++) {
      if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("Only http:// and https:// recipe links are supported.");
      if (await leadsInside(u.hostname)) throw new Error("That link cannot be fetched.");
      r = await fetch(u.toString(), {
        signal: ctrl.signal,
        redirect: "manual",
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9"
        }
      });
      if (r.status >= 300 && r.status < 400) {
        const loc = r.headers.get("location");
        if (!loc || hop === 5) throw new Error("That link redirected too many times.");
        u = new URL(loc, u);
        continue;
      }
      break;
    }
    if (!r.ok) throw new Error(`That website blocked automatic reading (HTTP ${r.status}). Copy & paste the recipe text below instead!`);
    const ct = String(r.headers && typeof r.headers.get === "function" ? (r.headers.get("content-type") || "") : "").toLowerCase();
    if (ct && !/^(?:text\/|application\/(?:xhtml\+xml|xml|json))/i.test(ct)) {
      throw new Error("That link isn't a readable web page. Copy & paste the recipe text below instead!");
    }
    const html = await readLimitedText(r, MAX_HTML_BYTES);
    const out = extractRecipeFromHTML(html);
    if (!out.text || out.text.length < 80) throw new Error("Couldn't find recipe text on that page. Copy & paste the recipe text below instead!");
    return out;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("That website took too long to respond. Copy & paste the recipe text below instead!");
    if (e instanceof TypeError) throw new Error("Couldn't reach that website. Check the link, or copy & paste the recipe text below instead!");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithTimeout(url, opts, ms = AI_TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } catch (e) {
    if (e && e.name === "AbortError") {
      const err = new Error("AI took too long to respond. Please try again.");
      err.status = 504;
      throw err;
    }
    throw e;
  } finally {
    clearTimeout(timer);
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

async function callGemini(apiKey, payload, model = DEFAULT_MODEL, allowFallback = true, stripThinking = false) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const reqPayload = stripThinking && payload.generationConfig && payload.generationConfig.thinkingConfig
    ? { ...payload, generationConfig: Object.fromEntries(Object.entries(payload.generationConfig).filter(([k]) => k !== "thinkingConfig")) }
    : payload;
  const r = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reqPayload)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (!stripThinking && r.status === 400 && reqPayload.generationConfig?.thinkingConfig && /thinking/i.test(data.error?.message || "")) {
      return callGemini(apiKey, payload, model, allowFallback, true);
    }
    if (allowFallback && model === DEFAULT_MODEL && (r.status === 404 || /not found|not supported/i.test(data.error?.message || ""))) {
      return callGemini(apiKey, payload, FALLBACK_MODEL, false, stripThinking);
    }
    const msg = data.error?.message || `Gemini request failed (HTTP ${r.status})`;
    const err = new Error(msg);
    err.status = r.status;
    throw err;
  }
  const parts = data.candidates?.[0]?.content?.parts || [];
  const text = parts.filter((p) => p && !p.thought).map((p) => p.text || "").join("") || parts.map((p) => p?.text || "").join("");
  if (!text) throw new Error("Gemini returned an empty response. Please try again.");
  return text;
}

async function callGrok(apiKey, { sys, messages, json, model }) {
  const body = {
    model: model || "grok-4.3",
    messages: [
      ...(sys ? [{ role: "system", content: sys }] : []),
      ...messages.map((m) => ({ role: m.role === "assistant" || m.role === "model" ? "assistant" : "user", content: String(m.text || "").slice(0, 14000) }))
    ],
    max_tokens: json ? 2500 : 1200
  };
  if (json) body.response_format = { type: "json_object" };
  const r = await fetchWithTimeout("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.error?.message || data.error || `Grok request failed (HTTP ${r.status})`);
    err.status = r.status;
    throw err;
  }
  const text = data.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("Grok returned an empty response. Please try again.");
  return text;
}

async function fetchProviderModelsServer(provider, apiKey) {
  if (provider === "grok") {
    const r = await fetchWithTimeout("https://api.x.ai/v1/models", {
      method: "GET",
      headers: { "Authorization": "Bearer " + apiKey }
    }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { const err = new Error(data.error?.message || data.error || `Grok key check failed (HTTP ${r.status})`); err.status = r.status; throw err; }
    return (Array.isArray(data.data) ? data.data : [])
      .map((m) => String(m && m.id || ""))
      .filter((id) => /^grok/i.test(id) && !/image|video|imagine|voice|embed/i.test(id))
      .map((id) => [id, id]);
  }
  if (provider === "openai") {
    const r = await fetchWithTimeout("https://api.openai.com/v1/models", {
      method: "GET",
      headers: { "Authorization": "Bearer " + apiKey }
    }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { const err = new Error(data.error?.message || `OpenAI key check failed (HTTP ${r.status})`); err.status = r.status; throw err; }
    return (Array.isArray(data.data) ? data.data : [])
      .map((m) => String(m && m.id || ""))
      .filter((id) => /^(?:gpt-|o[134]-|chatgpt-)/i.test(id) && !/audio|realtime|transcribe|tts|whisper|embed|image|dall|moderation|search/i.test(id))
      .map((id) => [id, id]);
  }
  if (provider === "anthropic") {
    const r = await fetchWithTimeout("https://api.anthropic.com/v1/models", {
      method: "GET",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" }
    }, 12000);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { const err = new Error(data.error?.message || `Claude key check failed (HTTP ${r.status})`); err.status = r.status; throw err; }
    return (Array.isArray(data.data) ? data.data : [])
      .map((m) => [String(m && m.id || ""), String(m && (m.display_name || m.id) || "")])
      .filter(([id]) => /^claude-/i.test(id));
  }
  const r = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, { method: "GET" }, 12000);
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const err = new Error(data.error?.message || `Gemini key check failed (HTTP ${r.status})`); err.status = r.status; throw err; }
  return (Array.isArray(data.models) ? data.models : [])
    .filter((m) => m && Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
    .map((m) => [String(m.name || "").replace(/^models\//, ""), String(m.displayName || m.name || "").replace(/^models\//, "")])
    .filter(([id]) => /^gemini-/i.test(id) && !/embedding|imagen|veo|tts|live|aqa/i.test(id));
}

async function callOpenAI(apiKey, { sys, messages, json, model }) {
  const body = {
    model: model || "gpt-4.1-mini",
    messages: [
      ...(sys ? [{ role: "system", content: sys }] : []),
      ...messages.map((m) => ({ role: m.role === "assistant" || m.role === "model" ? "assistant" : "user", content: String(m.text || "").slice(0, 14000) }))
    ],
    max_completion_tokens: json ? 2500 : 900
  };
  if (json) body.response_format = { type: "json_object" };
  const r = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.error?.message || `OpenAI request failed (HTTP ${r.status})`);
    err.status = r.status;
    throw err;
  }
  const text = data.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("OpenAI returned an empty response. Please try again.");
  return text;
}

async function callAnthropic(apiKey, { sys, messages, json, model }) {
  const body = {
    model: model || "claude-sonnet-4-6",
    max_tokens: json ? 2500 : 900,
    ...(sys ? { system: sys } : {}),
    messages: messages.map((m) => ({ role: m.role === "assistant" || m.role === "model" ? "assistant" : "user", content: String(m.text || "").slice(0, 14000) }))
  };
  const r = await fetchWithTimeout("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.error?.message || `Claude request failed (HTTP ${r.status})`);
    err.status = r.status;
    throw err;
  }
  const text = Array.isArray(data.content) ? data.content.filter((b) => b && b.type === "text").map((b) => b.text || "").join("") : "";
  if (!text) throw new Error("Claude returned an empty response. Please try again.");
  return text;
}

async function callProvider(provider, apiKey, model, opts) {
  if (provider === "grok") return callGrok(apiKey, { ...opts, model });
  if (provider === "openai") return callOpenAI(apiKey, { ...opts, model });
  if (provider === "anthropic") return callAnthropic(apiKey, { ...opts, model });
  const contents = opts.messages.map((m) => ({
    role: m.role === "assistant" || m.role === "model" ? "model" : "user",
    parts: [{ text: String(m.text || "").slice(0, opts.json ? 16000 : 4000) }]
  }));
  const thinking = geminiThinkingConfig(model, opts.json);
  const payload = {
    ...(opts.sys ? { systemInstruction: { parts: [{ text: opts.sys }] } } : {}),
    contents,
    generationConfig: {
      ...(opts.json
        ? { temperature: 0.25, maxOutputTokens: 4096, responseMimeType: "application/json" }
        : { temperature: 0.4, maxOutputTokens: 2048 }),
      ...(thinking ? { thinkingConfig: thinking } : {})
    }
  };
  return callGemini(apiKey, payload, model, model === DEFAULT_MODEL);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    return res.status(200).json({ configured: !!process.env.GEMINI_API_KEY, model: DEFAULT_MODEL });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // only this site's own pages may ask, so another website can't send its visitors here to use up the key
  const from = String(req.headers.origin || "");
  if (from) {
    let host = "";
    try { host = new URL(from).host; } catch (e) {}
    if (![req.headers.host, req.headers["x-forwarded-host"]].includes(host)) return res.status(403).json({ error: "Kitchen AI only works from the recipe box itself." });
  }

  let body;
  try { body = await readBody(req); } catch (e) { return res.status(400).json({ error: "Invalid JSON body" }); }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Invalid JSON body" });

  const provider = ["gemini", "grok", "openai", "anthropic"].includes(body.provider) ? body.provider : "gemini";
  const serverKey = (process.env.GEMINI_API_KEY || "").trim();
  const userKey = String(req.headers["x-ai-key"] || req.headers["x-gemini-key"] || "").trim();
  const apiKey = userKey || (provider === "gemini" ? serverKey : ""); // your own key first; the limit below covers every use of the shared one
  if (!apiKey) {
    return res.status(400).json({ error: "No AI API key configured yet. Add your key in AI Settings.", needsKey: true });
  }

  // Only allow choosing a custom/paid model when bringing your own key; the shared server key stays on DEFAULT_MODEL.
  const reqModel = typeof body.model === "string" ? body.model.trim() : "";
  const defaultFor = provider === "grok" ? "grok-4.3" : provider === "openai" ? "gpt-6-luna" : provider === "anthropic" ? "claude-haiku-5-5" : DEFAULT_MODEL;
  const model = userKey && MODEL_RE.test(reqModel) ? reqModel : defaultFor;

  if (provider === "gemini" && serverKey && !userKey) {
    const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
    if (!checkRate(ip)) {
      return res.status(429).json({ error: "Too many AI requests right now. Please wait a few minutes or add your own API key in AI Settings." });
    }
  }

  const action = body.action || "chat";
  const safetyPrompt = buildSafetyPrompt(body.allergies);

  try {
    if (action === "models") {
      if (!userKey) return res.status(400).json({ error: "Add your API key first to list available models.", needsKey: true });
      const models = await fetchProviderModelsServer(provider, userKey);
      return res.status(200).json({ models });
    }
    if (action === "chat") {
      const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
      if (!messages.length) return res.status(400).json({ error: "Message required" });
      const ctx = body.context && typeof body.context === "object" ? body.context : {};
      let ctxBlock = "";
      if (ctx.recipe) {
        const r = ctx.recipe;
        ctxBlock = `\n\nCURRENTLY OPEN RECIPE:\nTitle: ${r.title}\nCategory: ${r.kind || ""} | Time: ${r.time || ""} | Servings shown: ${r.serv || r.base || ""}\nDescription: ${r.desc || ""}\nIngredients:\n${(r.ings || []).map((x) => "- " + x).join("\n")}\nSteps:\n${(r.steps || []).map((x, i) => `${i + 1}. ${x}`).join("\n")}${r.notes?.length ? "\nNotes:\n" + r.notes.map((x) => "- " + x).join("\n") : ""}`;
      }
      if (ctx.pantryCount) {
        ctxBlock += `\n\nUser's pantry on hand (${ctx.pantryCount} items): ${(ctx.pantrySample || []).join(", ")}`;
      }
      if (Array.isArray(ctx.useSoon) && ctx.useSoon.length) {
        ctxBlock += `\nPerishables to use soon: ${ctx.useSoon.slice(0, 20).join(", ")}`;
      }
      const sys = safetyPrompt + ctxBlock + `\n\nSTYLE:\n- Be warm, concise, practical, and kitchen-ready.\n- Use short bullet points for swaps or steps.\n- Never suggest any active allergen from the user's profile. If the user asks about an unsafe ingredient, warn clearly and suggest a safe swap immediately.\n- Remind them to check labels on store-bought sauces/breads/broths when relevant.`;

      const text = await callProvider(provider, apiKey, model, { sys, messages, json: false });
      return res.status(200).json({ text });
    }

    if (action === "import") {
      let sourceText = String(body.rawText || "").trim();
      let sourceTitle = "";
      if (body.url && String(body.url).trim()) {
        try {
          const fetched = await fetchRecipeURL(String(body.url).trim());
          sourceTitle = fetched.title || "";
          sourceText = sourceText ? fetched.text + "\n\nExtra user notes:\n" + sourceText : fetched.text;
        } catch (e) {
          if (!sourceText) return res.status(422).json({ error: e.message, needPaste: true });
        }
      }
      if (!sourceText || sourceText.length < 25) {
        return res.status(400).json({ error: "Please paste a recipe link or the recipe text." });
      }

      const importPrompt = `${safetyPrompt}

TASK:
Convert the input recipe below into a 100% safe recipe matching the user's active allergy profile above for Our Recipe Box.
- Automatically replace ANY ingredient forbidden by the user's active allergy profile with delicious, realistic, safe culinary substitutes, and update the steps to match!
- For risky store-bought items, name the safe version (e.g., "soy sauce, sesame-free", "egg-free mayo", "dairy-free butter", "gluten-free tamari", "olive or canola oil").
- Estimate realistic calories and protein (grams) per serving.
- Return STRICT JSON ONLY matching this exact schema:
{
  "title": "Clean recipe title",
  "kind": "one of: breakfast, lunch, dinner, side, snack, dessert, drink, cocktail, sauce, basic, takeout, world",
  "time": "short time like '35 min' or '1 hr 10 min'",
  "base": 4,
  "yield": "e.g. '4 servings'",
  "desc": "1-2 appetizing sentences describing the dish.",
  "icon": "single fitting food emoji like 🍝 or 🍗",
  "calories": 520,
  "protein": 34,
  "servNote": "short serving size description like '1 bowl' or '2 tacos'",
  "ings": [
    ["0001", 1, "lb", "boneless, skinless chicken breasts"],
    ["0002", 2, "tbsp", "olive oil"]
  ],
  "steps": [
    ["Step title", "Clear instruction referencing ingredients like {0001} and {0002}.", 0]
  ],
  "notes": ["Helpful kitchen tip or safe label reminder."],
  "changes": ["Short bullet explaining each allergy swap made, or 'Already matches your allergy profile — no swaps needed!' if none were required."]
}

RULES FOR ings & steps:
- Every ingredient id MUST be 4-digit strings starting at "0001", "0002", etc.
- Element 1 of each ing is a positive number (e.g. 1, 0.5, 2). Use 1 with unit "" for "to taste" items.
- Element 2 is unit string ("tbsp", "tsp", "cup", "lb", "oz", "cloves", "" etc.).
- Element 3 is clean ingredient name (NEVER containing any active allergen from the user's profile!).
- Every {0001} placeholder in steps MUST match a real id in ings.
- Element 2 of each step is timer duration in seconds (integer, 0 if no timer).

INPUT RECIPE:
${sourceText.slice(0, 14000)}`;

      const raw = await callProvider(provider, apiKey, model, {
        sys: "",
        messages: [{ role: "user", text: importPrompt }],
        json: true
      });

      let recipe;
      try {
        const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
        recipe = JSON.parse(cleaned);
      } catch (e) {
        return res.status(502).json({ error: "AI returned an unreadable recipe format. Please try again." });
      }
      return res.status(200).json({ recipe, sourceTitle });
    }

    return res.status(400).json({ error: "Unknown action" });
  } catch (e) {
    const code = e.status && e.status >= 400 && e.status < 600 ? e.status : 500;
    return res.status(code).json({ error: e.message || "AI request failed" });
  }
};
