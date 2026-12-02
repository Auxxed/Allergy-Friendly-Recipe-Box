/* Gemini AI Kitchen Assistant, Online Recipe Importer/Auto-Adapter, Custom Recipes, and Custom Cook Timers.
   - Server key mode: uses Vercel /api/gemini when GEMINI_API_KEY is set on the server (zero setup for visitors).
   - Free personal key mode: anyone can paste their own free Google AI Studio key (stored ONLY in localStorage["rb.gemini_key"],
     deliberately outside "recipebox.*" so it is never included in exported recipe backups).
   - Custom recipes live strictly on this device in localStorage["recipebox.custom"] (included in Back up / Restore)
     and pass through a deterministic allergy safety scanner before saving. */

const CSTORE = "recipebox.custom";
const GKEY_STORE = "rb.gemini_key";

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
let aiChat = []; // [{role:"user"|"assistant", text}]
let aiChatKey = ""; // current recipe id or "general"
let aiBusy = false;
let addEditId = null; // null = new recipe, string = editing existing custom recipe

/* ---------- Custom recipes persistence & registration (runs before main.js boot()) ---------- */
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
  ICONS[c.id] = c.icon || "🍽️";
  if (c.calories > 0) NUTRI[c.id] = [Math.round(c.calories), Math.max(0, Math.round(c.protein || 0))];
  if (c.servNote) SERV[c.id] = c.servNote;
  if (typeof HAY !== "undefined") delete HAY[c.id];
  if (typeof DESC !== "undefined") delete DESC[c.id];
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
  try { localStorage.setItem(CSTORE, JSON.stringify(customRecipes)); } catch (e) {}
}
loadCustomRecipes();

function deleteCustomRecipe(id) {
  const rec = customRecipes.find((x) => x.id === id);
  if (!rec) return;
  customRecipes = customRecipes.filter((x) => x.id !== id);
  saveCustomRecipes();
  const idx = RECIPES.findIndex((r) => r.id === id);
  if (idx >= 0) RECIPES.splice(idx, 1);
  if (typeof NEEDS !== "undefined") delete NEEDS[id];
  if (typeof ALL_KEYS !== "undefined") delete ALL_KEYS[id];
  delete ICONS[id]; delete NUTRI[id]; delete SERV[id];
  fav = fav.filter((x) => x !== id);
  plan = plan.filter((p) => p.id !== id);
  for (const k in week) { week[k] = week[k].filter((x) => x !== id); if (!week[k].length) delete week[k]; }
  save(); badge();
  if (typeof HAY !== "undefined") delete HAY[id];
  if (typeof VOCAB !== "undefined") VOCAB = null;
  updateHomeEyebrow();
  show("recipes");
  toast("Deleted " + rec.title);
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

/* ---------- Gemini API bridge (Vercel /api/gemini OR direct browser call with personal key) ---------- */
function getUserKey() { try { return (localStorage.getItem(GKEY_STORE) || "").trim(); } catch (e) { return ""; } }
function setUserKey(k) { try { const v = (k || "").trim(); if (v) localStorage.setItem(GKEY_STORE, v); else localStorage.removeItem(GKEY_STORE); } catch (e) {} }

async function checkAIServer() {
  if (aiServerReady !== null) return aiServerReady;
  try {
    const r = await fetch("/api/gemini", { method: "GET" });
    if (r.ok) {
      const d = await r.json();
      aiServerReady = !!d.configured;
      return aiServerReady;
    }
  } catch (e) {}
  aiServerReady = false;
  return false;
}

async function callGeminiDirect(apiKey, body) {
  const model = "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const safety = buildLocalSafetyPrompt();
  let payload;
  if (body.action === "chat") {
    const ctx = body.context || {};
    let extra = "";
    if (ctx.recipe) {
      const r = ctx.recipe;
      extra = `\n\nCURRENTLY OPEN RECIPE: ${r.title} (${r.time}, serves ${r.serv || r.base})\nIngredients:\n${(r.ings || []).map((x) => "- " + x).join("\n")}\nSteps:\n${(r.steps || []).map((x, i) => `${i + 1}. ${x}`).join("\n")}`;
    }
    if (ctx.pantryCount) extra += `\n\nUser's pantry on hand (${ctx.pantryCount} items): ${(ctx.pantrySample || []).join(", ")}`;
    if (Array.isArray(ctx.useSoon) && ctx.useSoon.length) extra += `\nPerishables to use soon: ${ctx.useSoon.slice(0, 20).join(", ")}`;
    payload = {
      systemInstruction: { parts: [{ text: safety + extra + "\nBe warm, concise, and practical." }] },
      contents: (body.messages || []).slice(-10).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.text || "") }] })),
      generationConfig: { temperature: 0.4, maxOutputTokens: 900 }
    };
  } else {
    const rawText = String(body.rawText || "").trim();
    if (!rawText) throw new Error("When running locally without Vercel, paste the recipe text directly below (URL fetching requires Vercel).");
    payload = {
      contents: [{ parts: [{ text: safety + `\n\nConvert this recipe into a 100% safe JSON object matching the user's allergy profile above, with keys: title, kind (breakfast/lunch/dinner/side/snack/dessert/drink/cocktail/sauce/basic/takeout/world), time, base (number), yield, desc, icon (single emoji), calories (number), protein (number), servNote, ings (array of ["0001", qtyNumber, unit, name]), steps (array of [stepTitle, instructionWith{0001}, timerSeconds]), notes (string array), changes (string array of allergy swaps made).\n\nINPUT RECIPE:\n${rawText.slice(0, 14000)}` }] }],
      generationConfig: { temperature: 0.25, maxOutputTokens: 2500, responseMimeType: "application/json" }
    };
  }
  const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error?.message || `Gemini error (HTTP ${r.status})`);
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (body.action === "import") {
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    return { recipe: JSON.parse(cleaned) };
  }
  return { text };
}

