/* Standalone mode: every visitor's favorites, shopping list, pantry, notes and photos stay
   strictly private on their own device (localStorage keys that start with "recipebox.").
   This file:
   1. runs the one-time Editorial Cookbook default migration for returning browsers
   2. runs the Back up / Restore box under the recipe list, so saves can be moved to another phone
   3. registers the offline Service Worker */
const SEEDED = "recipebox.seeded", EDITORIAL_MIGRATED = "recipebox.editorial_v1", BACKUP_APP = "our-recipe-box";

(function migrateLookOnce() {
  try {
    if (localStorage.getItem(EDITORIAL_MIGRATED)) return;
    const hadSaves = !!(localStorage.getItem(SEEDED) || localStorage.getItem(STORE) || localStorage.getItem(MSTORE));
    const m = JSON.parse(localStorage.getItem(MSTORE) || "{}");
    const prevLook = m && m.look;
    m.look = "editorial";
    localStorage.setItem(MSTORE, JSON.stringify(m));
    localStorage.setItem(EDITORIAL_MIGRATED, "1");
    if (hadSaves && prevLook && prevLook !== "editorial") window.RB_MIGRATED_EDITORIAL = true;
  } catch (e) {}
})();

(function backupBox() {
  const box = document.getElementById("backup");
  if (!box) return;
  const saveBtn = document.getElementById("bk-save"), loadBtn = document.getElementById("bk-load"),
    file = document.getElementById("bk-file"), msgEl = document.getElementById("bk-msg");
  let armed = false, armT = 0;
  const say = (t) => { msgEl.textContent = t || ""; msgEl.hidden = !t; };
  const ours = (k) => typeof k === "string" && k.startsWith("recipebox.");

  saveBtn.addEventListener("click", async () => {
    const data = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (ours(k)) data[k] = localStorage.getItem(k); } } catch (e) {}
    const day = new Date().toISOString().slice(0, 10), name = `recipe-box-backup-${day}.json`;
    const blob = new Blob([JSON.stringify({ app: BACKUP_APP, v: 1, saved: new Date().toISOString(), data })], { type: "application/json" });
    // phones: the share sheet (Save to Files, AirDrop, Messages). Computers: a normal download
    try {
      const f = new File([blob], name, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Recipe box backup" }); say("✓ Backup ready. Keep it somewhere safe, like Files or iCloud Drive."); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    say("✓ Backup saved to your downloads.");
  });

  // restoring replaces what this phone has, so it takes two taps, like the other "are you sure" buttons
  loadBtn.addEventListener("click", () => {
    if (!armed) {
      armed = true; loadBtn.textContent = "Tap again to pick a backup";
      say("Restoring replaces the favorites, lists, notes and photos saved on this phone.");
      clearTimeout(armT); armT = setTimeout(() => { armed = false; loadBtn.textContent = "Restore"; say(""); }, 6000);
      return;
    }
    armed = false; clearTimeout(armT); loadBtn.textContent = "Restore"; say(""); file.click();
  });

  file.addEventListener("change", async () => {
    const f = file.files && file.files[0]; file.value = "";
    if (!f) return;
    try {
      const b = JSON.parse(await f.text());
      if (!b || b.app !== BACKUP_APP || !b.data || typeof b.data !== "object") throw new Error("not a backup");
      const keys = Object.keys(b.data).filter((k) => ours(k) && typeof b.data[k] === "string");
      if (!keys.length) throw new Error("empty");
      const old = {};
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (ours(k)) old[k] = localStorage.getItem(k); }
      Object.keys(old).forEach((k) => localStorage.removeItem(k));
      try { keys.forEach((k) => localStorage.setItem(k, b.data[k])); localStorage.setItem(SEEDED, "1"); }
      catch (e) { // didn't fit: put this phone's saves back exactly as they were
        for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (ours(k)) localStorage.removeItem(k); }
        Object.keys(old).forEach((k) => { try { localStorage.setItem(k, old[k]); } catch (e2) {} });
        throw e;
      }
      location.reload();
    } catch (e) {
      say(e && e.name === "QuotaExceededError" ? "That backup is too big for this browser. Try removing a few photos on the other phone first." : "That file isn't a recipe box backup.");
    }
  });
})();

(function offlineCache() {
  try {
    if (window.claude || !("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
    window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
  } catch (e) {}
})();