async function callAI(body) {
  const payload = { ...body, allergies: buildAllergyPayload() };
  const userKey = getUserKey();
  const headers = { "Content-Type": "application/json" };
  if (userKey) headers["x-gemini-key"] = userKey;
  try {
    const r = await fetch("/api/gemini", { method: "POST", headers, body: JSON.stringify(payload) });
    if (r.status === 404 && userKey) return await callGeminiDirect(userKey, payload);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(data.error || `AI request failed (${r.status})`);
      err.needsKey = !!data.needsKey;
      err.needPaste = !!data.needPaste;
      throw err;
    }
    return data;
  } catch (e) {
    if (userKey && /Failed to fetch|NetworkError/i.test(String(e.message || ""))) {
      return await callGeminiDirect(userKey, payload);
    }
    throw e;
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

function syncKeyBox() {
  const hasKey = !!aiServerReady || !!getUserKey();
  document.querySelectorAll(".ai-key-status").forEach((el) => {
    el.textContent = aiServerReady ? "✓ Built-in free Gemini AI ready" : getUserKey() ? "✓ Using your personal Gemini key (saved on this device only)" : "Add a free Gemini API key to enable AI";
  });
  const cfg = document.getElementById("ai-key-box");
  if (cfg) cfg.hidden = hasKey;
  const inp = document.getElementById("ai-key-in");
  if (inp && document.activeElement !== inp) inp.value = getUserKey();
  const clearBtn = document.getElementById("ai-key-clr");
  if (clearBtn) clearBtn.hidden = !getUserKey();
}

function renderAIChat() {
  const log = document.getElementById("ai-log"), sug = document.getElementById("ai-sugs");
  if (!log) return;
  const onRec = (view === "detail" || view === "cook") && cur;
  const actCnt = (typeof activeAllergens === "function" ? activeAllergens().length : 0) + (typeof customAllergens === "function" ? customAllergens().length : 0);
  const profTxt = actCnt ? `knows your ${actCnt} active allergen${actCnt === 1 ? "" : "s"}` : "no allergens set (general cooking mode)";
  document.getElementById("ai-title").textContent = onRec ? "Ask about this recipe" : "Kitchen AI";
  document.getElementById("ai-sub").textContent = onRec
    ? `${cur.title} · ${profTxt}`
    : `Ask about safe ingredient swaps, labels, or meal ideas · ${profTxt}`;

  const prompts = onRec
    ? ["Safe swap for an ingredient", "Can I make this in an air fryer?", "How do I make this lighter or higher protein?", "Can I prep this ahead?"]
    : ["Is an ingredient safe for my allergies?", "Quick 30-min dinner idea", "Safe store-bought sauce tips", "Allergy-friendly baking swap"];
  sug.hidden = aiChat.length > 0;
  sug.innerHTML = prompts.map((p) => `<button class="pchip" type="button" data-aisug="${esc(p)}">${esc(p)}</button>`).join("");

  if (!aiChat.length) {
    log.innerHTML = `<div class="ai-empty"><p>Ask anything about ${onRec ? `<b>${esc(cur.title)}</b>` : "cooking safely for your allergy profile"} — swaps, air-fryer timing, label checks, or adjustments.</p></div>`;
  } else {
    log.innerHTML = aiChat.map((m) => `<div class="ai-msg ${m.role === "user" ? "me" : "bot"}">${m.role === "user" ? `<p>${esc(m.text)}</p>` : formatAIHtml(m.text)}</div>`).join("") +
      (aiBusy ? `<div class="ai-msg bot typing"><p>Thinking…</p></div>` : "");
    log.scrollTop = log.scrollHeight;
  }
  document.getElementById("ai-clear").hidden = !aiChat.length;
  document.getElementById("ai-send").disabled = aiBusy;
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
    if (aiServerReady || getUserKey()) { sendAIMessage(prefillPrompt); return; }
    const inp = document.getElementById("ai-q");
    if (inp) inp.value = prefillPrompt;
  }
  const inp = document.getElementById("ai-q");
  if (inp) setTimeout(() => inp.focus(), 60);
}

function closeAIChat() {
  document.getElementById("ai-bg").hidden = true;
  document.getElementById("ai-sheet").hidden = true;
}

async function sendAIMessage(text) {
  const q = String(text || "").trim();
  if (!q || aiBusy) return;
  await checkAIServer();
  if (!aiServerReady && !getUserKey()) {
    document.getElementById("ai-key-box").hidden = false;
    toast("Add a free Gemini key first");
    return;
  }
  aiChat.push({ role: "user", text: q });
  aiBusy = true;
  renderAIChat();
  try {
    const res = await callAI({ action: "chat", messages: aiChat, context: buildAIContext() });
    aiChat.push({ role: "assistant", text: res.text });
  } catch (e) {
    if (e.needsKey) document.getElementById("ai-key-box").hidden = false;
    aiChat.push({ role: "assistant", text: "⚠️ " + (e.message || "Could not reach Gemini right now.") });
  } finally {
    aiBusy = false;
    renderAIChat();
  }
}

/* ---------- Add / Import & Auto-Adapt Recipe Sheet ---------- */
const UNIT_RE = /^(tbsp|tablespoons?|tsp|teaspoons?|cups?|lb|lbs|pounds?|oz|ounces?|fl oz|cloves?|cans?|bunch(?:es)?|sprigs?|stalks?|slices?|pinch(?:es)?|dash(?:es)?|packets?|sticks?|heads?|ears?|pints?|quarts?|gallons?|ml|l|g|kg)\b\.?\s*/i;
const FRAC_MAP = { "⅛": 0.125, "¼": 0.25, "⅓": 0.333, "⅜": 0.375, "½": 0.5, "⅝": 0.625, "⅔": 0.667, "¾": 0.75, "⅞": 0.875 };

function parseQty(str) {
  let s = str.trim();
  for (const [ch, val] of Object.entries(FRAC_MAP)) s = s.replace(ch, " " + val);
  const parts = s.trim().split(/\s+/);
  let total = 0;
  for (const p of parts) {
    if (/^\d+\/\d+$/.test(p)) { const [a, b] = p.split("/").map(Number); if (b) total += a / b; }
    else if (!isNaN(Number(p))) total += Number(p);
  }
  return total > 0 ? Math.round(total * 1000) / 1000 : 1;
}

function parseIngLines(text) {
  const lines = String(text || "").split(/\n/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  return lines.map((line, i) => {
    const id = String(i + 1).padStart(4, "0");
    let rest = line, qty = 1, unit = "";
    const m = rest.match(/^((?:\d+\s+)?\d+\/\d+|\d+(?:\.\d+)?(?:\s*[⅛¼⅓⅜½⅝⅔¾⅞])?|[⅛¼⅓⅜½⅝⅔¾⅞])\s+/);
    if (m) { qty = parseQty(m[1]); rest = rest.slice(m[0].length); }
    const um = rest.match(UNIT_RE);
    if (um) { unit = um[1].toLowerCase().replace(/tablespoons?/, "tbsp").replace(/teaspoons?/, "tsp").replace(/cups/, "cup").replace(/pounds?|lbs/, "lb").replace(/ounces?/, "oz"); rest = rest.slice(um[0].length); }
    return [id, qty, unit, rest.trim() || line];
  });
}

function parseStepLines(text) {
  const lines = String(text || "").split(/\n/).map((l) => l.replace(/^\d+[.)]\s*/, "").trim()).filter(Boolean);
  return lines.map((line, i) => {
    const m = line.match(/^([^:]{2,36}):\s+(.+)$/);
    const title = m ? m[1].trim() : `Step ${i + 1}`;
    const body = m ? m[2].trim() : line;
    const tm = body.match(/\b(\d+)\s*(?:-|to\s*\d+\s*)?min(?:ute)?s?\b/i);
    const sec = tm && +tm[1] >= 1 && +tm[1] <= 120 ? +tm[1] * 60 : 0;
    return [title, body, sec];
  });
}

function ingsToLines(ings) {
  return (ings || []).map((g) => [(g[1] && (g[2] || g[1] !== 1) ? fmt(g[1]) : g[1] === 1 && !g[2] ? "1" : fmt(g[1] || 1)), g[2] || "", g[3] || ""].filter(Boolean).join(" ")).join("\n");
}
function stepsToLines(steps, ings) {
  const map = Object.fromEntries((ings || []).map((g) => [g[0], [g[1] ? fmt(g[1]) : "", g[2] || "", g[3] || ""].filter(Boolean).join(" ")]));
  return (steps || []).map(([t, c]) => {
    const clean = String(c || "").replace(/\{(\d{4})\}/g, (_, id) => map[id] || "");
    return `${t}: ${clean}`;
  }).join("\n");
}

function updateAddSafetyBanner() {
  const box = document.getElementById("add-safety"), saveBtn = document.getElementById("add-save");
  if (!box) return;
  const ings = parseIngLines(document.getElementById("add-ings").value);
  if (!ings.length) { box.hidden = true; saveBtn.disabled = false; return; }
  const actCnt = (typeof activeAllergens === "function" ? activeAllergens().length : 0) + (typeof customAllergens === "function" ? customAllergens().length : 0);
  const hits = auditRecipeSafety(ings);
  box.hidden = false;
  if (hits.length) {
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

async function openAddSheet(editRec) {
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
  document.getElementById("add-bg").hidden = false;
  document.getElementById("add-sheet").hidden = false;
  await checkAIServer();
  syncKeyBox();
}

function closeAddSheet() {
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
  if (!aiServerReady && !getUserKey()) {
    msg.hidden = false; msg.innerHTML = `Add a free Gemini key first: <button class="linkbtn" type="button" id="add-open-key">Open AI settings</button>`;
    return;
  }
  btn.disabled = true; btn.textContent = "Adapting safely…";
  msg.hidden = false; msg.textContent = "Reading recipe and checking every ingredient against your allergy profile…";
  try {
    const res = await callAI({ action: "import", url, rawText });
    const rec = res.recipe;
    if (!rec || !rec.title) throw new Error("Could not extract a recipe from that input.");
    fillAddForm(rec, rec.changes || []);
    msg.hidden = false; msg.textContent = "✓ Adapted! Review the ingredients & steps below, then tap Save recipe.";
    document.getElementById("add-title").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
  } catch (e) {
    msg.hidden = false;
    msg.textContent = "⚠️ " + (e.message || "Could not adapt that recipe.");
    if (e.needPaste) document.getElementById("add-raw").focus();
  } finally {
    btn.disabled = false; btn.textContent = "✨ Adapt safely with Gemini";
  }
}

function saveAddForm() {
  const title = document.getElementById("add-title").value.trim();
  const ings = parseIngLines(document.getElementById("add-ings").value);
  const steps = parseStepLines(document.getElementById("add-steps").value);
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
    icon: (document.getElementById("add-ico").value || "🍽️").trim().slice(0, 4) || "🍽️",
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
  const i = customRecipes.findIndex((x) => x.id === id);
  if (i >= 0) customRecipes[i] = obj; else customRecipes.unshift(obj);
  saveCustomRecipes();
  registerCustom(obj);
  updateHomeEyebrow();
  closeAddSheet();
  open(id);
  toast(i >= 0 ? "Updated " + title : "Saved " + title + " to your recipe box");
}

/* ---------- Custom Kitchen Timer in Cook Mode (#4) ---------- */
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
  const pop = document.getElementById("c-timer-pop");
  if (pop) pop.hidden = true;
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

  await openAddSheet(null);
  document.getElementById("add-sheet-title").textContent = "Adapt for my allergies";
  document.getElementById("add-raw").value = raw;
  await checkAIServer();
  if (aiServerReady || getUserKey()) {
    runImportAdapt();
  } else {
    const msg = document.getElementById("add-import-msg");
    msg.hidden = false;
    msg.innerHTML = `Recipe loaded below! Add a free Gemini key to auto-rewrite it for your allergies: <button class="linkbtn" type="button" id="add-open-key">Open AI settings</button>`;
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
  else if (b.id === "ai-clear") { aiChat = []; renderAIChat(); }
  else if (b.id === "ai-key-toggle") { const bx = document.getElementById("ai-key-box"); bx.hidden = !bx.hidden; if (!bx.hidden) document.getElementById("ai-key-in").focus(); }
  else if (b.id === "ai-key-save") {
    const val = document.getElementById("ai-key-in").value.trim();
    setUserKey(val); syncKeyBox();
    toast(val ? "Gemini key saved on this device" : "Cleared personal Gemini key");
  }
  else if (b.id === "ai-key-clr") { setUserKey(""); syncKeyBox(); toast("Cleared personal Gemini key"); }
  else if (b.dataset.aisug) { sendAIMessage(b.dataset.aisug); }
  else if (b.id === "home-add" || b.id === "add-open-btn") openAddSheet(null);
  else if (b.id === "add-close") closeAddSheet();
  else if (b.id === "add-import-btn") runImportAdapt();
  else if (b.id === "add-open-key") { closeAddSheet(); openAIChat().then(() => { document.getElementById("ai-key-box").hidden = false; }); }
  else if (b.id === "add-save") saveAddForm();
  else if (b.id === "d-edit-custom" && cur && cur.custom) { openAddSheet(customRecipes.find((x) => x.id === cur.id) || cur); }
  else if (b.id === "d-del-custom" && cur && cur.custom) { deleteCustomRecipe(cur.id); }
  else if (b.id === "c-timer-btn") {
    const pop = document.getElementById("c-timer-pop");
    pop.hidden = !pop.hidden;
    b.setAttribute("aria-expanded", String(!pop.hidden));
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

document.addEventListener("input", (e) => {
  if (e.target.id === "add-ings") updateAddSafetyBanner();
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
